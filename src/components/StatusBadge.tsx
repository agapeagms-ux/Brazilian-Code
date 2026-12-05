import { getDeviceStatusLabel } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { DeviceStatus } from '../types/database'

interface StatusBadgeProps {
  status: DeviceStatus
  t: TranslationSet
}

export function StatusBadge({ status, t }: StatusBadgeProps) {
  return (
    <span className={`status-pill status-${status}`}>
      <i aria-hidden="true" />
      {getDeviceStatusLabel(status, t)}
    </span>
  )
}
