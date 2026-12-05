import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type {
  CloudDevice,
  DeviceEvent,
  DeviceSession,
  ProvisioningJob,
  ResourceSample,
  UsageSummary,
} from '../types/database'

interface OperationResult {
  ok: boolean
  error?: string
}

export function useDevices(session: Session | null) {
  const [devices, setDevices] = useState<CloudDevice[]>([])
  const [sessions, setSessions] = useState<DeviceSession[]>([])
  const [deviceEvents, setDeviceEvents] = useState<DeviceEvent[]>([])
  const [provisioningJobs, setProvisioningJobs] = useState<ProvisioningJob[]>([])
  const [resourceSamples, setResourceSamples] = useState<ResourceSample[]>([])
  const [realtimeLive, setRealtimeLive] = useState(false)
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

    const [devicesRes, sessionsRes, eventsRes, jobsRes, resourcesRes] = await Promise.all([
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
      supabase
        .from('device_events')
        .select('id, device_id, owner_id, device_name, event_type, details, created_at')
        .eq('owner_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(40),
      supabase
        .from('provisioning_jobs')
        .select('id, device_id, owner_id, action, status, attempts, error_message, created_at, started_at, completed_at')
        .eq('owner_id', session.user.id)
        .order('created_at', { ascending: false })
        .limit(30),
      supabase
        .from('resource_usage')
        .select('id, device_id, session_id, owner_id, cpu_percent, memory_mb, storage_mb, duration_seconds, recorded_at')
        .eq('owner_id', session.user.id)
        .order('recorded_at', { ascending: false })
        .limit(40),
    ])

    if (devicesRes.error) {
      setLoadFailed(true)
    } else {
      setDevices((devicesRes.data ?? []) as CloudDevice[])
    }

    if (!sessionsRes.error) {
      setSessions((sessionsRes.data ?? []) as DeviceSession[])
    }

    if (!eventsRes.error) {
      setDeviceEvents((eventsRes.data ?? []) as DeviceEvent[])
    }

    if (!jobsRes.error) {
      setProvisioningJobs((jobsRes.data ?? []) as ProvisioningJob[])
    }

    if (!resourcesRes.error) {
      setResourceSamples((resourcesRes.data ?? []) as ResourceSample[])
    }

    setLoading(false)
  }, [session])

  useEffect(() => {
    if (!supabase || !session?.user) {
      setDevices([])
      setSessions([])
      setDeviceEvents([])
      setProvisioningJobs([])
      setResourceSamples([])
      setRealtimeLive(false)
      setLoadFailed(false)
      setLoading(false)
      return
    }

    void reload()

    const userId = session.user.id
    const channel = supabase
      .channel(`devices-realtime-${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'devices', filter: `owner_id=eq.${userId}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const added = payload.new as CloudDevice
            setDevices((current) =>
              current.some((d) => d.id === added.id) ? current : [added, ...current],
            )
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as CloudDevice
            setDevices((current) => current.map((d) => (d.id === updated.id ? updated : d)))
          } else if (payload.eventType === 'DELETE') {
            const oldRow = payload.old as { id?: string }
            if (oldRow.id) {
              setDevices((current) => current.filter((d) => d.id !== oldRow.id))
            }
          }
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'provisioning_jobs', filter: `owner_id=eq.${userId}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const added = payload.new as ProvisioningJob
            setProvisioningJobs((current) =>
              current.some((j) => j.id === added.id) ? current : [added, ...current].slice(0, 30),
            )
          } else if (payload.eventType === 'UPDATE') {
            const updated = payload.new as ProvisioningJob
            setProvisioningJobs((current) =>
              current.map((j) => (j.id === updated.id ? updated : j)),
            )
          }
        },
      )
      .subscribe((status) => {
        setRealtimeLive(status === 'SUBSCRIBED')
      })

    return () => {
      void supabase?.removeChannel(channel)
      setRealtimeLive(false)
    }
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
        const created = data as CloudDevice
        setDevices((current) =>
          current.some((d) => d.id === created.id) ? current : [created, ...current],
        )
        const { data: latestEvents } = await supabase
          .from('device_events')
          .select('id, device_id, owner_id, device_name, event_type, details, created_at')
          .eq('owner_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(40)
        if (latestEvents) setDeviceEvents(latestEvents as DeviceEvent[])
        return { ok: true }
      }

      const now = new Date().toISOString()
      const localDevice: CloudDevice = {
        id: crypto.randomUUID(),
        owner_id: 'demo-local',
        display_name: displayName,
        status: 'offline',
        provider_instance_id: null,
        created_at: now,
        last_seen_at: null,
      }
      setDevices((current) => [localDevice, ...current])
      setDeviceEvents((current) => [
        {
          id: crypto.randomUUID(),
          device_id: localDevice.id,
          owner_id: 'demo-local',
          device_name: displayName,
          event_type: 'created',
          details: { status: 'offline' },
          created_at: now,
        },
        ...current,
      ])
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
        const { data: latestEvents } = await supabase
          .from('device_events')
          .select('id, device_id, owner_id, device_name, event_type, details, created_at')
          .eq('owner_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(40)
        if (latestEvents) setDeviceEvents(latestEvents as DeviceEvent[])
        return { ok: true }
      }

      const previous = devices.find((d) => d.id === deviceId)
      setDevices((current) =>
        current.map((d) => (d.id === deviceId ? { ...d, display_name: displayName } : d)),
      )
      setDeviceEvents((current) => [
        {
          id: crypto.randomUUID(),
          device_id: deviceId,
          owner_id: 'demo-local',
          device_name: displayName,
          event_type: 'renamed',
          details: { previous_name: previous?.display_name ?? '', new_name: displayName },
          created_at: new Date().toISOString(),
        },
        ...current,
      ])
      return { ok: true }
    },
    [session, devices],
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
        const { data: latestEvents } = await supabase
          .from('device_events')
          .select('id, device_id, owner_id, device_name, event_type, details, created_at')
          .eq('owner_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(40)
        if (latestEvents) setDeviceEvents(latestEvents as DeviceEvent[])
        return { ok: true }
      }

      const removed = devices.find((d) => d.id === deviceId)
      setDevices((current) => current.filter((d) => d.id !== deviceId))
      if (removed) {
        setDeviceEvents((current) => [
          {
            id: crypto.randomUUID(),
            device_id: null,
            owner_id: 'demo-local',
            device_name: removed.display_name,
            event_type: 'deleted',
            details: { last_status: removed.status },
            created_at: new Date().toISOString(),
          },
          ...current,
        ])
      }
      return { ok: true }
    },
    [session, devices],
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
    deviceEvents,
    provisioningJobs,
    resourceSamples,
    realtimeLive,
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
