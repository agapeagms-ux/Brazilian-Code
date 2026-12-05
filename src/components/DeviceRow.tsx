import { Info, Pencil, Smartphone, Trash2 } from 'lucide-react'
import { formatDateTime } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { CloudDevice, Language } from '../types/database'
import { StatusBadge } from './StatusBadge'

interface DeviceRowProps {
  device: CloudDevice
  language: Language
  t: TranslationSet
  onDetails: (device: CloudDevice) => void
  onRename: (device: CloudDevice) => void
  onDelete: (device: CloudDevice) => void
}

export function DeviceRow({
  device,
  language,
  t,
  onDetails,
  onRename,
  onDelete,
}: DeviceRowProps) {
  return (
    <div className="device-row">
      <div className="device-symbol" aria-hidden="true">
        <Smartphone size={20} />
      </div>

      <div className="device-info">
        <button
          type="button"
          className="device-name-link"
          onClick={() => onDetails(device)}
        >
          {device.display_name}
        </button>
        <small>
          {t.deviceSubLabel} · {formatDateTime(device.created_at, language, '—')}
        </small>
      </div>

      <StatusBadge status={device.status} t={t} />

      <div className="device-actions">
        <button
          type="button"
          className="icon-button"
          title={t.actionDetails}
          aria-label={`${t.actionDetails}: ${device.display_name}`}
          onClick={() => onDetails(device)}
        >
          <Info size={16} />
        </button>
        <button
          type="button"
          className="icon-button"
          title={t.actionRename}
          aria-label={`${t.actionRename}: ${device.display_name}`}
          onClick={() => onRename(device)}
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          className="icon-button icon-button-danger"
          title={t.actionDelete}
          aria-label={`${t.actionDelete}: ${device.display_name}`}
          onClick={() => onDelete(device)}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  )
}
