import { useEffect, useState } from 'react'
import { AlertTriangle, Trash2, X } from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'
import type { CloudDevice } from '../types/database'

interface DeleteDeviceModalProps {
  device: CloudDevice
  t: TranslationSet
  onClose: () => void
  onConfirm: (deviceId: string) => Promise<{ ok: boolean; error?: string }>
}

export function DeleteDeviceModal({ device, t, onClose, onConfirm }: DeleteDeviceModalProps) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !deleting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, deleting])

  async function handleConfirm() {
    if (deleting) return
    setDeleting(true)
    setError('')
    const result = await onConfirm(device.id)
    setDeleting(false)

    if (!result.ok) {
      setError(result.error || t.mutationError)
      return
    }
    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-device-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onClose()
      }}
    >
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <span className="eyebrow">{t.modalEyebrow}</span>
            <h2 id="delete-device-title">{t.deleteModalTitle}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={deleting}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="danger-box">
          <AlertTriangle size={18} />
          <div>
            <strong>{device.display_name}</strong>
            <p>{t.deleteModalWarning}</p>
          </div>
        </div>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-actions">
          <button
            type="button"
            className="button button-ghost"
            onClick={onClose}
            disabled={deleting}
          >
            {t.cancel}
          </button>
          <button
            type="button"
            className="button button-danger"
            onClick={handleConfirm}
            disabled={deleting}
          >
            <Trash2 size={15} />
            {deleting ? t.deleting : t.confirmDelete}
          </button>
        </div>
      </div>
    </div>
  )
}
