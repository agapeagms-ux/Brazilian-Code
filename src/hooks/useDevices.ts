import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { CloudDevice, DeviceSession, UsageSummary } from '../types/database'

interface OperationResult {
  ok: boolean
  error?: string
}

export function useDevices(session: Session | null) {
  const [devices, setDevices] = useState<CloudDevice[]>([])
  const [sessions, setSessions] = useState<DeviceSession[]>([])
  const [loading, setLoading] = useState(false)
  const [loadFailed, setLoadFailed] = useState(false)

  const isCloudMode = Boolean(supabase && session?.user)

  const reload = useCallback(async () => {
    if (!supabase || !session?.user) {
      setLoadFailed(false)
      return
    }
    setLoading(true)
    setLoadFailed(false)

    const [devicesRes, sessionsRes] = await Promise.all([
      supabase
        .from('devices')
        .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
        .eq('owner_id', session.user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('sessions')
        .select('id, device_id, owner_id, status, started_at, ended_at, created_at')
        .eq('owner_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(50),
    ])

    if (devicesRes.error) {
      setLoadFailed(true)
    } else {
      setDevices((devicesRes.data ?? []) as CloudDevice[])
    }

    if (!sessionsRes.error) {
      setSessions((sessionsRes.data ?? []) as DeviceSession[])
    }

    setLoading(false)
  }, [session])

  useEffect(() => {
    if (!supabase || !session?.user) {
      setDevices([])
      setSessions([])
      setLoadFailed(false)
      setLoading(false)
      return
    }
    void reload()
  }, [session, reload])

  const createDevice = useCallback(
    async (rawName: string): Promise<OperationResult> => {
      const displayName = rawName.trim()
      if (!displayName || displayName.length > 40) {
        return { ok: false }
      }

      if (supabase && session?.user) {
        const { data, error } = await supabase
          .from('devices')
          .insert({
            owner_id: session.user.id,
            display_name: displayName,
            status: 'offline',
          })
          .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
          .single()

        if (error) return { ok: false, error: error.message }
        setDevices((current) => [data as CloudDevice, ...current])
        return { ok: true }
      }

      const localDevice: CloudDevice = {
        id: crypto.randomUUID(),
        owner_id: 'demo-local',
        display_name: displayName,
        status: 'offline',
        provider_instance_id: null,
        created_at: new Date().toISOString(),
        last_seen_at: null,
      }
      setDevices((current) => [localDevice, ...current])
      return { ok: true }
    },
    [session],
  )

  const renameDevice = useCallback(
    async (deviceId: string, rawName: string): Promise<OperationResult> => {
      const displayName = rawName.trim()
      if (!displayName || displayName.length > 40) {
        return { ok: false }
      }

      if (supabase && session?.user) {
        const { data, error } = await supabase
          .from('devices')
          .update({ display_name: displayName })
          .eq('id', deviceId)
          .eq('owner_id', session.user.id)
          .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
          .single()

        if (error) return { ok: false, error: error.message }
        const updated = data as CloudDevice
        setDevices((current) => current.map((d) => (d.id === deviceId ? updated : d)))
        return { ok: true }
      }

      setDevices((current) =>
        current.map((d) => (d.id === deviceId ? { ...d, display_name: displayName } : d)),
      )
      return { ok: true }
    },
    [session],
  )

  const deleteDevice = useCallback(
    async (deviceId: string): Promise<OperationResult> => {
      if (supabase && session?.user) {
        const { error } = await supabase
          .from('devices')
          .delete()
          .eq('id', deviceId)
          .eq('owner_id', session.user.id)

        if (error) return { ok: false, error: error.message }
        setDevices((current) => current.filter((d) => d.id !== deviceId))
        setSessions((current) => current.filter((s) => s.device_id !== deviceId))
        return { ok: true }
      }

      setDevices((current) => current.filter((d) => d.id !== deviceId))
      return { ok: true }
    },
    [session],
  )

  const onlineCount = useMemo(
    () => devices.filter((device) => device.status === 'online').length,
    [devices],
  )

  const usageSummary = useMemo<UsageSummary>(() => {
    let totalMinutes = 0
    let activeSessions = 0
    for (const s of sessions) {
      if (s.status === 'active' || s.status === 'starting') {
        activeSessions += 1
      }
      if (s.started_at && s.ended_at) {
        const diffMs = new Date(s.ended_at).getTime() - new Date(s.started_at).getTime()
        if (diffMs > 0) {
          totalMinutes += Math.round(diffMs / 60000)
        }
      }
    }
    return {
      totalSessions: sessions.length,
      activeSessions,
      totalMinutes,
    }
  }, [sessions])

  return {
    devices,
    sessions,
    loading,
    loadFailed,
    isCloudMode,
    onlineCount,
    usageSummary,
    reload,
    createDevice,
    renameDevice,
    deleteDevice,
  }
}
