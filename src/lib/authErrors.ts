import type { TranslationSet } from '../i18n/translations'

export function mapAuthErrorMessage(rawMessage: string, t: TranslationSet): string {
  const normalized = rawMessage.toLowerCase()
  if (normalized.includes('invalid login credentials')) {
    return t.authErrInvalidCredentials
  }
  if (normalized.includes('email not confirmed')) {
    return t.authErrEmailNotConfirmed
  }
  if (normalized.includes('already registered') || normalized.includes('already exists')) {
    return t.authErrUserExists
  }
  if (normalized.includes('password should be at least')) {
    return t.passwordTooShort
  }
  if (normalized.includes('rate limit') || normalized.includes('too many requests')) {
    return t.authErrRateLimit
  }
  return rawMessage || t.authError
}
