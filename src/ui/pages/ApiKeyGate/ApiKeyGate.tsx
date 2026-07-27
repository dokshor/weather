import { ApiKeySetupForm } from '../../components/ApiKeySetupForm/ApiKeySetupForm'
import { useApiKey } from '../../hooks/useApiKey'
import type { Language } from '../../i18n/Language'
import { WeatherPage } from '../WeatherPage/WeatherPage'

export interface ApiKeyGateProps {
  onLanguageChange: (language: Language) => void
}

/**
 * Composition point for the API-key primary port. Renders the setup form
 * until a key is present in the DI container's ApiKeyStore, then hands off
 * to WeatherPage — mirroring how WeatherPage is the sole caller of
 * useWeatherSearch.
 */
export function ApiKeyGate({ onLanguageChange }: ApiKeyGateProps) {
  const { apiKey, setApiKey, clearApiKey } = useApiKey()

  if (!apiKey) {
    return <ApiKeySetupForm onLanguageChange={onLanguageChange} onSubmit={setApiKey} />
  }

  return <WeatherPage onLanguageChange={onLanguageChange} onChangeApiKey={clearApiKey} />
}
