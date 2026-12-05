import { Menu } from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'
import type { Language, NavTab } from '../types/database'
import { LanguageToggle } from './LanguageToggle'

interface TopbarProps {
  activeTab: NavTab
  language: Language
  onChangeLanguage: (language: Language) => void
  onOpenMobileMenu: () => void
  onOpenProfile: () => void
  avatarInitial: string
  t: TranslationSet
}

export function Topbar({
  activeTab,
  language,
  onChangeLanguage,
  onOpenMobileMenu,
  onOpenProfile,
  avatarInitial,
  t,
}: TopbarProps) {
  const tabLabels: Record<NavTab, string> = {
    overview: t.overview,
    devices: t.devices,
    usage: t.usage,
    plans: t.plans,
    profile: t.profile,
    settings: t.settings,
    support: t.support,
    admin: t.admin,
  }

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="icon-button mobile-menu"
          onClick={onOpenMobileMenu}
          aria-label={t.openMenu}
        >
          <Menu size={20} />
        </button>
        <div className="breadcrumb-group">
          <span className="breadcrumb">{t.dashboard}</span>
          <span className="breadcrumb-sep">/</span>
          <strong>{tabLabels[activeTab]}</strong>
        </div>
      </div>

      <div className="topbar-actions">
        <LanguageToggle language={language} onChange={onChangeLanguage} ariaLabel={t.language} />
        <button
          type="button"
          className="avatar avatar-small avatar-button"
          onClick={onOpenProfile}
          title={t.profile}
          aria-label={t.profile}
        >
          {avatarInitial}
        </button>
      </div>
    </header>
  )
}
