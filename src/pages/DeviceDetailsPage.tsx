import {
  Activity,
  ArrowLeft,
  Cloud,
  MonitorSmartphone,
  Pencil,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react'
import { StatusBadge } from '../components/StatusBadge'
import { formatDateTime, getSessionStatusLabel } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { CloudDevice, DeviceSession, Language } from '../types/database'

interface DeviceDetailsPageProps {
  device: CloudDevice | null
  sessions: DeviceSession[]
  language: Language
  t: TranslationSet
  onBack: () => void
  onRename: (device: CloudDevice) => void
  onDelete: (device: CloudDevice) => void
}

export function DeviceDetailsPage({
  device,
  sessions,
  language,
  t,
  onBack,
  onRename,
  onDelete,
}: DeviceDetailsPageProps) {
  if (!device) {
    return (
      <section className="section-card">
        <div className="empty-state">
          <div className="empty-icon">
            <Smartphone size={28} />
          </div>
          <h3>{t.deviceNotFoundTitle}</h3>
          <p>{t.deviceNotFoundHint}</p>
          <button type="button" className="button button-primary" onClick={onBack}>
            <ArrowLeft size={16} />
            {t.backToDevices}
          </button>
        </div>
      </section>
    )
  }

  const deviceSessions = sessions.filter((item) => item.device_id === device.id)

  return (
    <>
      <div className="details-top-nav">
        <button type="button" className="button button-ghost button-compact" onClick={onBack}>
          <ArrowLeft size={15} />
          {t.backToDevices}
        </button>
      </div>

      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.modalEyebrow}</span>
          <div className="details-heading-row">
            <h1>{device.display_name}</h1>
            <StatusBadge status={device.status} t={t} />
          </div>
          <p>{t.deviceSubLabel}</p>
        </div>

        <div className="section-actions">
          <button
            type="button"
            className="button button-ghost"
            onClick={() => onRename(device)}
          >
            <Pencil size={15} />
            {t.actionRename}
          </button>
          <button
            type="button"
            className="button button-danger"
            onClick={() => onDelete(device)}
          >
            <Trash2 size={15} />
            {t.actionDelete}
          </button>
        </div>
      </section>

      <div className="details-page-grid">
        <section className="section-card details-screen-card">
          <div className="section-title">
            <div>
              <h2>{t.deviceScreenTitle}</h2>
              <p>{t.deviceScreenEyebrow}</p>
            </div>
            <span className="plan-badge">{t.deviceScreenBadge}</span>
          </div>

          <div className="remote-screen-placeholder">
            <div className="remote-screen-frame">
              <div className="remote-screen-icon">
                <MonitorSmartphone size={34} />
              </div>
              <strong>{device.display_name}</strong>
              <p>{t.deviceScreenHint}</p>
            </div>
          </div>
        </section>

        <div className="details-side-stack">
          <section className="section-card">
            <div className="section-title">
              <div>
                <h2>{t.deviceMetadataTitle}</h2>
                <p>{t.deviceMetadataEyebrow}</p>
              </div>
              <Cloud size={18} className="muted-icon" />
            </div>

            <dl className="detail-list settings-details">
              <div>
                <dt>{t.detailStatus}</dt>
                <dd>
                  <StatusBadge status={device.status} t={t} />
                </dd>
              </div>
              <div>
                <dt>{t.detailId}</dt>
                <dd className="mono">{device.id}</dd>
              </div>
              <div>
                <dt>{t.detailInstance}</dt>
                <dd>{device.provider_instance_id ?? t.detailNotProvisioned}</dd>
              </div>
              <div>
                <dt>{t.detailCreated}</dt>
                <dd>{formatDateTime(device.created_at, language, '—')}</dd>
              </div>
              <div>
                <dt>{t.detailLastSeen}</dt>
                <dd>{formatDateTime(device.last_seen_at, language, t.detailNever)}</dd>
              </div>
            </dl>
          </section>

          <section className="security-card">
            <div className="security-icon">
              <ShieldCheck size={20} />
            </div>
            <h3>{t.securityTitle}</h3>
            <p>{t.detailRuntimeNote}</p>
          </section>
        </div>
      </div>

      <section className="section-card details-sessions-card">
        <div className="section-title">
          <div>
            <h2>{t.deviceSessionsTitle}</h2>
            <p>{t.deviceSessionsEyebrow}</p>
          </div>
          <Activity size={18} className="muted-icon" />
        </div>

        {deviceSessions.length === 0 ? (
          <div className="activity-empty">
            <div className="activity-symbol">
              <Activity size={19} />
            </div>
            <p>{t.deviceSessionsEmpty}</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{t.usageColStatus}</th>
                  <th>{t.usageColStarted}</th>
                  <th>{t.usageColEnded}</th>
                </tr>
              </thead>
              <tbody>
                {deviceSessions.map((item) => (
                  <tr key={item.id}>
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
    </>
  )
}
