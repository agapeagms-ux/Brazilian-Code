import { Activity, LayoutDashboard, Settings, Smartphone } from 'lucide-react'
import type { TranslationSet } from '../i18n/translations'
import type { NavTab } from '../types/database'

interface MobileBottomNavProps {
  activeTab: NavTab
  onSelectTab: (tab: NavTab) => void
  t: TranslationSet
}

export function MobileBottomNav({ activeTab, onSelectTab, t }: MobileBottomNavProps) {
  const items: Array<{ id: NavTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: t.overview, icon: LayoutDashboard },
    { id: 'devices', label: t.devices, icon: Smartphone },
    { id: 'usage', label: t.usage, icon: Activity },
    { id: 'settings', label: t.settingsShort, icon: Settings },
  ]

  return (
    <nav className="mobile-bottom-nav" aria-label={t.workspaceLabel}>
      {items.map((item) => {
        const Icon = item.icon
        const active = activeTab === item.id
        return (
          <button
            key={item.id}
            type="button"
            className={`mobile-bottom-item ${active ? 'active' : ''}`}
            aria-current={active ? 'page' : undefined}
            onClick={() => onSelectTab(item.id)}
          >
            <Icon size={19} />
            <span>{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
