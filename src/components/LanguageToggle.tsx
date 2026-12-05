import { Globe2 } from 'lucide-react'
import type { Language } from '../types/database'

interface LanguageToggleProps {
  language: Language
  onChange: (value: Language) => void
  ariaLabel?: string
}

export function LanguageToggle({ language, onChange, ariaLabel }: LanguageToggleProps) {
  return (
    <div className="language-toggle" role="group" aria-label={ariaLabel ?? 'Language'}>
      <Globe2 size={15} aria-hidden="true" />
      <button
        type="button"
        className={language === 'pt' ? 'selected' : ''}
        onClick={() => onChange('pt')}
        aria-pressed={language === 'pt'}
      >
        PT
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        className={language === 'en' ? 'selected' : ''}
        onClick={() => onChange('en')}
        aria-pressed={language === 'en'}
      >
        EN
      </button>
    </div>
  )
}
