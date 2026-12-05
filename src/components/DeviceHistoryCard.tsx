import { History } from 'lucide-react'
import { formatDateTime } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { DeviceEvent, DeviceEventType, Language } from '../types/database'

interface DeviceHistoryCardProps {
  events: DeviceEvent[]
  language: Language
  t: TranslationSet
}

function getEventLabel(type: DeviceEventType, t: TranslationSet): string {
  const map: Record<DeviceEventType, string> = {
    created: t.eventCreated,
    renamed: t.eventRenamed,
    status_changed: t.eventStatusChanged,
    deleted: t.eventDeleted,
  }
  return map[type]
}

function getEventDetailText(event: DeviceEvent): string | null {
  if (event.event_type === 'renamed') {
    const prev = typeof event.details.previous_name === 'string' ? event.details.previous_name : ''
    const next = typeof event.details.new_name === 'string' ? event.details.new_name : ''
    if (prev && next) return `${prev} → ${next}`
  }
  if (event.event_type === 'status_changed') {
    const from = typeof event.details.from === 'string' ? event.details.from : ''
    const to = typeof event.details.to === 'string' ? event.details.to : ''
    if (from && to) return `${from} → ${to}`
  }
  return null
}

export function DeviceHistoryCard({ events, language, t }: DeviceHistoryCardProps) {
  return (
    <section className="section-card details-sessions-card">
      <div className="section-title">
        <div>
          <h2>{t.deviceHistoryTitle}</h2>
          <p>{t.deviceHistoryEyebrow}</p>
        </div>
        <History size={18} className="muted-icon" />
      </div>

      {events.length === 0 ? (
        <div className="activity-empty">
          <div className="activity-symbol">
            <History size={19} />
          </div>
          <p>{t.deviceHistoryEmpty}</p>
        </div>
      ) : (
        <div className="history-list">
          {events.map((item) => {
            const detail = getEventDetailText(item)
            return (
              <div key={item.id} className="history-row">
                <span className={`history-pill history-${item.event_type}`}>
                  {getEventLabel(item.event_type, t)}
                </span>
                <div className="history-info">
                  <strong>{item.device_name}</strong>
                  {detail && <small>{detail}</small>}
                </div>
                <time className="history-time">
                  {formatDateTime(item.created_at, language, '—')}
                </time>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
