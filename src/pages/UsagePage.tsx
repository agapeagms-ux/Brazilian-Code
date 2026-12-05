import { Activity, Clock3, Cpu, Zap } from 'lucide-react'
import { StatCard } from '../components/StatCard'
import { formatDateTime, formatMinutes, getSessionStatusLabel } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type {
  CloudDevice,
  DeviceSession,
  Language,
  ResourceSample,
  UsageSummary,
} from '../types/database'

interface UsagePageProps {
  devices: CloudDevice[]
  sessions: DeviceSession[]
  resourceSamples: ResourceSample[]
  usageSummary: UsageSummary
  language: Language
  t: TranslationSet
}

export function UsagePage({
  devices,
  sessions,
  resourceSamples,
  usageSummary,
  language,
  t,
}: UsagePageProps) {
  const deviceNameById = new Map<string, string>(
    devices.map((d) => [d.id, d.display_name] as const),
  )

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.usageEyebrow}</span>
          <h1>{t.usageTitle}</h1>
          <p>{t.usageSubtitle}</p>
        </div>
      </section>

      <section className="stats-grid stats-grid-three">
        <StatCard
          icon={<Activity size={16} />}
          label={t.usageSessionsCount}
          value={String(usageSummary.totalSessions).padStart(2, '0')}
          note={t.usageMetricNote}
        />
        <StatCard
          icon={<Zap size={16} />}
          label={t.usageActiveNow}
          value={String(usageSummary.activeSessions).padStart(2, '0')}
          note={t.usageMetricNote}
        />
        <StatCard
          icon={<Clock3 size={16} />}
          label={t.usageTotalTime}
          value={formatMinutes(usageSummary.totalMinutes)}
          note={t.usageMetricNote}
        />
      </section>

      <section className="section-card">
        <div className="section-title">
          <div>
            <h2>{t.usageTableTitle}</h2>
            <p>{t.usageTableEyebrow}</p>
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Activity size={28} />
            </div>
            <h3>{t.usageEmptyTitle}</h3>
            <p>{t.usageEmptyHint}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.usageColDevice}</th>
                  <th>{t.usageColStatus}</th>
                  <th>{t.usageColStarted}</th>
                  <th>{t.usageColEnded}</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{deviceNameById.get(item.device_id) ?? t.unknownDevice}</strong>
                    </td>
                    <td>
                      <span className={`session-pill session-${item.status}`}>
                        {getSessionStatusLabel(item.status, t)}
                      </span>
                    </td>
                    <td>{formatDateTime(item.started_at ?? item.created_at, language, '—')}</td>
                    <td>{formatDateTime(item.ended_at, language, '—')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="section-card details-sessions-card">
        <div className="section-title">
          <div>
            <h2>{t.resourcesTableTitle}</h2>
            <p>{t.resourcesTableEyebrow}</p>
          </div>
          <Cpu size={18} className="muted-icon" />
        </div>

        {resourceSamples.length === 0 ? (
          <div className="activity-empty">
            <div className="activity-symbol">
              <Cpu size={19} />
            </div>
            <p>{t.resourcesEmpty}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.usageColDevice}</th>
                  <th>{t.resourcesColCpu}</th>
                  <th>{t.resourcesColRam}</th>
                  <th>{t.resourcesColStorage}</th>
                  <th>{t.resourcesColDuration}</th>
                  <th>{t.resourcesColRecorded}</th>
                </tr>
              </thead>
              <tbody>
                {resourceSamples.map((sample) => (
                  <tr key={sample.id}>
                    <td>
                      <strong>
                        {(sample.device_id && deviceNameById.get(sample.device_id)) ||
                          t.unknownDevice}
                      </strong>
                    </td>
                    <td>{sample.cpu_percent}%</td>
                    <td>{sample.memory_mb} MB</td>
                    <td>{sample.storage_mb} MB</td>
                    <td>{sample.duration_seconds}s</td>
                    <td>{formatDateTime(sample.recorded_at, language, '—')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
