import type { Language } from './Language'
import { DEFAULT_LANGUAGE, isSupportedLanguage } from './Language'

const STORAGE_KEY = 'weatherApp:language'

export function getStoredLanguage(): Language {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return isSupportedLanguage(stored) ? stored : DEFAULT_LANGUAGE
  } catch {
    return DEFAULT_LANGUAGE
  }
}

export function setStoredLanguage(language: Language): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, language)
  } catch {
    // Storage unavailable (e.g. private browsing) — the choice just won't persist.
  }
}
