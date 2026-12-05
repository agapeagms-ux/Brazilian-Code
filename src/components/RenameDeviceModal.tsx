import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Pencil, X } from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'
import type { CloudDevice } from '../types/database'

interface RenameDeviceModalProps {
  device: CloudDevice
  t: TranslationSet
  onClose: () => void
  onSubmit: (deviceId: string, newName: string) => Promise<{ ok: boolean; error?: string }>
}

export function RenameDeviceModal({ device, t, onClose, onSubmit }: RenameDeviceModalProps) {
  const [name, setName] = useState(device.display_name)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, submitting])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || submitting) return

    if (trimmed === device.display_name) {
      onClose()
      return
    }

    setSubmitting(true)
    setError('')
    const result = await onSubmit(device.id, trimmed)
    setSubmitting(false)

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
      aria-labelledby="rename-device-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose()
      }}
    >
      <form className="modal-card" onSubmit={handleSubmit}>
        <div className="modal-head">
          <div>
            <span className="eyebrow">{t.modalEyebrow}</span>
            <h2 id="rename-device-title">{t.renameModalTitle}</h2>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            disabled={submitting}
            aria-label={t.close}
          >
            <X size={18} />
          </button>
        </div>

        <label>
          {t.deviceNameLabel}
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={40}
            required
            autoFocus
            disabled={submitting}
          />
          <span className="field-hint">{t.deviceNameHint}</span>
        </label>

        {error && <p className="form-error">{error}</p>}

        <div className="modal-actions">
          <button
            type="button"
            className="button button-ghost"
            onClick={onClose}
            disabled={submitting}
          >
            {t.cancel}
          </button>
          <button type="submit" className="button button-primary" disabled={submitting || !name.trim()}>
            <Pencil size={15} />
            {submitting ? t.saving : t.saveChanges}
          </button>
        </div>
      </form>
    </div>
  )
}
