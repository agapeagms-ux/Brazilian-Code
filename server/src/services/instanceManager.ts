import { config } from '../config.js'
import { HttpError } from '../lib/http.js'
import { logger } from '../lib/logger.js'
import { supabaseAdmin } from '../lib/supabase.js'

export interface DeviceRecord {
  id: string
  owner_id: string
  display_name: string
  status: 'offline' | 'provisioning' | 'online' | 'connecting' | 'stopping' | 'error'
  provider_instance_id: string | null
  created_at: string
  last_seen_at: string | null
}

function getDb() {
  if (!supabaseAdmin) {
    throw new HttpError(503, 'supabase_not_configured', 'Supabase Admin client is not configured.')
  }
  return supabaseAdmin
}

export async function listUserDevices(ownerId: string): Promise<DeviceRecord[]> {
  const db = getDb()
  const { data, error } = await db
    .from('devices')
    .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false })

  if (error) {
    logger.error('instances', 'Failed to list user devices', { ownerId, error: error.message })
    throw new HttpError(500, 'db_error', 'Could not list devices.')
  }
  return (data ?? []) as DeviceRecord[]
}

export async function getUserDevice(ownerId: string, deviceId: string): Promise<DeviceRecord> {
  const db = getDb()
  const { data, error } = await db
    .from('devices')
    .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
    .eq('id', deviceId)
    .eq('owner_id', ownerId)
    .maybeSingle()

  if (error) {
    throw new HttpError(500, 'db_error', 'Could not load device.')
  }
  if (!data) {
    throw new HttpError(404, 'device_not_found', 'Device not found for this account.')
  }
  return data as DeviceRecord
}

export async function createUserDevice(ownerId: string, rawName: string): Promise<DeviceRecord> {
  const displayName = rawName.trim()
  if (displayName.length < 1 || displayName.length > 40) {
    throw new HttpError(400, 'invalid_name', 'Device name must be between 1 and 40 characters.')
  }

  const db = getDb()
  const { count, error: countError } = await db
    .from('devices')
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', ownerId)

  if (countError) {
    throw new HttpError(500, 'db_error', 'Could not verify device quota.')
  }
  if ((count ?? 0) >= config.maxDevicesPerUser) {
    throw new HttpError(
      403,
      'device_quota_exceeded',
      `Account limit reached (${config.maxDevicesPerUser} devices).`,
    )
  }

  const { data, error } = await db
    .from('devices')
    .insert({
      owner_id: ownerId,
      display_name: displayName,
      status: 'offline',
    })
    .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
    .single()

  if (error || !data) {
    logger.error('instances', 'Failed to create device', { ownerId, error: error?.message })
    throw new HttpError(500, 'db_error', 'Could not create device.')
  }

  logger.info('instances', 'Device created via API', { ownerId, deviceId: data.id })
  return data as DeviceRecord
}

export async function renameUserDevice(
  ownerId: string,
  deviceId: string,
  rawName: string,
): Promise<DeviceRecord> {
  const displayName = rawName.trim()
  if (displayName.length < 1 || displayName.length > 40) {
    throw new HttpError(400, 'invalid_name', 'Device name must be between 1 and 40 characters.')
  }

  await getUserDevice(ownerId, deviceId)
  const db = getDb()
  const { data, error } = await db
    .from('devices')
    .update({ display_name: displayName })
    .eq('id', deviceId)
    .eq('owner_id', ownerId)
    .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
    .single()

  if (error || !data) {
    throw new HttpError(500, 'db_error', 'Could not rename device.')
  }
  return data as DeviceRecord
}

export async function deleteUserDevice(ownerId: string, deviceId: string): Promise<void> {
  const device = await getUserDevice(ownerId, deviceId)
  if (device.status === 'online' || device.status === 'provisioning' || device.status === 'connecting') {
    throw new HttpError(
      409,
      'device_active',
      'Stop the device before deleting it.',
    )
  }

  const db = getDb()
  const { error } = await db
    .from('devices')
    .delete()
    .eq('id', deviceId)
    .eq('owner_id', ownerId)

  if (error) {
    throw new HttpError(500, 'db_error', 'Could not delete device.')
  }
  logger.info('instances', 'Device deleted via API', { ownerId, deviceId })
}
