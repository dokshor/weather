import { useCallback, useState } from 'react'
import { useWeatherContainer } from '../../di/useWeatherContainer'

export interface UseApiKeyResult {
  apiKey: string | null
  setApiKey: (apiKey: string) => void
  clearApiKey: () => void
}

/**
 * Primary port for the "does the browser already have an OpenWeatherMap key"
 * concern. Backed by the DI container's ApiKeyStore (localStorage in
 * production), so the key never has to be baked into the build.
 */
export function useApiKey(): UseApiKeyResult {
  const { apiKeyStore } = useWeatherContainer()
  const [apiKey, setApiKeyState] = useState<string | null>(() => apiKeyStore.get())

  const setApiKey = useCallback(
    (nextApiKey: string) => {
      const trimmedApiKey = nextApiKey.trim()
      if (!trimmedApiKey) {
        return
      }
      apiKeyStore.set(trimmedApiKey)
      setApiKeyState(trimmedApiKey)
    },
    [apiKeyStore],
  )

  const clearApiKey = useCallback(() => {
    apiKeyStore.clear()
    setApiKeyState(null)
  }, [apiKeyStore])

  return { apiKey, setApiKey, clearApiKey }
}
