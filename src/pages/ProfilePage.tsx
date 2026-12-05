import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Mail,
  Settings,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react'
import { formatDateTime } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { Language, NavTab } from '../types/database'

interface ProfilePageProps {
  displayName: string
  email: string | null
  userId: string | null
  accountCreatedAt: string | null
  profileUpdatedAt: string | null
  lastSignInAt: string | null
  isEmailVerified: boolean
  isAdmin: boolean
  isCloudMode: boolean
  devicesCount: number
  sessionsCount: number
  language: Language
  onSaveProfile: (
    fullName: string,
    preferredLanguage: Language,
  ) => Promise<{ error: string | null }>
  onResendVerification: (email: string) => Promise<{ error: string | null }>
  onNavigate: (tab: NavTab) => void
  t: TranslationSet
}

export function ProfilePage({
  displayName,
  email,
  userId,
  accountCreatedAt,
  profileUpdatedAt,
  lastSignInAt,
  isEmailVerified,
  isAdmin,
  isCloudMode,
  devicesCount,
  sessionsCount,
  language,
  onSaveProfile,
  onResendVerification,
  onNavigate,
  t,
}: ProfilePageProps) {
  const [nameInput, setNameInput] = useState(displayName)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resending, setResending] = useState(false)
  const [verifyNotice, setVerifyNotice] = useState('')

  useEffect(() => {
    setNameInput(displayName)
  }, [displayName])

  const avatarInitial = (displayName || email || 'B').slice(0, 1).toUpperCase()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    setSaving(true)
    setError('')
    setSuccess('')

    const result = await onSaveProfile(nameInput, language)
    setSaving(false)

    if (result.error) {
      setError(result.error)
      return
    }
    setSuccess(isCloudMode ? t.profileSaved : t.profileSavedDemo)
  }

  async function handleResend() {
    if (!email || resending) return
    setResending(true)
    setVerifyNotice('')
    const result = await onResendVerification(email)
    setResending(false)
    if (!result.error) {
      setVerifyNotice(t.resendVerificationSent)
    }
  }

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.profileEyebrow}</span>
          <h1>{t.profileTitle}</h1>
          <p>{t.profileSubtitle}</p>
        </div>
        <button
          type="button"
          className="button button-ghost"
          onClick={() => onNavigate('settings')}
        >
          <Settings size={16} />
          {t.profileGoSettings}
        </button>
      </section>

      <section className="section-card profile-hero-card">
        <div className="profile-hero-left">
          <div className="avatar avatar-xl">{avatarInitial}</div>
          <div>
            <h2>{displayName || t.guestUser}</h2>
            <p>{email ?? t.demoAccount}</p>
            <div className="badge-row">
              <span className="plan-badge plan-badge-accent">
                {isAdmin ? t.roleAdmin : t.roleUser}
              </span>
              {isCloudMode && (
                <span
                  className={`status-pill ${isEmailVerified ? 'status-online' : 'status-stopping'}`}
                >
                  <CheckCircle2 size={12} />
                  {isEmailVerified ? t.emailVerifiedBadge : t.emailPendingBadge}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="profile-hero-stats">
          <div className="profile-mini-stat">
            <Smartphone size={16} />
            <div>
              <strong>{String(devicesCount).padStart(2, '0')}</strong>
              <span>{t.profileDevicesStat}</span>
            </div>
          </div>
          <div className="profile-mini-stat">
            <Activity size={16} />
            <div>
              <strong>{String(sessionsCount).padStart(2, '0')}</strong>
              <span>{t.profileSessionsStat}</span>
            </div>
          </div>
        </div>
      </section>

      <div className="settings-grid profile-grid-gap">
        <section className="section-card">
          <div className="section-title">
            <div>
              <h2>{t.profileCardTitle}</h2>
              <p>{t.profileCardEyebrow}</p>
            </div>
            <User size={18} className="muted-icon" />
          </div>

          <form className="settings-form" onSubmit={handleSubmit}>
            <label>
              {t.displayNameLabel}
              <input
                value={nameInput}
                onChange={(event) => setNameInput(event.target.value)}
                placeholder={t.displayNamePlaceholder}
                maxLength={60}
                disabled={saving}
              />
            </label>

            <label>
              {t.accountEmailLabel}
              <input value={email ?? t.demoAccount} disabled readOnly />
            </label>

            {error && <p className="form-error">{error}</p>}
            {success && <p className="form-notice">{success}</p>}

            <div className="form-actions">
              <button type="submit" className="button button-primary" disabled={saving}>
                {saving ? t.saving : t.saveProfile}
              </button>
            </div>
          </form>
        </section>

        <section className="section-card">
          <div className="section-title">
            <div>
              <h2>{t.profileSummaryTitle}</h2>
              <p>{t.accountCardEyebrow}</p>
            </div>
            <ShieldCheck size={18} className="muted-icon" />
          </div>

          <dl className="detail-list settings-details">
            <div>
              <dt>{t.accountIdLabel}</dt>
              <dd className="mono">{userId ?? 'demo-local'}</dd>
            </div>
            <div>
              <dt>{t.accountRoleLabel}</dt>
              <dd>{isAdmin ? t.roleAdmin : t.roleUser}</dd>
            </div>
            <div>
              <dt>{t.emailVerificationLabel}</dt>
              <dd>
                {isCloudMode
                  ? isEmailVerified
                    ? t.emailVerifiedBadge
                    : t.emailPendingBadge
                  : t.demoAccount}
              </dd>
            </div>
            <div>
              <dt>{t.accountCreatedLabel}</dt>
              <dd>{formatDateTime(accountCreatedAt, language, '—')}</dd>
            </div>
            <div>
              <dt>{t.lastSignInLabel}</dt>
              <dd>{formatDateTime(lastSignInAt, language, '—')}</dd>
            </div>
            <div>
              <dt>{t.profileUpdatedLabel}</dt>
              <dd>{formatDateTime(profileUpdatedAt, language, '—')}</dd>
            </div>
          </dl>

          {verifyNotice && <p className="form-notice">{verifyNotice}</p>}

          <div className="form-actions form-actions-wrap">
            {isCloudMode && !isEmailVerified && email && (
              <button
                type="button"
                className="button button-primary"
                onClick={() => void handleResend()}
                disabled={resending}
              >
                <Mail size={15} />
                {t.resendVerification}
              </button>
            )}
            <button
              type="button"
              className="button button-ghost"
              onClick={() => onNavigate('devices')}
            >
              {t.profileGoDevices}
              <ArrowRight size={15} />
            </button>
          </div>
        </section>
      </div>
    </>
  )
}
