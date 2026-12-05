import { config } from '../config.js'
import { HttpError } from '../lib/http.js'
import { logger } from '../lib/logger.js'
import { supabaseAdmin } from '../lib/supabase.js'
import type { AndroidRuntimeProvider } from '../providers/runtimeProvider.js'
import { getUserDevice } from './instanceManager.js'
import { realtimeHub } from './realtimeHub.js'
import type { ResourceTracker } from './resourceTracker.js'

export interface ProvisioningJobRecord {
  id: string
  device_id: string
  owner_id: string
  action: 'start' | 'stop'
  status: 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled'
  attempts: number
  error_message: string | null
  created_at: string
  started_at: string | null
  completed_at: string | null
}

function getDb() {
  if (!supabaseAdmin) {
    throw new HttpError(503, 'supabase_not_configured', 'Supabase Admin client is not configured.')
  }
  return supabaseAdmin
}

export class ProvisioningQueue {
  private activeJobs = 0
  private draining = false
  private provider: AndroidRuntimeProvider
  private tracker: ResourceTracker

  constructor(provider: AndroidRuntimeProvider, tracker: ResourceTracker) {
    this.provider = provider
    this.tracker = tracker
  }

  async recoverStaleJobs() {
    if (!supabaseAdmin) return
    const { data, error } = await supabaseAdmin
      .from('provisioning_jobs')
      .update({
        status: 'failed',
        error_message: 'Server restarted while job was processing.',
        completed_at: new Date().toISOString(),
      })
      .eq('status', 'processing')
      .select('id')

    if (!error && data && data.length > 0) {
      logger.warn('queue', 'Recovered stale processing jobs after restart', {
        count: data.length,
      })
    }
    void this.drain()
  }

  async enqueueStart(ownerId: string, deviceId: string): Promise<ProvisioningJobRecord> {
    const device = await getUserDevice(ownerId, deviceId)
    if (device.status === 'online' || device.status === 'provisioning' || device.status === 'connecting') {
      throw new HttpError(409, 'device_already_active', 'Device is already online or provisioning.')
    }

    const db = getDb()
    const { data: existingJob } = await db
      .from('provisioning_jobs')
      .select('id')
      .eq('device_id', deviceId)
      .in('status', ['queued', 'processing'])
      .maybeSingle()

    if (existingJob) {
      throw new HttpError(409, 'job_in_progress', 'A lifecycle job is already queued for this device.')
    }

    await db
      .from('devices')
      .update({ status: 'provisioning' })
      .eq('id', deviceId)
      .eq('owner_id', ownerId)

    realtimeHub.emitToOwner(ownerId, 'device_status', {
      deviceId,
      status: 'provisioning',
    })

    const { data, error } = await db
      .from('provisioning_jobs')
      .insert({
        device_id: deviceId,
        owner_id: ownerId,
        action: 'start',
        status: 'queued',
      })
      .select('*')
      .single()

    if (error || !data) {
      throw new HttpError(500, 'queue_insert_failed', 'Could not enqueue start job.')
    }

    const job = data as ProvisioningJobRecord
    logger.info('queue', 'Start job enqueued', { jobId: job.id, deviceId, ownerId })
    realtimeHub.emitToOwner(ownerId, 'job_updated', { job })
    void this.drain()
    return job
  }

  async enqueueStop(ownerId: string, deviceId: string): Promise<ProvisioningJobRecord> {
    const device = await getUserDevice(ownerId, deviceId)
    if (device.status === 'offline') {
      throw new HttpError(409, 'device_already_offline', 'Device is already offline.')
    }

    const db = getDb()
    await db
      .from('devices')
      .update({ status: 'stopping' })
      .eq('id', deviceId)
      .eq('owner_id', ownerId)

    realtimeHub.emitToOwner(ownerId, 'device_status', {
      deviceId,
      status: 'stopping',
    })

    const { data, error } = await db
      .from('provisioning_jobs')
      .insert({
        device_id: deviceId,
        owner_id: ownerId,
        action: 'stop',
        status: 'queued',
      })
      .select('*')
      .single()

    if (error || !data) {
      throw new HttpError(500, 'queue_insert_failed', 'Could not enqueue stop job.')
    }

    const job = data as ProvisioningJobRecord
    logger.info('queue', 'Stop job enqueued', { jobId: job.id, deviceId, ownerId })
    realtimeHub.emitToOwner(ownerId, 'job_updated', { job })
    void this.drain()
    return job
  }

  async listUserQueue(ownerId: string): Promise<ProvisioningJobRecord[]> {
    const db = getDb()
    const { data, error } = await db
      .from('provisioning_jobs')
      .select('*')
      .eq('owner_id', ownerId)
      .order('created_at', { ascending: false })
      .limit(25)

    if (error) {
      throw new HttpError(500, 'db_error', 'Could not fetch provisioning queue.')
    }
    return (data ?? []) as ProvisioningJobRecord[]
  }

  getStats() {
    return {
      activeJobs: this.activeJobs,
      maxConcurrentBoots: config.maxConcurrentBoots,
    }
  }

  private async drain() {
    if (this.draining || !supabaseAdmin) return
    this.draining = true
    try {
      while (this.activeJobs < config.maxConcurrentBoots) {
        const { data: nextJob } = await supabaseAdmin
          .from('provisioning_jobs')
          .select('*')
          .eq('status', 'queued')
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle()

        if (!nextJob) break
        const job = nextJob as ProvisioningJobRecord

        const { data: claimed } = await supabaseAdmin
          .from('provisioning_jobs')
          .update({
            status: 'processing',
            attempts: job.attempts + 1,
            started_at: new Date().toISOString(),
          })
          .eq('id', job.id)
          .eq('status', 'queued')
          .select('*')
          .maybeSingle()

        if (!claimed) continue

        this.activeJobs += 1
        void this.processJob(claimed as ProvisioningJobRecord).finally(() => {
          this.activeJobs = Math.max(0, this.activeJobs - 1)
          void this.drain()
        })
      }
    } finally {
      this.draining = false
    }
  }

  private async processJob(job: ProvisioningJobRecord) {
    const db = getDb()
    realtimeHub.emitToOwner(job.owner_id, 'job_updated', { job })

    try {
      if (job.action === 'start') {
        await this.executeStart(job)
      } else {
        await this.executeStop(job)
      }

      const { data: finished } = await db
        .from('provisioning_jobs')
        .update({
          status: 'completed',
          completed_at: new Date().toISOString(),
        })
        .eq('id', job.id)
        .select('*')
        .single()

      if (finished) {
        realtimeHub.emitToOwner(job.owner_id, 'job_updated', { job: finished })
      }
      logger.info('lifecycle', `Job ${job.action} completed`, {
        jobId: job.id,
        deviceId: job.device_id,
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Provisioning job failed.'
      await db
        .from('provisioning_jobs')
        .update({
          status: 'failed',
          error_message: errorMessage,
          completed_at: new Date().toISOString(),
        })
        .eq('id', job.id)

      await db
        .from('devices')
        .update({ status: job.action === 'start' ? 'offline' : 'error' })
        .eq('id', job.device_id)
        .eq('owner_id', job.owner_id)

      realtimeHub.emitToOwner(job.owner_id, 'device_status', {
        deviceId: job.device_id,
        status: job.action === 'start' ? 'offline' : 'error',
        error: errorMessage,
      })
      logger.error('lifecycle', `Job ${job.action} failed`, {
        jobId: job.id,
        deviceId: job.device_id,
        error: errorMessage,
      })
    }
  }

  private async executeStart(job: ProvisioningJobRecord) {
    const db = getDb()
    const { data: sessionRow, error: sessionErr } = await db
      .from('sessions')
      .insert({
        device_id: job.device_id,
        owner_id: job.owner_id,
        status: 'starting',
        started_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    if (sessionErr || !sessionRow) {
      throw new Error('Could not create session record.')
    }

    try {
      const handle = await this.provider.startInstance(job.device_id, job.owner_id)
      const now = new Date().toISOString()

      await db
        .from('devices')
        .update({
          status: 'online',
          provider_instance_id: handle.providerInstanceId,
          last_seen_at: now,
        })
        .eq('id', job.device_id)
        .eq('owner_id', job.owner_id)

      await db
        .from('sessions')
        .update({ status: 'active' })
        .eq('id', sessionRow.id)

      this.tracker.startTracking({
        deviceId: job.device_id,
        sessionId: sessionRow.id,
        ownerId: job.owner_id,
        providerInstanceId: handle.providerInstanceId,
      })

      realtimeHub.emitToOwner(job.owner_id, 'device_status', {
        deviceId: job.device_id,
        status: 'online',
        providerInstanceId: handle.providerInstanceId,
      })
    } catch (err) {
      await db
        .from('sessions')
        .update({ status: 'failed', ended_at: new Date().toISOString() })
        .eq('id', sessionRow.id)
      throw err
    }
  }

  private async executeStop(job: ProvisioningJobRecord) {
    const db = getDb()
    const device = await getUserDevice(job.owner_id, job.device_id)

    await this.tracker.stopTracking(job.device_id)

    if (device.provider_instance_id) {
      await this.provider.stopInstance(device.provider_instance_id)
    }

    const now = new Date().toISOString()
    await db
      .from('sessions')
      .update({ status: 'completed', ended_at: now })
      .eq('device_id', job.device_id)
      .eq('owner_id', job.owner_id)
      .in('status', ['requested', 'starting', 'active', 'stopping'])

    await db
      .from('devices')
      .update({
        status: 'offline',
        provider_instance_id: null,
        last_seen_at: now,
      })
      .eq('id', job.device_id)
      .eq('owner_id', job.owner_id)

    realtimeHub.emitToOwner(job.owner_id, 'device_status', {
      deviceId: job.device_id,
      status: 'offline',
    })
  }
}
