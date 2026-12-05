import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  History,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Terminal,
  Users,
} from 'lucide-react'
import { DeviceHistoryCard } from '../components/DeviceHistoryCard'
import { StatCard } from '../components/StatCard'
import { StatusBadge } from '../components/StatusBadge'
import { formatDateTime } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import { supabase } from '../lib/supabase'
import type { CloudDevice, DeviceEvent, Language, Profile, ServerLog } from '../types/database'

interface AdminPageProps {
  isAdmin: boolean
  isCloudMode: boolean
  language: Language
  t: TranslationSet
}

interface AdminMetrics {
  totalUsers: number
  totalDevices: number
  totalSessions: number
  totalEvents: number
  recentProfiles: Profile[]
  recentDevices: CloudDevice[]
  recentEvents: DeviceEvent[]
  recentLogs: ServerLog[]
}

export function AdminPage({ isAdmin, isCloudMode, language, t }: AdminPageProps) {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)

  const loadMetrics = useCallback(async () => {
    if (!isAdmin || !isCloudMode || !supabase) return
    setLoading(true)
    setError(false)

    const [
      usersCountRes,
      devicesCountRes,
      sessionsCountRes,
      eventsCountRes,
      profilesRes,
      devicesRes,
      eventsRes,
      logsRes,
    ] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('devices').select('id', { count: 'exact', head: true }),
      supabase.from('sessions').select('id', { count: 'exact', head: true }),
      supabase.from('device_events').select('id', { count: 'exact', head: true }),
      supabase
        .from('profiles')
        .select('id, full_name, preferred_language, role, created_at, updated_at')
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('devices')
        .select('id, owner_id, display_name, status, provider_instance_id, created_at, last_seen_at')
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('device_events')
        .select('id, device_id, owner_id, device_name, event_type, details, created_at')
        .order('created_at', { ascending: false })
        .limit(20),
      supabase
        .from('server_logs')
        .select('id, level, source, message, metadata, created_at')
        .order('created_at', { ascending: false })
        .limit(25),
    ])

    if (profilesRes.error || devicesRes.error || eventsRes.error) {
      setError(true)
      setLoading(false)
      return
    }

    setMetrics({
      totalUsers: usersCountRes.count ?? 0,
      totalDevices: devicesCountRes.count ?? 0,
      totalSessions: sessionsCountRes.count ?? 0,
      totalEvents: eventsCountRes.count ?? 0,
      recentProfiles: (profilesRes.data ?? []) as Profile[],
      recentDevices: (devicesRes.data ?? []) as CloudDevice[],
      recentEvents: (eventsRes.data ?? []) as DeviceEvent[],
      recentLogs: (logsRes.data ?? []) as ServerLog[],
    })
    setLoading(false)
  }, [isAdmin, isCloudMode])

  useEffect(() => {
    void loadMetrics()
  }, [loadMetrics])

  if (!isAdmin) {
    return (
      <section className="section-card">
        <div className="empty-state">
          <div className="empty-icon">
            <Lock size={28} />
          </div>
          <h3>{t.adminDeniedTitle}</h3>
          <p>{t.adminDeniedHint}</p>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.adminEyebrow}</span>
          <h1>{t.adminTitle}</h1>
          <p>{t.adminSubtitle}</p>
        </div>
        <button
          type="button"
          className="button button-ghost"
          onClick={() => void loadMetrics()}
          disabled={loading}
        >
          <RefreshCw size={15} />
          {t.adminRefresh}
        </button>
      </section>

      {loading && !metrics ? (
        <section className="section-card">
          <div className="empty-state">
            <div className="spinner" />
            <p>{t.adminLoading}</p>
          </div>
        </section>
      ) : error ? (
        <section className="section-card">
          <p className="inline-error">{t.adminLoadError}</p>
        </section>
      ) : metrics ? (
        <>
          <section className="stats-grid">
            <StatCard
              icon={<Users size={16} />}
              label={t.adminStatUsers}
              value={String(metrics.totalUsers).padStart(2, '0')}
              note="Supabase Auth"
            />
            <StatCard
              icon={<Smartphone size={16} />}
              label={t.adminStatDevices}
              value={String(metrics.totalDevices).padStart(2, '0')}
              note="RLS"
            />
            <StatCard
              icon={<Activity size={16} />}
              label={t.adminStatSessions}
              value={String(metrics.totalSessions).padStart(2, '0')}
              note="Sessions"
            />
            <StatCard
              icon={<History size={16} />}
              label={t.adminStatEvents}
              value={String(metrics.totalEvents).padStart(2, '0')}
              note="Audit log"
            />
          </section>

          <div className="settings-grid">
            <section className="section-card">
              <div className="section-title">
                <div>
                  <h2>{t.adminUsersTitle}</h2>
                  <p>{t.adminUsersEyebrow}</p>
                </div>
                <Users size={18} className="muted-icon" />
              </div>

              {metrics.recentProfiles.length === 0 ? (
                <p className="muted-copy">{t.adminEmpty}</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t.adminColName}</th>
                        <th>{t.adminColRole}</th>
                        <th>{t.adminColLang}</th>
                        <th>{t.adminColCreated}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.recentProfiles.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.full_name || item.id.slice(0, 8)}</strong>
                          </td>
                          <td>
                            <span
                              className={`plan-badge ${
                                item.role === 'admin' ? 'plan-badge-accent' : ''
                              }`}
                            >
                              {item.role === 'admin' ? t.roleAdmin : t.roleUser}
                            </span>
                          </td>
                          <td>{item.preferred_language.toUpperCase()}</td>
                          <td>{formatDateTime(item.created_at, language, '—')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="section-card">
              <div className="section-title">
                <div>
                  <h2>{t.adminDevicesTitle}</h2>
                  <p>{t.adminDevicesEyebrow}</p>
                </div>
                <ShieldCheck size={18} className="muted-icon" />
              </div>

              {metrics.recentDevices.length === 0 ? (
                <p className="muted-copy">{t.adminEmpty}</p>
              ) : (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>{t.adminColName}</th>
                        <th>{t.usageColStatus}</th>
                        <th>{t.adminColOwner}</th>
                        <th>{t.adminColCreated}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.recentDevices.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <strong>{item.display_name}</strong>
                          </td>
                          <td>
                            <StatusBadge status={item.status} t={t} />
                          </td>
                          <td className="mono">{item.owner_id.slice(0, 8)}</td>
                          <td>{formatDateTime(item.created_at, language, '—')}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          <DeviceHistoryCard events={metrics.recentEvents} language={language} t={t} />

          <section className="section-card details-sessions-card">
            <div className="section-title">
              <div>
                <h2>{t.adminLogsTitle}</h2>
                <p>{t.adminLogsEyebrow}</p>
              </div>
              <Terminal size={18} className="muted-icon" />
            </div>

            {metrics.recentLogs.length === 0 ? (
              <p className="muted-copy">{t.adminLogsEmpty}</p>
            ) : (
              <div className="history-list">
                {metrics.recentLogs.map((log) => (
                  <div key={log.id} className="history-row">
                    <span
                      className={`history-pill history-${
                        log.level === 'error'
                          ? 'deleted'
                          : log.level === 'warn'
                            ? 'status_changed'
                            : 'renamed'
                      }`}
                    >
                      {log.level.toUpperCase()} · {log.source}
                    </span>
                    <div className="history-info">
                      <strong>{log.message}</strong>
                    </div>
                    <time className="history-time">
                      {formatDateTime(log.created_at, language, '—')}
                    </time>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </>
  )
}
