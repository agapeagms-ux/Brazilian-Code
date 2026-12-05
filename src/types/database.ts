export type Language = 'pt' | 'en'

export type NavTab =
  | 'overview'
  | 'devices'
  | 'usage'
  | 'plans'
  | 'profile'
  | 'settings'
  | 'support'
  | 'admin'

export type PublicRoute = 'home' | 'login' | 'signup'

export type UserRole = 'user' | 'admin'

export type DeviceStatus =
  | 'offline'
  | 'provisioning'
  | 'online'
  | 'connecting'
  | 'stopping'
  | 'error'

export type SessionStatus =
  | 'requested'
  | 'starting'
  | 'active'
  | 'stopping'
  | 'completed'
  | 'failed'

export type DeviceEventType = 'created' | 'renamed' | 'status_changed' | 'deleted'

export interface Profile {
  id: string
  full_name: string | null
  preferred_language: Language
  role?: UserRole
  created_at: string
  updated_at: string
}

export interface CloudDevice {
  id: string
  owner_id: string
  display_name: string
  status: DeviceStatus
  provider_instance_id: string | null
  created_at: string
  last_seen_at: string | null
}

export interface DeviceSession {
  id: string
  device_id: string
  owner_id: string
  status: SessionStatus
  started_at: string | null
  ended_at: string | null
  created_at: string
}

export interface DeviceEvent {
  id: string
  device_id: string | null
  owner_id: string
  device_name: string
  event_type: DeviceEventType
  details: Record<string, unknown>
  created_at: string
}

export type ProvisioningJobStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled'

export interface ProvisioningJob {
  id: string
  device_id: string
  owner_id: string
  action: 'start' | 'stop'
  status: ProvisioningJobStatus
  attempts: number
  error_message: string | null
  created_at: string
  started_at: string | null
  completed_at: string | null
}

export interface ResourceSample {
  id: string
  device_id: string | null
  session_id: string | null
  owner_id: string
  cpu_percent: number
  memory_mb: number
  storage_mb: number
  duration_seconds: number
  recorded_at: string
}

export interface ServerLog {
  id: string
  level: 'info' | 'warn' | 'error'
  source: string
  message: string
  metadata: Record<string, unknown>
  created_at: string
}

export interface UsageSummary {
  totalSessions: number
  activeSessions: number
  totalMinutes: number
}
