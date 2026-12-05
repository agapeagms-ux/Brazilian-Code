import { useCallback, useEffect, useState } from 'react'
import type { Language } from '../types/database'

const STORAGE_KEY = 'brazilian-cloud:lang'

function getInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'pt' || saved === 'en') return saved
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return 'pt'
}

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage)

  useEffect(() => {
    document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en'
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      // Ignore storage errors
    }
  }, [language])

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next)
  }, [])

  return { language, setLanguage }
}
