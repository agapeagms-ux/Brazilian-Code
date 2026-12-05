import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { KeyRound, LogOut, ShieldCheck, User } from 'lucide-react'
import { LanguageToggle } from '../components/LanguageToggle'
import { formatDateTime } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { Language } from '../types/database'

interface SettingsPageProps {
  displayName: string
  email: string | null
  userId: string | null
  accountCreatedAt: string | null
  isCloudMode: boolean
  language: Language
  onChangeLanguage: (language: Language) => void
  onSaveProfile: (
    fullName: string,
    preferredLanguage: Language,
  ) => Promise<{ error: string | null }>
  onUpdatePassword: (newPassword: string) => Promise<{ error: string | null }>
  onSignOut: () => void
  t: TranslationSet
}

export function SettingsPage({
  displayName,
  email,
  userId,
  accountCreatedAt,
  isCloudMode,
  language,
  onChangeLanguage,
  onSaveProfile,
  onUpdatePassword,
  onSignOut,
  t,
}: SettingsPageProps) {
  const [nameInput, setNameInput] = useState(displayName)
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  useEffect(() => {
    setNameInput(displayName)
  }, [displayName])

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingProfile) return

    setSavingProfile(true)
    setProfileError('')
    setProfileSuccess('')

    const result = await onSaveProfile(nameInput, language)
    setSavingProfile(false)

    if (result.error) {
      setProfileError(result.error)
      return
    }
    setProfileSuccess(isCloudMode ? t.profileSaved : t.profileSavedDemo)
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isCloudMode || savingPassword) return

    setPasswordError('')
    setPasswordSuccess('')

    if (newPassword.length < 6) {
      setPasswordError(t.passwordTooShort)
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t.passwordMismatch)
      return
    }

    setSavingPassword(true)
    const result = await onUpdatePassword(newPassword)
    setSavingPassword(false)

    if (result.error) {
      setPasswordError(result.error)
      return
    }
    setNewPassword('')
    setConfirmPassword('')
    setPasswordSuccess(t.passwordUpdated)
  }

  return (
    <>
      <section className="page-heading">
        <div>
          <span className="eyebrow">{t.settingsEyebrow}</span>
          <h1>{t.settingsTitle}</h1>
          <p>{t.settingsSubtitle}</p>
        </div>
      </section>

      <div className="settings-grid">
        <section className="section-card">
          <div className="section-title">
            <div>
              <h2>{t.profileCardTitle}</h2>
              <p>{t.profileCardEyebrow}</p>
            </div>
            <User size={18} className="muted-icon" />
          </div>

          <form className="settings-form" onSubmit={handleProfileSubmit}>
            <label>
              {t.displayNameLabel}
              <input
                value={nameInput}
                onChange={(event) => setNameInput(event.target.value)}
                placeholder={t.displayNamePlaceholder}
                maxLength={60}
                disabled={savingProfile}
              />
            </label>

            <label>
              {t.accountEmailLabel}
              <input value={email ?? t.demoAccount} disabled readOnly />
            </label>

            <div className="settings-inline-row">
              <span>{t.preferredLanguageLabel}</span>
              <LanguageToggle
                language={language}
                onChange={onChangeLanguage}
                ariaLabel={t.preferredLanguageLabel}
              />
            </div>

            {profileError && <p className="form-error">{profileError}</p>}
            {profileSuccess && <p className="form-notice">{profileSuccess}</p>}

            <div className="form-actions">
              <button type="submit" className="button button-primary" disabled={savingProfile}>
                {savingProfile ? t.saving : t.saveProfile}
              </button>
            </div>
          </form>
        </section>

        <section className="section-card">
          <div className="section-title">
            <div>
              <h2>{t.accountCardTitle}</h2>
              <p>{t.accountCardEyebrow}</p>
            </div>
            <ShieldCheck size={18} className="muted-icon" />
          </div>

          <dl className="detail-list settings-details">
            <div>
              <dt>{t.accountModeLabel}</dt>
              <dd>{isCloudMode ? t.accountModeCloud : t.accountModeDemo}</dd>
            </div>
            <div>
              <dt>{t.accountIdLabel}</dt>
              <dd className="mono">{userId ?? 'demo-local'}</dd>
            </div>
            <div>
              <dt>{t.accountCreatedLabel}</dt>
              <dd>{formatDateTime(accountCreatedAt, language, '—')}</dd>
            </div>
          </dl>

          {isCloudMode && (
            <div className="form-actions">
              <button type="button" className="button button-ghost" onClick={onSignOut}>
                <LogOut size={15} />
                {t.signOutButton}
              </button>
            </div>
          )}
        </section>

        <section className="section-card settings-card-wide">
          <div className="section-title">
            <div>
              <h2>{t.passwordCardTitle}</h2>
              <p>{t.passwordCardEyebrow}</p>
            </div>
            <KeyRound size={18} className="muted-icon" />
          </div>

          {!isCloudMode ? (
            <p className="muted-copy">{t.passwordDemoHint}</p>
          ) : (
            <form className="settings-form settings-password-form" onSubmit={handlePasswordSubmit}>
              <label>
                {t.newPasswordLabel}
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  minLength={6}
                  required
                  placeholder={t.passwordPlaceholder}
                  autoComplete="new-password"
                  disabled={savingPassword}
                />
              </label>

              <label>
                {t.confirmPasswordLabel}
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  minLength={6}
                  required
                  placeholder={t.passwordPlaceholder}
                  autoComplete="new-password"
                  disabled={savingPassword}
                />
              </label>

              {passwordError && <p className="form-error">{passwordError}</p>}
              {passwordSuccess && <p className="form-notice">{passwordSuccess}</p>}

              <div className="form-actions">
                <button type="submit" className="button button-primary" disabled={savingPassword}>
                  {savingPassword ? t.saving : t.updatePassword}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </>
  )
}
