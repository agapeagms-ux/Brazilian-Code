import { useState } from 'react'
import type { FormEvent } from 'react'
import { Globe2, KeyRound, LogOut, ShieldCheck } from 'lucide-react'
import { LanguageToggle } from '../components/LanguageToggle'
import { formatDateTime } from '../i18n/translations'
import type { TranslationSet } from '../i18n/translations'
import type { Language } from '../types/database'

interface SettingsPageProps {
  displayName: string
  userId: string | null
  accountCreatedAt: string | null
  isCloudMode: boolean
  language: Language
  onChangeLanguage: (language: Language) => void
  onSaveLanguage: (
    fullName: string,
    preferredLanguage: Language,
  ) => Promise<{ error: string | null }>
  onUpdatePassword: (newPassword: string) => Promise<{ error: string | null }>
  onSignOut: () => void
  t: TranslationSet
}

export function SettingsPage({
  displayName,
  userId,
  accountCreatedAt,
  isCloudMode,
  language,
  onChangeLanguage,
  onSaveLanguage,
  onUpdatePassword,
  onSignOut,
  t,
}: SettingsPageProps) {
  const [savingLang, setSavingLang] = useState(false)
  const [langError, setLangError] = useState('')
  const [langSuccess, setLangSuccess] = useState('')

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  async function handleSaveLanguage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savingLang) return

    setSavingLang(true)
    setLangError('')
    setLangSuccess('')

    const result = await onSaveLanguage(displayName, language)
    setSavingLang(false)

    if (result.error) {
      setLangError(result.error)
      return
    }
    setLangSuccess(isCloudMode ? t.preferencesSaved : t.preferencesSavedDemo)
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
              <h2>{t.preferencesCardTitle}</h2>
              <p>{t.preferencesCardEyebrow}</p>
            </div>
            <Globe2 size={18} className="muted-icon" />
          </div>

          <form className="settings-form" onSubmit={handleSaveLanguage}>
            <div className="settings-inline-row">
              <span>{t.preferredLanguageLabel}</span>
              <LanguageToggle
                language={language}
                onChange={onChangeLanguage}
                ariaLabel={t.preferredLanguageLabel}
              />
            </div>

            {langError && <p className="form-error">{langError}</p>}
            {langSuccess && <p className="form-notice">{langSuccess}</p>}

            <div className="form-actions">
              <button type="submit" className="button button-primary" disabled={savingLang}>
                {savingLang ? t.saving : t.savePreferences}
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
