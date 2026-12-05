import { useCallback, useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import type { Language, Profile } from '../types/database'

interface AuthActionResult {
  error: string | null
  needsEmailConfirmation?: boolean
}

export function useAuth(onProfileLanguage?: (language: Language) => void) {
  const [session, setSession] = useState<Session | null>(null)
  const [authReady, setAuthReady] = useState(!isSupabaseConfigured)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [demoDisplayName, setDemoDisplayName] = useState('')
  const [isRecoveryMode, setIsRecoveryMode] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true)
      return
    }
    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setSession(data.session)
      setAuthReady(true)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      setSession(nextSession)
      setAuthReady(true)
      if (event === 'PASSWORD_RECOVERY') {
        setIsRecoveryMode(true)
        window.location.hash = '#settings'
      }
    })
    return () => {
      mounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function loadProfile() {
      if (!supabase || !session?.user) {
        setProfile(null)
        return
      }
      const { data } = await supabase
        .from('profiles')
        .select('id, full_name, preferred_language, role, created_at, updated_at')
        .eq('id', session.user.id)
        .maybeSingle()

      if (cancelled) return
      if (data) {
        const typedProfile = data as Profile
        setProfile(typedProfile)
        if (
          onProfileLanguage &&
          (typedProfile.preferred_language === 'pt' || typedProfile.preferred_language === 'en')
        ) {
          onProfileLanguage(typedProfile.preferred_language)
        }
      } else {
        setProfile(null)
      }
    }
    void loadProfile()
    return () => {
      cancelled = true
    }
  }, [session, onProfileLanguage])

  const signIn = useCallback(async (email: string, password: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Supabase not configured' }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    return { error: error ? error.message : null }
  }, [])

  const signUp = useCallback(
    async (email: string, password: string, fullName: string): Promise<AuthActionResult> => {
      if (!supabase) return { error: 'Supabase not configured' }
      const emailRedirectTo = `${window.location.origin}${window.location.pathname}#overview`
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo,
          data: { full_name: fullName.trim() },
        },
      })
      if (error) return { error: error.message }
      return { error: null, needsEmailConfirmation: !data.session }
    },
    [],
  )

  const resendVerificationEmail = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Supabase not configured' }
    const emailRedirectTo = `${window.location.origin}${window.location.pathname}#overview`
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: { emailRedirectTo },
    })
    return { error: error ? error.message : null }
  }, [])

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut({ scope: 'local' })
    setSession(null)
    setProfile(null)
    setIsRecoveryMode(false)
  }, [])

  const signOutAllDevices = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) {
      setSession(null)
      setProfile(null)
      return { error: null }
    }
    const { error } = await supabase.auth.signOut({ scope: 'global' })
    if (!error) {
      setSession(null)
      setProfile(null)
      setIsRecoveryMode(false)
    }
    return { error: error ? error.message : null }
  }, [])

  const refreshSession = useCallback(async (): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Supabase not configured' }
    const { data, error } = await supabase.auth.refreshSession()
    if (!error && data.session) {
      setSession(data.session)
    }
    return { error: error ? error.message : null }
  }, [])

  const updateProfile = useCallback(
    async (fullName: string, preferredLanguage: Language): Promise<AuthActionResult> => {
      const cleaned = fullName.trim()
      if (!supabase || !session?.user) {
        setDemoDisplayName(cleaned)
        return { error: null }
      }

      const { data, error } = await supabase
        .from('profiles')
        .upsert(
          {
            id: session.user.id,
            full_name: cleaned || null,
            preferred_language: preferredLanguage,
          },
          { onConflict: 'id' },
        )
        .select('id, full_name, preferred_language, role, created_at, updated_at')
        .single()

      if (error) return { error: error.message }
      setProfile(data as Profile)
      await supabase.auth.updateUser({ data: { full_name: cleaned } })
      return { error: null }
    },
    [session],
  )

  const updatePassword = useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      if (!supabase || !session?.user) {
        return { error: 'Supabase not configured' }
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (!error) {
        setIsRecoveryMode(false)
      }
      return { error: error ? error.message : null }
    },
    [session],
  )

  const requestPasswordReset = useCallback(async (email: string): Promise<AuthActionResult> => {
    if (!supabase) return { error: 'Supabase not configured' }
    const redirectTo = `${window.location.origin}${window.location.pathname}#settings`
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo })
    return { error: error ? error.message : null }
  }, [])

  const displayName =
    profile?.full_name ||
    (typeof session?.user.user_metadata?.full_name === 'string'
      ? session.user.user_metadata.full_name
      : '') ||
    demoDisplayName

  const isEmailVerified = Boolean(session?.user.email_confirmed_at)
  const isAdmin = profile?.role === 'admin'

  return {
    session,
    authReady,
    profile,
    displayName,
    isEmailVerified,
    isAdmin,
    isRecoveryMode,
    signIn,
    signUp,
    resendVerificationEmail,
    signOut,
    signOutAllDevices,
    refreshSession,
    updateProfile,
    updatePassword,
    requestPasswordReset,
  }
}
