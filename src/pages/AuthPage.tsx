import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowLeft, CheckCircle2, Eye, EyeOff, Mail } from 'lucide-react'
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
  onResendVerification: (email: string) => Promise<{ error: string | null }>
  t: TranslationSet
}

function getPasswordStrength(value: string): 'weak' | 'medium' | 'strong' {
  if (value.length < 6) return 'weak'
  let score = 0
  if (value.length >= 8) score += 1
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1
  if (/\d/.test(value)) score += 1
  if (/[^A-Za-z0-9]/.test(value)) score += 1
  if (score >= 3) return 'strong'
  return 'medium'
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
  onResendVerification,
  t,
}: AuthPageProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'reset'>(initialMode)
  const [busy, setBusy] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [emailValue, setEmailValue] = useState('')
  const [passwordValue, setPasswordValue] = useState('')
  const [confirmValue, setConfirmValue] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState('')
  const [resendCooldown, setResendCooldown] = useState(0)

  useEffect(() => {
    setMode(initialMode)
    setError('')
    setNotice('')
  }, [initialMode])

  useEffect(() => {
    if (resendCooldown <= 0) return
    const timer = window.setTimeout(() => setResendCooldown((prev) => prev - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  function switchMode(nextMode: 'login' | 'signup' | 'reset') {
    setMode(nextMode)
    setError('')
    setNotice('')
    setConfirmValue('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError('')
    setNotice('')

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? '').trim()

    if (mode === 'signup') {
      if (name.length < 2) {
        setError(t.nameTooShort)
        return
      }
      if (password.length < 6) {
        setError(t.passwordTooShort)
        return
      }
      if (password !== confirmValue) {
        setError(t.passwordMismatch)
        return
      }
    }

    setBusy(true)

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
        if (result.error.toLowerCase().includes('email not confirmed')) {
          setPendingVerifyEmail(email)
        }
      }
    } else {
      const result = await onSignUp(email, password, name)
      if (result.error) {
        setError(mapAuthErrorMessage(result.error, t))
      } else if (result.needsEmailConfirmation) {
        setNotice(t.signUpSuccess)
        setPendingVerifyEmail(email)
      }
    }
    setBusy(false)
  }

  async function handleResend() {
    if (!pendingVerifyEmail || resendCooldown > 0 || busy) return
    setBusy(true)
    setError('')
    const result = await onResendVerification(pendingVerifyEmail)
    setBusy(false)
    if (result.error) {
      setError(mapAuthErrorMessage(result.error, t))
      return
    }
    setNotice(t.resendVerificationSent)
    setResendCooldown(60)
  }

  const headingTitle =
    mode === 'login' ? t.login : mode === 'signup' ? t.signup : t.resetTitle
  const headingSubtitle = mode === 'reset' ? t.resetSubtitle : t.authSubtitle
  const submitLabel =
    mode === 'login' ? t.signIn : mode === 'signup' ? t.createAccount : t.sendResetLink
  const hasMinLength = passwordValue.length >= 6
  const strength = getPasswordStrength(passwordValue)
  const strengthLabel =
    strength === 'strong'
      ? t.passwordStrengthStrong
      : strength === 'medium'
        ? t.passwordStrengthMedium
        : t.passwordStrengthWeak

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
                    minLength={2}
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
                  value={emailValue}
                  onChange={(event) => setEmailValue(event.target.value)}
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
                    <div className="strength-box">
                      <div className={`strength-bar strength-${strength}`}>
                        <span />
                        <span />
                        <span />
                      </div>
                      <span className={`password-rule ${hasMinLength ? 'password-rule-ok' : ''}`}>
                        <CheckCircle2 size={13} />
                        {passwordValue.length > 0
                          ? `${t.passwordStrengthLabel}: ${strengthLabel}`
                          : t.passwordRuleLength}
                      </span>
                    </div>
                  )}
                </label>
              )}

              {mode === 'signup' && (
                <label>
                  {t.confirmPasswordSignup}
                  <input
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={6}
                    required
                    value={confirmValue}
                    onChange={(event) => setConfirmValue(event.target.value)}
                    placeholder={t.passwordPlaceholder}
                    disabled={busy}
                  />
                </label>
              )}

              {error && <p className="form-error">{error}</p>}
              {notice && <p className="form-notice">{notice}</p>}

              {pendingVerifyEmail && (
                <button
                  type="button"
                  className="button button-ghost full"
                  onClick={handleResend}
                  disabled={busy || resendCooldown > 0}
                >
                  <Mail size={15} />
                  {resendCooldown > 0
                    ? `${t.resendVerificationWait} ${resendCooldown}s`
                    : t.resendVerification}
                </button>
              )}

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
