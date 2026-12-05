import { useEffect } from 'react'
import { Cloud, X } from 'lucide-react'
import { formatDateTime } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { CloudDevice, Language } from '../types/database'
import { StatusBadge } from './StatusBadge'

interface DeviceDetailsModalProps {
  device: CloudDevice
  language: Language
  t: TranslationSet
  onClose: () => void
}

export function DeviceDetailsModal({ device, language, t, onClose }: DeviceDetailsModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="details-device-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <span className="eyebrow">{t.modalEyebrow}</span>
            <h2 id="details-device-title">{device.display_name}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose} aria-label={t.close}>
            <X size={18} />
          </button>
        </div>

        <dl className="detail-list">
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

        <p className="modal-note">
          <Cloud size={16} />
          <span>{t.detailRuntimeNote}</span>
        </p>

        <div className="modal-actions">
          <button type="button" className="button button-primary" onClick={onClose}>
            {t.close}
          </button>
        </div>
      </div>
    </div>
  )
}
