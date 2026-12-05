import { config } from '../config.js'
import { logger } from '../lib/logger.js'
import { supabaseAdmin } from '../lib/supabase.js'
import type { AndroidRuntimeProvider } from '../providers/runtimeProvider.js'
import { realtimeHub } from './realtimeHub.js'

interface TrackedSession {
  deviceId: string
  sessionId: string
  ownerId: string
  providerInstanceId: string
  startedAtMs: number
  lastSampledAtMs: number
}

export class ResourceTracker {
  private active = new Map<string, TrackedSession>()
  private timer: NodeJS.Timeout | null = null
  private provider: AndroidRuntimeProvider

  constructor(provider: AndroidRuntimeProvider) {
    this.provider = provider
  }

  startTracking(session: Omit<TrackedSession, 'startedAtMs' | 'lastSampledAtMs'>) {
    const now = Date.now()
    this.active.set(session.deviceId, {
      ...session,
      startedAtMs: now,
      lastSampledAtMs: now,
    })
    this.ensureTimer()
  }

  async stopTracking(deviceId: string) {
    const tracked = this.active.get(deviceId)
    if (!tracked) return
    this.active.delete(deviceId)
    await this.recordSample(tracked)
    if (this.active.size === 0 && this.timer) {
      clearInterval(this.timer)
      this.timer = null
    }
  }

  getActiveCount(): number {
    return this.active.size
  }

  private ensureTimer() {
    if (this.timer) return
    this.timer = setInterval(() => {
      for (const tracked of this.active.values()) {
        void this.recordSample(tracked)
      }
    }, config.resourceSampleIntervalMs)
  }

  private async recordSample(tracked: TrackedSession) {
    if (!supabaseAdmin) return
    const now = Date.now()
    const durationSeconds = Math.max(1, Math.round((now - tracked.lastSampledAtMs) / 1000))
    tracked.lastSampledAtMs = now

    try {
      const snapshot = await this.provider.sampleResources(tracked.providerInstanceId)
      const { error } = await supabaseAdmin.from('resource_usage').insert({
        device_id: tracked.deviceId,
        session_id: tracked.sessionId,
        owner_id: tracked.ownerId,
        cpu_percent: snapshot.cpuPercent,
        memory_mb: snapshot.memoryMb,
        storage_mb: snapshot.storageMb,
        duration_seconds: durationSeconds,
      })
      if (error) {
        logger.warn('resources', 'Failed to persist resource sample', {
          deviceId: tracked.deviceId,
          error: error.message,
        })
        return
      }
      realtimeHub.emitToOwner(tracked.ownerId, 'resource_sample', {
        deviceId: tracked.deviceId,
        sessionId: tracked.sessionId,
        ...snapshot,
        durationSeconds,
      })
    } catch (err) {
      logger.warn('resources', 'Error sampling instance resources', {
        deviceId: tracked.deviceId,
        error: err instanceof Error ? err.message : String(err),
      })
    }
  }
}
