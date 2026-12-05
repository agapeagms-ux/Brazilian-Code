import { useState } from 'react'
import {
  Activity,
  ArrowLeft,
  Cloud,
  ListChecks,
  MonitorSmartphone,
  Pencil,
  Play,
  Radio,
  ShieldCheck,
  Smartphone,
  Square,
  Trash2,
} from 'lucide-react'
import { DeviceHistoryCard } from '../components/DeviceHistoryCard'
import { StatusBadge } from '../components/StatusBadge'
import { formatDateTime, getSessionStatusLabel } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import { isApiConfigured, requestDeviceStart, requestDeviceStop } from '../lib/api'
import type {
  CloudDevice,
  DeviceEvent,
  DeviceSession,
  Language,
  ProvisioningJob,
} from '../types/database'

interface DeviceDetailsPageProps {
  device: CloudDevice | null
  sessions: DeviceSession[]
  deviceEvents: DeviceEvent[]
  provisioningJobs: ProvisioningJob[]
  realtimeLive: boolean
  accessToken: string | null
  language: Language
  t: TranslationSet
  onBack: () => void
  onRename: (device: CloudDevice) => void
  onDelete: (device: CloudDevice) => void
  onNotify: (message: string) => void
}

export function DeviceDetailsPage({
  device,
  sessions,
  deviceEvents,
  provisioningJobs,
  realtimeLive,
  accessToken,
  language,
  t,
  onBack,
  onRename,
  onDelete,
  onNotify,
}: DeviceDetailsPageProps) {
  const [lifecycleBusy, setLifecycleBusy] = useState(false)
  const [lifecycleError, setLifecycleError] = useState('')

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
  const filteredEvents = deviceEvents.filter((item) => item.device_id === device.id)
  const filteredJobs = provisioningJobs.filter((item) => item.device_id === device.id)

  const canCallApi = Boolean(isApiConfigured && accessToken)
  const canStart = canCallApi && (device.status === 'offline' || device.status === 'error')
  const canStop =
    canCallApi &&
    (device.status === 'online' ||
      device.status === 'provisioning' ||
      device.status === 'connecting')

  async function handleStart() {
    if (!device || !accessToken || lifecycleBusy) return
    setLifecycleBusy(true)
    setLifecycleError('')
    const res = await requestDeviceStart(device.id, accessToken)
    setLifecycleBusy(false)
    if (res.error) {
      setLifecycleError(res.error)
      return
    }
    onNotify(t.jobQueuedNotice)
  }

  async function handleStop() {
    if (!device || !accessToken || lifecycleBusy) return
    setLifecycleBusy(true)
    setLifecycleError('')
    const res = await requestDeviceStop(device.id, accessToken)
    setLifecycleBusy(false)
    if (res.error) {
      setLifecycleError(res.error)
      return
    }
    onNotify(t.jobStopNotice)
  }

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
            {realtimeLive && (
              <span className="status-pill status-online">
                <Radio size={11} />
                {t.realtimeConnectedBadge}
              </span>
            )}
          </div>
          <p>{t.deviceSubLabel}</p>
        </div>

        <div className="section-actions">
          <button
            type="button"
            className="button button-primary"
            onClick={() => void handleStart()}
            disabled={!canStart || lifecycleBusy}
          >
            <Play size={15} />
            {t.startDeviceButton}
          </button>
          <button
            type="button"
            className="button button-ghost"
            onClick={() => void handleStop()}
            disabled={!canStop || lifecycleBusy}
          >
            <Square size={14} />
            {t.stopDeviceButton}
          </button>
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

      {!isApiConfigured && (
        <div className="info-banner">
          <Cloud size={17} />
          <div>
            <span>{t.apiNotConfiguredHint}</span>
          </div>
        </div>
      )}

      {lifecycleError && <p className="inline-error">{lifecycleError}</p>}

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
            <h2>{t.queueCardTitle}</h2>
            <p>{t.queueCardEyebrow}</p>
          </div>
          <ListChecks size={18} className="muted-icon" />
        </div>

        {filteredJobs.length === 0 ? (
          <div className="activity-empty">
            <div className="activity-symbol">
              <ListChecks size={19} />
            </div>
            <p>{t.queueEmpty}</p>
          </div>
        ) : (
          <div className="history-list">
            {filteredJobs.map((job) => (
              <div key={job.id} className="history-row">
                <span className={`history-pill history-${job.action === 'start' ? 'created' : 'status_changed'}`}>
                  {job.action.toUpperCase()} · {job.status}
                </span>
                <div className="history-info">
                  <strong className="mono">{job.id.slice(0, 8)}</strong>
                  {job.error_message && <small>{job.error_message}</small>}
                </div>
                <time className="history-time">
                  {formatDateTime(job.created_at, language, '—')}
                </time>
              </div>
            ))}
          </div>
        )}
      </section>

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

      <DeviceHistoryCard events={filteredEvents} language={language} t={t} />
    </>
  )
}
