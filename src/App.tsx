import { useEffect, useState } from 'react'
import { CheckCircle2, Sparkles, X } from 'lucide-react'
import { AddDeviceModal } from './components/AddDeviceModal'
import { DeleteDeviceModal } from './components/DeleteDeviceModal'
import { MobileBottomNav } from './components/MobileBottomNav'
import { RenameDeviceModal } from './components/RenameDeviceModal'
import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { useAuth } from './hooks/useAuth'
import { useDevices } from './hooks/useDevices'
import { useHashRoute } from './hooks/useHashRoute'
import { useLanguage } from './hooks/useLanguage'
import { translations } from './i18n/translations'
import { isSupabaseConfigured } from './lib/supabase'
import { AdminPage } from './pages/AdminPage'
import { AuthPage } from './pages/AuthPage'
import { DeviceDetailsPage } from './pages/DeviceDetailsPage'
import { DevicesPage } from './pages/DevicesPage'
import { LandingPage } from './pages/LandingPage'
import { OverviewPage } from './pages/OverviewPage'
import { PlansPage } from './pages/PlansPage'
import { ProfilePage } from './pages/ProfilePage'
import { SettingsPage } from './pages/SettingsPage'
import { SupportPage } from './pages/SupportPage'
import { UsagePage } from './pages/UsagePage'
import type { CloudDevice, NavTab } from './types/database'

function App() {
  const { language, setLanguage } = useLanguage()
  const t = translations[language]
  const {
    publicRoute,
    activeTab,
    selectedDeviceId,
    navigateTab,
    navigatePublic,
    navigateDevice,
  } = useHashRoute()

  const {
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
  } = useAuth(setLanguage)

  const {
    devices,
    sessions,
    deviceEvents,
    provisioningJobs,
    resourceSamples,
    realtimeLive,
    loading: loadingDevices,
    loadFailed,
    isCloudMode,
    onlineCount,
    usageSummary,
    createDevice,
    renameDevice,
    deleteDevice,
  } = useDevices(session)

  const [mobileNav, setMobileNav] = useState(false)
  const [notice, setNotice] = useState('')

  const [showAddModal, setShowAddModal] = useState(false)
  const [renameTarget, setRenameTarget] = useState<CloudDevice | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CloudDevice | null>(null)

  const selectedDevice = selectedDeviceId
    ? devices.find((device) => device.id === selectedDeviceId) ?? null
    : null

  useEffect(() => {
    if (session && (publicRoute === 'login' || publicRoute === 'signup')) {
      navigateTab('overview')
    }
  }, [session, publicRoute, navigateTab])

  useEffect(() => {
    if (publicRoute === 'home') {
      document.title = 'Brazilian Cloud — Cloud Phone Android'
      return
    }
    if (publicRoute === 'login' || publicRoute === 'signup') {
      document.title = `${publicRoute === 'login' ? t.login : t.signup} · Brazilian Cloud`
      return
    }
    const tabTitles: Record<NavTab, string> = {
      overview: t.overview,
      devices: t.devices,
      usage: t.usage,
      plans: t.plans,
      profile: t.profile,
      settings: t.settings,
      support: t.support,
      admin: t.admin,
    }
    document.title = `${tabTitles[activeTab]} · Brazilian Cloud`
  }, [publicRoute, activeTab, t])

  useEffect(() => {
    if (!notice) return
    const timer = window.setTimeout(() => setNotice(''), 6000)
    return () => window.clearTimeout(timer)
  }, [notice])

  if (!authReady) {
    return (
      <div className="auth-screen">
        <div className="empty-state">
          <div className="spinner" />
          <p>{t.loadingSession}</p>
        </div>
      </div>
    )
  }

  if (publicRoute === 'home') {
    return (
      <LandingPage
        language={language}
        onChangeLanguage={setLanguage}
        isAuthenticated={Boolean(session)}
        isSupabaseConfigured={isSupabaseConfigured}
        onGoLogin={() => navigatePublic('login')}
        onGoSignup={() => navigatePublic('signup')}
        onOpenDashboard={() => navigateTab('overview')}
        t={t}
      />
    )
  }

  if (publicRoute === 'login' || publicRoute === 'signup' || (isSupabaseConfigured && !session)) {
    return (
      <AuthPage
        initialMode={publicRoute === 'signup' ? 'signup' : 'login'}
        language={language}
        isSupabaseConfigured={isSupabaseConfigured}
        onChangeLanguage={setLanguage}
        onBackHome={() => navigatePublic('home')}
        onOpenDemo={() => navigateTab('overview')}
        onSignIn={signIn}
        onSignUp={signUp}
        onResetPassword={requestPasswordReset}
        onResendVerification={resendVerificationEmail}
        t={t}
      />
    )
  }

  const email = session?.user.email ?? null
  const avatarInitial = (displayName || email || 'B').slice(0, 1).toUpperCase()

  async function handleCreateDevice(name: string) {
    const result = await createDevice(name)
    if (result.ok) {
      setNotice(isCloudMode ? t.deviceCreatedCloud : t.deviceCreatedDemo)
    }
    return result
  }

  async function handleRenameDevice(deviceId: string, newName: string) {
    const result = await renameDevice(deviceId, newName)
    if (result.ok) {
      setNotice(t.deviceRenamed)
    }
    return result
  }

  async function handleDeleteDevice(deviceId: string) {
    const result = await deleteDevice(deviceId)
    if (result.ok) {
      setNotice(t.deviceDeleted)
      if (selectedDeviceId === deviceId) {
        navigateTab('devices')
      }
    }
    return result
  }

  async function handleSignOut() {
    await signOut()
    setNotice(t.signOutNotice)
    navigatePublic('home')
  }

  async function handleSignOutAll() {
    const result = await signOutAllDevices()
    if (!result.error) {
      setNotice(t.signOutAllNotice)
      navigatePublic('home')
    }
    return result
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={navigateTab}
        onGoHome={() => navigatePublic('home')}
        mobileOpen={mobileNav}
        onCloseMobile={() => setMobileNav(false)}
        displayName={displayName}
        email={email}
        isAuthenticated={Boolean(session)}
        isAdmin={isAdmin}
        onSignOut={handleSignOut}
        t={t}
      />

      <main className="main-area">
        <Topbar
          activeTab={activeTab}
          language={language}
          onChangeLanguage={setLanguage}
          onOpenMobileMenu={() => setMobileNav(true)}
          onOpenProfile={() => navigateTab('profile')}
          avatarInitial={avatarInitial}
          t={t}
        />

        <div className="content">
          {!isSupabaseConfigured && (
            <div className="demo-banner">
              <Sparkles size={17} />
              <div>
                <strong>{t.demoBannerTitle}</strong>
                <span>{t.demoBannerHint}</span>
              </div>
            </div>
          )}

          {notice && (
            <div className="success-banner" role="status">
              <CheckCircle2 size={17} />
              <span>{notice}</span>
              <button
                type="button"
                onClick={() => setNotice('')}
                aria-label={t.dismiss}
              >
                <X size={15} />
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <OverviewPage
              displayName={displayName}
              devices={devices}
              sessions={sessions}
              onlineCount={onlineCount}
              usageSummary={usageSummary}
              loading={loadingDevices}
              loadFailed={loadFailed}
              language={language}
              t={t}
              onAddDevice={() => setShowAddModal(true)}
              onNavigate={navigateTab}
              onDetails={(device) => navigateDevice(device.id)}
              onRename={setRenameTarget}
              onDelete={setDeleteTarget}
            />
          )}

          {activeTab === 'devices' && selectedDeviceId && (
            <DeviceDetailsPage
              device={selectedDevice}
              sessions={sessions}
              deviceEvents={deviceEvents}
              provisioningJobs={provisioningJobs}
              realtimeLive={realtimeLive}
              accessToken={session?.access_token ?? null}
              language={language}
              t={t}
              onBack={() => navigateTab('devices')}
              onRename={setRenameTarget}
              onDelete={setDeleteTarget}
              onNotify={setNotice}
            />
          )}

          {activeTab === 'devices' && !selectedDeviceId && (
            <DevicesPage
              devices={devices}
              deviceEvents={deviceEvents}
              loading={loadingDevices}
              loadFailed={loadFailed}
              language={language}
              t={t}
              onAddDevice={() => setShowAddModal(true)}
              onDetails={(device) => navigateDevice(device.id)}
              onRename={setRenameTarget}
              onDelete={setDeleteTarget}
            />
          )}

          {activeTab === 'usage' && (
            <UsagePage
              devices={devices}
              sessions={sessions}
              resourceSamples={resourceSamples}
              usageSummary={usageSummary}
              language={language}
              t={t}
            />
          )}

          {activeTab === 'plans' && <PlansPage t={t} />}

          {activeTab === 'profile' && (
            <ProfilePage
              displayName={displayName}
              email={email}
              userId={session?.user.id ?? null}
              accountCreatedAt={profile?.created_at ?? session?.user.created_at ?? null}
              profileUpdatedAt={profile?.updated_at ?? null}
              lastSignInAt={session?.user.last_sign_in_at ?? null}
              isEmailVerified={isEmailVerified}
              isAdmin={isAdmin}
              isCloudMode={isCloudMode}
              devicesCount={devices.length}
              sessionsCount={sessions.length}
              language={language}
              onSaveProfile={updateProfile}
              onResendVerification={resendVerificationEmail}
              onNavigate={navigateTab}
              t={t}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
              displayName={displayName}
              userId={session?.user.id ?? null}
              accountCreatedAt={profile?.created_at ?? session?.user.created_at ?? null}
              lastSignInAt={session?.user.last_sign_in_at ?? null}
              sessionExpiresAt={session?.expires_at ?? null}
              authProvider={
                typeof session?.user.app_metadata?.provider === 'string'
                  ? session.user.app_metadata.provider
                  : null
              }
              isCloudMode={isCloudMode}
              isRecoveryMode={isRecoveryMode}
              language={language}
              onChangeLanguage={setLanguage}
              onSaveLanguage={updateProfile}
              onRefreshSession={refreshSession}
              onUpdatePassword={updatePassword}
              onSignOut={handleSignOut}
              onSignOutAll={handleSignOutAll}
              t={t}
            />
          )}

          {activeTab === 'admin' && (
            <AdminPage
              isAdmin={isAdmin}
              isCloudMode={isCloudMode}
              language={language}
              t={t}
            />
          )}

          {activeTab === 'support' && <SupportPage t={t} />}

          <footer>
            <span>© {new Date().getFullYear()} Brazilian Cloud</span>
            <span>{t.footerNote}</span>
          </footer>
        </div>
      </main>

      <MobileBottomNav activeTab={activeTab} onSelectTab={navigateTab} t={t} />

      {showAddModal && (
        <AddDeviceModal
          t={t}
          onClose={() => setShowAddModal(false)}
          onSubmit={handleCreateDevice}
        />
      )}

      {renameTarget && (
        <RenameDeviceModal
          device={renameTarget}
          t={t}
          onClose={() => setRenameTarget(null)}
          onSubmit={handleRenameDevice}
        />
      )}

      {deleteTarget && (
        <DeleteDeviceModal
          device={deleteTarget}
          t={t}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleDeleteDevice}
        />
      )}
    </div>
  )
}

export default App
