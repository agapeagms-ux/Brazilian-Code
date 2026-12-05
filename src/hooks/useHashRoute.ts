import { useCallback, useEffect, useState } from 'react'
import type { NavTab } from '../types/database'

const VALID_TABS: readonly NavTab[] = [
  'overview',
  'devices',
  'usage',
  'plans',
  'settings',
  'support',
]

function parseTabFromHash(): NavTab {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase()
  if ((VALID_TABS as readonly string[]).includes(raw)) {
    return raw as NavTab
  }
  return 'overview'
}

export function useHashRoute() {
  const [activeTab, setActiveTabState] = useState<NavTab>(parseTabFromHash)

  useEffect(() => {
    function handleHashChange() {
      setActiveTabState(parseTabFromHash())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigate = useCallback((tab: NavTab) => {
    setActiveTabState(tab)
    const nextHash = `#${tab}`
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return { activeTab, navigate }
}
