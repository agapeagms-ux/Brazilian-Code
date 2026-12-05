export type Language = 'pt' | 'en'

export type NavTab =
  | 'overview'
  | 'devices'
  | 'usage'
  | 'plans'
  | 'profile'
  | 'settings'
  | 'support'

export type PublicRoute = 'home' | 'login' | 'signup'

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

export interface Profile {
  id: string
  full_name: string | null
  preferred_language: Language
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

export interface UsageSummary {
  totalSessions: number
  activeSessions: number
  totalMinutes: number
}
