import type { ApiKeyStore } from './ApiKeyStore'

const STORAGE_KEY = 'weatherApp:openWeatherMapApiKey'

/**
 * Keeps the OpenWeatherMap key entirely client-side in the user's own
 * browser storage. It is never read from an env var and never bundled into
 * the build, so nothing secret ends up in the shipped JS.
 */
export class LocalStorageApiKeyStore implements ApiKeyStore {
  get(): string | null {
    try {
      return window.localStorage.getItem(STORAGE_KEY)
    } catch {
      return null
    }
  }

  set(apiKey: string): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, apiKey)
    } catch {
      // Storage unavailable (e.g. private browsing) — the key simply won't persist.
    }
  }

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Nothing to do if storage is unavailable.
    }
  }
}
