import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Layers,
  Plus,
  ShieldCheck,
  Smartphone,
  Zap,
} from 'lucide-react'
import { DeviceRow } from '../components/DeviceRow'
import { StatCard } from '../components/StatCard'
import { formatDateTime, formatMinutes, getSessionStatusLabel } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type {
  CloudDevice,
  DeviceSession,
  Language,
  NavTab,
  UsageSummary,
} from '../types/database'

interface OverviewPageProps {
  displayName: string
  devices: CloudDevice[]
  sessions: DeviceSession[]
  onlineCount: number
  usageSummary: UsageSummary
  loading: boolean
  loadFailed: boolean
  language: Language
  t: TranslationSet
  onAddDevice: () => void
  onNavigate: (tab: NavTab) => void
  onDetails: (device: CloudDevice) => void
  onRename: (device: CloudDevice) => void
  onDelete: (device: CloudDevice) => void
}

export function OverviewPage({
  displayName,
  devices,
  sessions,
  onlineCount,
  usageSummary,
  loading,
  loadFailed,
  language,
  t,
  onAddDevice,
  onNavigate,
  onDetails,
  onRename,
  onDelete,
}: OverviewPageProps) {
  const previewDevices = devices.slice(0, 4)
  const recentSessions = sessions.slice(0, 4)
  const deviceNameById = new Map<string, string>(
    devices.map((d) => [d.id, d.display_name] as const),
  )

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.overviewEyebrow}</span>
          <h1>
            {t.welcome}
            {displayName ? `, ${displayName.split(' ')[0]}` : ''}
          </h1>
          <p>{t.welcomeSubtitle}</p>
        </div>
        <button type="button" className="button button-primary" onClick={onAddDevice}>
          <Plus size={18} />
          {t.addDevice}
        </button>
      </section>

      <section className="stats-grid">
        <StatCard
          icon={<Smartphone size={16} />}
          label={t.statTotal}
          value={String(devices.length).padStart(2, '0')}
          note={t.statTotalNote}
          onClick={() => onNavigate('devices')}
        />
        <StatCard
          icon={<Zap size={16} />}
          label={t.statOnline}
          value={String(onlineCount).padStart(2, '0')}
          note={t.statOnlineNote}
          onClick={() => onNavigate('devices')}
        />
        <StatCard
          icon={<Clock3 size={16} />}
          label={t.statHours}
          value={formatMinutes(usageSummary.totalMinutes)}
          note={t.statHoursNote}
          onClick={() => onNavigate('usage')}
        />
        <StatCard
          icon={<ShieldCheck size={16} />}
          label={t.statPlan}
          value={t.statPlanValue}
          note={t.statPlanNote}
          onClick={() => onNavigate('plans')}
        />
      </section>

      <div className="phase-banner">
        <Layers size={18} />
        <div>
          <strong>{t.phaseBannerTitle}</strong>
          <span>{t.phaseBannerText}</span>
        </div>
        <button
          type="button"
          className="button button-ghost button-compact"
          onClick={() => onNavigate('support')}
        >
          {t.support}
          <ArrowRight size={14} />
        </button>
      </div>

      <section className="section-card devices-section">
        <div className="section-title">
          <div>
            <h2>{t.myDevices}</h2>
            <p>{t.myDevicesEyebrow}</p>
          </div>
          <div className="section-actions">
            {devices.length > 0 && (
              <button
                type="button"
                className="button button-ghost button-compact"
                onClick={() => onNavigate('devices')}
              >
                {t.viewAll}
              </button>
            )}
            <button
              type="button"
              className="button button-ghost button-compact"
              onClick={onAddDevice}
            >
              <Plus size={15} />
              {t.addDevice}
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>{t.loadingDevices}</p>
          </div>
        ) : loadFailed ? (
          <div className="inline-error">{t.loadError}</div>
        ) : previewDevices.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              <Smartphone size={28} />
            </div>
            <h3>{t.emptyDevicesTitle}</h3>
            <p>{t.emptyDevicesHint}</p>
            <button type="button" className="button button-primary" onClick={onAddDevice}>
              <Plus size={17} />
              {t.createFirstDevice}
            </button>
          </div>
        ) : (
          <div className="device-list">
            {previewDevices.map((device) => (
              <DeviceRow
                key={device.id}
                device={device}
                language={language}
                t={t}
                onDetails={onDetails}
                onRename={onRename}
                onDelete={onDelete}
              />
            ))}
          </div>
        )}
      </section>

      <div className="bottom-grid">
        <section className="section-card activity-card">
          <div className="section-title">
            <div>
              <h2>{t.recentActivity}</h2>
              <p>{t.recentActivityEyebrow}</p>
            </div>
            <Activity size={19} className="muted-icon" />
          </div>

          {recentSessions.length === 0 ? (
            <div className="activity-empty">
              <div className="activity-symbol">
                <Activity size={20} />
              </div>
              <p>{t.noActivity}</p>
            </div>
          ) : (
            <div className="session-mini-list">
              {recentSessions.map((item) => (
                <div key={item.id} className="session-mini-row">
                  <div>
                    <strong>{deviceNameById.get(item.device_id) ?? t.unknownDevice}</strong>
                    <small>{formatDateTime(item.created_at, language, '—')}</small>
                  </div>
                  <span className={`session-pill session-${item.status}`}>
                    {getSessionStatusLabel(item.status, t)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="security-card">
          <div className="security-icon">
            <ShieldCheck size={22} />
          </div>
          <h3>{t.securityTitle}</h3>
          <p>{t.securityHint}</p>
          <div className="security-foot">
            <CheckCircle2 size={15} />
            {t.securityFoot}
          </div>
        </section>
      </div>
    </>
  )
}
