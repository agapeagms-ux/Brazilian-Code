import { useEffect, useState } from 'react'
import { CheckCircle2, Sparkles, X } from 'lucide-react'
import { AddDeviceModal } from './components/AddDeviceModal'
import { DeleteDeviceModal } from './components/DeleteDeviceModal'
import { DeviceDetailsModal } from './components/DeviceDetailsModal'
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
import { AuthPage } from './pages/AuthPage'
import { DevicesPage } from './pages/DevicesPage'
import { OverviewPage } from './pages/OverviewPage'
import { PlansPage } from './pages/PlansPage'
import { SettingsPage } from './pages/SettingsPage'
import { SupportPage } from './pages/SupportPage'
import { UsagePage } from './pages/UsagePage'
import type { CloudDevice, NavTab } from './types/database'

function App() {
  const { language, setLanguage } = useLanguage()
  const t = translations[language]
  const { activeTab, navigate } = useHashRoute()

  const {
    session,
    authReady,
    profile,
    displayName,
    signIn,
    signUp,
    signOut,
    updateProfile,
    updatePassword,
    requestPasswordReset,
  } = useAuth(setLanguage)

  const {
    devices,
    sessions,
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
  const [detailsDevice, setDetailsDevice] = useState<CloudDevice | null>(null)
  const [renameTarget, setRenameTarget] = useState<CloudDevice | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CloudDevice | null>(null)

  useEffect(() => {
    const tabTitles: Record<NavTab, string> = {
      overview: t.overview,
      devices: t.devices,
      usage: t.usage,
      plans: t.plans,
      settings: t.settings,
      support: t.support,
    }
    document.title = `${tabTitles[activeTab]} · Brazilian Cloud`
  }, [activeTab, t])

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

  if (isSupabaseConfigured && !session) {
    return (
      <AuthPage
        language={language}
        onChangeLanguage={setLanguage}
        onSignIn={signIn}
        onSignUp={signUp}
        onResetPassword={requestPasswordReset}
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
    }
    return result
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={navigate}
        mobileOpen={mobileNav}
        onCloseMobile={() => setMobileNav(false)}
        displayName={displayName}
        email={email}
        isAuthenticated={Boolean(session)}
        onSignOut={signOut}
        t={t}
      />

      <main className="main-area">
        <Topbar
          activeTab={activeTab}
          language={language}
          onChangeLanguage={setLanguage}
          onOpenMobileMenu={() => setMobileNav(true)}
          onOpenProfile={() => navigate('settings')}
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
              onNavigate={navigate}
              onDetails={setDetailsDevice}
              onRename={setRenameTarget}
              onDelete={setDeleteTarget}
            />
          )}

          {activeTab === 'devices' && (
            <DevicesPage
              devices={devices}
              loading={loadingDevices}
              loadFailed={loadFailed}
              language={language}
              t={t}
              onAddDevice={() => setShowAddModal(true)}
              onDetails={setDetailsDevice}
              onRename={setRenameTarget}
              onDelete={setDeleteTarget}
            />
          )}

          {activeTab === 'usage' && (
            <UsagePage
              devices={devices}
              sessions={sessions}
              usageSummary={usageSummary}
              language={language}
              t={t}
            />
          )}

          {activeTab === 'plans' && <PlansPage t={t} />}

          {activeTab === 'settings' && (
            <SettingsPage
              displayName={displayName}
              email={email}
              userId={session?.user.id ?? null}
              accountCreatedAt={profile?.created_at ?? session?.user.created_at ?? null}
              isCloudMode={isCloudMode}
              language={language}
              onChangeLanguage={setLanguage}
              onSaveProfile={updateProfile}
              onUpdatePassword={updatePassword}
              onSignOut={signOut}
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

      <MobileBottomNav activeTab={activeTab} onSelectTab={navigate} t={t} />

      {showAddModal && (
        <AddDeviceModal
          t={t}
          onClose={() => setShowAddModal(false)}
          onSubmit={handleCreateDevice}
        />
      )}

      {detailsDevice && (
        <DeviceDetailsModal
          device={detailsDevice}
          language={language}
          t={t}
          onClose={() => setDetailsDevice(null)}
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
