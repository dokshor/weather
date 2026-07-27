import { useCallback, useState } from 'react'
import type { Language } from '../i18n/Language'
import { getStoredLanguage, setStoredLanguage } from '../i18n/languageStorage'

export interface UseLanguageResult {
  language: Language
  setLanguage: (language: Language) => void
}

/**
 * Standalone primary port for the UI language preference. Unlike
 * useWeatherSearch/useApiKey it doesn't go through the DI container: the
 * language choice has no relationship to the weather domain, it's a pure
 * browser preference, so there's nothing here worth making swappable.
 */
export function useLanguage(): UseLanguageResult {
  const [language, setLanguageState] = useState<Language>(() => getStoredLanguage())

  const setLanguage = useCallback((nextLanguage: Language) => {
    setStoredLanguage(nextLanguage)
    setLanguageState(nextLanguage)
  }, [])

  return { language, setLanguage }
}
