import {
  Activity,
  CircleHelp,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Smartphone,
  User,
} from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'
import type { NavTab } from '../types/database'
import { Brand } from './Brand'

interface SidebarProps {
  activeTab: NavTab
  onSelectTab: (tab: NavTab) => void
  onGoHome: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  displayName: string
  email: string | null
  isAuthenticated: boolean
  isAdmin: boolean
  onSignOut: () => void
  t: TranslationSet
}

export function Sidebar({
  activeTab,
  onSelectTab,
  onGoHome,
  mobileOpen,
  onCloseMobile,
  displayName,
  email,
  isAuthenticated,
  isAdmin,
  onSignOut,
  t,
}: SidebarProps) {
  const primaryItems: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: t.overview, icon: LayoutDashboard },
    { id: 'devices', label: t.devices, icon: Smartphone },
    { id: 'usage', label: t.usage, icon: Activity },
    { id: 'plans', label: t.plans, icon: CreditCard },
  ]

  const secondaryItems: Array<{ id: NavTab; label: string; icon: typeof Settings }> = [
    ...(isAdmin ? [{ id: 'admin' as NavTab, label: t.admin, icon: ShieldCheck }] : []),
    { id: 'profile', label: t.profile, icon: User },
    { id: 'settings', label: t.settings, icon: Settings },
    { id: 'support', label: t.support, icon: CircleHelp },
  ]

  const avatarInitial = (displayName || email || 'B').slice(0, 1).toUpperCase()

  function handleSelect(tab: NavTab) {
    onSelectTab(tab)
    onCloseMobile()
  }

  return (
    <>
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <button
            type="button"
            className="brand-home-button"
            onClick={() => {
              onGoHome()
              onCloseMobile()
            }}
            title={t.homeLink}
          >
            <Brand tagline={t.brandTagline} />
          </button>
        </div>

        <div className="workspace-label">{t.workspaceLabel}</div>

        <nav aria-label={t.workspaceLabel}>
          {primaryItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {isActive && <span className="nav-dot" aria-hidden="true" />}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          {secondaryItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleSelect(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {isActive && <span className="nav-dot" aria-hidden="true" />}
              </button>
            )
          })}

          <div className="sidebar-user">
            <button
              type="button"
              className="user-card-trigger"
              onClick={() => handleSelect('profile')}
              title={t.profile}
            >
              <div className="avatar">{avatarInitial}</div>
              <div className="user-meta">
                <strong>{displayName || t.guestUser}</strong>
                <small>{email ?? t.demoAccount}</small>
              </div>
            </button>
            {isAuthenticated && (
              <button
                type="button"
                className="icon-button"
                title={t.logout}
                aria-label={t.logout}
                onClick={onSignOut}
              >
                <LogOut size={17} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="mobile-scrim"
          aria-label={t.closeMenu}
          onClick={onCloseMobile}
        />
      )}
    </>
  )
}
