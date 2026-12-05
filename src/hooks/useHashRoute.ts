import { useCallback, useEffect, useState } from 'react'
import type { NavTab, PublicRoute } from '../types/database'

const VALID_TABS: readonly NavTab[] = [
  'overview',
  'devices',
  'usage',
  'plans',
  'profile',
  'settings',
  'support',
  'admin',
]

export interface RouteState {
  publicRoute: PublicRoute | null
  activeTab: NavTab
  selectedDeviceId: string | null
}

function parseHash(): RouteState {
  const raw = window.location.hash.replace(/^#\/?/, '').trim()
  const lower = raw.toLowerCase()

  if (lower === '' || lower === 'home') {
    return { publicRoute: 'home', activeTab: 'overview', selectedDeviceId: null }
  }
  if (lower === 'login') {
    return { publicRoute: 'login', activeTab: 'overview', selectedDeviceId: null }
  }
  if (lower === 'signup') {
    return { publicRoute: 'signup', activeTab: 'overview', selectedDeviceId: null }
  }
  if (lower.startsWith('device/')) {
    const id = decodeURIComponent(raw.slice('device/'.length)).trim()
    if (id) {
      return { publicRoute: null, activeTab: 'devices', selectedDeviceId: id }
    }
  }
  if ((VALID_TABS as readonly string[]).includes(lower)) {
    return { publicRoute: null, activeTab: lower as NavTab, selectedDeviceId: null }
  }
  return { publicRoute: null, activeTab: 'overview', selectedDeviceId: null }
}

export function useHashRoute() {
  const [route, setRoute] = useState<RouteState>(parseHash)

  useEffect(() => {
    function handleHashChange() {
      setRoute(parseHash())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const navigateTab = useCallback((tab: NavTab) => {
    setRoute({ publicRoute: null, activeTab: tab, selectedDeviceId: null })
    const nextHash = `#${tab}`
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigatePublic = useCallback((target: PublicRoute) => {
    setRoute((prev) => ({
      publicRoute: target,
      activeTab: prev.activeTab,
      selectedDeviceId: null,
    }))
    const nextHash = `#${target}`
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigateDevice = useCallback((deviceId: string) => {
    setRoute({ publicRoute: null, activeTab: 'devices', selectedDeviceId: deviceId })
    const nextHash = `#device/${encodeURIComponent(deviceId)}`
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  return {
    publicRoute: route.publicRoute,
    activeTab: route.activeTab,
    selectedDeviceId: route.selectedDeviceId,
    navigateTab,
    navigatePublic,
    navigateDevice,
  }
}
