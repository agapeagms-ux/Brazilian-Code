import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { Brand } from '../components/Brand'
import { LanguageToggle } from '../components/LanguageToggle'
import type { TranslationSet } from '../i18n/translations'
import { mapAuthErrorMessage } from '../lib/authErrors'
import type { Language } from '../types/database'

interface AuthPageProps {
  initialMode?: 'login' | 'signup'
  language: Language
  isSupabaseConfigured: boolean
  onChangeLanguage: (language: Language) => void
  onBackHome: () => void
  onOpenDemo: () => void
  onSignIn: (email: string, password: string) => Promise<{ error: string | null }>
  onSignUp: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ error: string | null; needsEmailConfirmation?: boolean }>
  onResetPassword: (email: string) => Promise<{ error: string | null }>
  t: TranslationSet
}

export function AuthPage({
  initialMode = 'login',
  language,
  isSupabaseConfigured,
  onChangeLanguage,
  onBackHome,
  onOpenDemo,
  onSignIn,
  onSignUp,
  onResetPassword,
  t,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode)
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [passwordValue, setPasswordValue] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    setMode(initialMode)
    setError('')
    setNotice('')
  }, [initialMode])

  function switchMode(nextMode: 'login' | 'signup' | 'reset') {
    setMode(nextMode)
    setError('')
    setNotice('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    setNotice('')

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? '').trim()

    if (mode === 'reset') {
      const result = await onResetPassword(email)
      if (result.error) {
        setError(mapAuthErrorMessage(result.error, t))
      } else {
        setNotice(t.resetSent)
      }
      setBusy(false)
      return
    }

    if (mode === 'login') {
      const result = await onSignIn(email, password)
      if (result.error) {
        setError(mapAuthErrorMessage(result.error, t))
      }
    } else {
      const result = await onSignUp(email, password, name)
      if (result.error) {
        setError(mapAuthErrorMessage(result.error, t))
      } else if (result.needsEmailConfirmation) {
        setNotice(t.signUpSuccess)
      }
    }
    setBusy(false)
  }

  const headingTitle =
    mode === 'login' ? t.login : mode === 'signup' ? t.signup : t.resetTitle
  const headingSubtitle = mode === 'reset' ? t.resetSubtitle : t.authSubtitle
  const submitLabel =
    mode === 'login' ? t.signIn : mode === 'signup' ? t.createAccount : t.sendResetLink
  const hasMinLength = passwordValue.length >= 6

  return (
    <div className="auth-screen">
      <div className="auth-glow" aria-hidden="true" />
      <div className="auth-card">
        <div className="auth-top-bar">
          <button type="button" className="text-button back-link" onClick={onBackHome}>
            <ArrowLeft size={14} />
            {t.backHome}
          </button>
          <LanguageToggle language={language} onChange={onChangeLanguage} ariaLabel={t.language} />
        </div>

        <Brand tagline={t.brandTagline} />

        <div className="auth-heading">
          <span className="eyebrow">{t.authEyebrow}</span>
          <h1>{headingTitle}</h1>
          <p>{headingSubtitle}</p>
        </div>

        {!isSupabaseConfigured ? (
          <div className="auth-demo-box">
            <p>{t.demoAuthHint}</p>
            <button type="button" className="button button-primary full" onClick={onOpenDemo}>
              {t.openDemoButton}
            </button>
          </div>
        ) : (
          <>
            <form onSubmit={handleSubmit} className="auth-form">
              {mode === 'signup' && (
                <label>
                  {t.name}
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    placeholder={t.namePlaceholder}
                    disabled={busy}
                  />
                </label>
              )}

              <label>
                {t.email}
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder={t.emailPlaceholder}
                  disabled={busy}
                />
              </label>

              {mode !== 'reset' && (
                <label>
                  <div className="label-row">
                    <span>{t.password}</span>
                    {mode === 'login' && (
                      <button
                        type="button"
                        className="text-button text-button-subtle"
                        onClick={() => switchMode('reset')}
                      >
                        {t.forgotPassword}
                      </button>
                    )}
                  </div>
                  <div className="password-input-wrap">
                    <input
                      name="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                      minLength={6}
                      required
                      value={passwordValue}
                      onChange={(event) => setPasswordValue(event.target.value)}
                      placeholder={t.passwordPlaceholder}
                      disabled={busy}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.hidePassword : t.showPassword}
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {mode === 'signup' && (
                    <span className={`password-rule ${hasMinLength ? 'password-rule-ok' : ''}`}>
                      <CheckCircle2 size={13} />
                      {hasMinLength ? t.passwordRuleStrong : t.passwordRuleLength}
                    </span>
                  )}
                </label>
              )}

              {error && <p className="form-error">{error}</p>}
              {notice && <p className="form-notice">{notice}</p>}

              <button type="submit" className="button button-primary full" disabled={busy}>
                {busy ? t.signing : submitLabel}
              </button>
            </form>

            <p className="auth-switch">
              {mode === 'reset' ? (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => switchMode('login')}
                >
                  {t.backToLogin}
                </button>
              ) : (
                <>
                  {mode === 'login' ? t.noAccount : t.haveAccount}{' '}
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
                  >
                    {mode === 'login' ? t.signup : t.login}
                  </button>
                </>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  )
}
