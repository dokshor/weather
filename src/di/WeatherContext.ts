import { createContext } from 'react'
import { SearchCitySuggestionsUseCase } from '../application/useCases/SearchCitySuggestionsUseCase'
import { SearchCityWeatherUseCase } from '../application/useCases/SearchCityWeatherUseCase'
import type { SearchCitySuggestions } from '../application/ports/SearchCitySuggestions'
import type { SearchCityWeather } from '../application/ports/SearchCityWeather'
import { FetchHttpClient } from '../infrastructure/http/FetchHttpClient'
import { LocalStorageApiKeyStore } from '../infrastructure/storage/LocalStorageApiKeyStore'
import type { ApiKeyStore } from '../infrastructure/storage/ApiKeyStore'
import { OpenWeatherMapWeatherRepository } from '../infrastructure/weather/OpenWeatherMapWeatherRepository'
import {
  DEFAULT_FORECAST_DAYS,
  DEFAULT_OPEN_WEATHER_MAP_BASE_URL,
} from '../infrastructure/weather/OpenWeatherMapConfig'

/**
 * Everything the UI is allowed to depend on. Adding a new use case means
 * adding one field here and wiring it in `createDefaultDependencies` below.
 */
export interface WeatherDependencies {
  searchCityWeather: SearchCityWeather
  searchCitySuggestions: SearchCitySuggestions
  apiKeyStore: ApiKeyStore
}

export const WeatherContainerContext = createContext<WeatherDependencies | null>(null)

export function createDefaultDependencies(): WeatherDependencies {
  const apiKeyStore = new LocalStorageApiKeyStore()
  const httpClient = new FetchHttpClient()
  const weatherRepository = new OpenWeatherMapWeatherRepository(
    { baseUrl: DEFAULT_OPEN_WEATHER_MAP_BASE_URL, forecastDays: DEFAULT_FORECAST_DAYS },
    httpClient,
    () => apiKeyStore.get() ?? '',
  )

  return {
    searchCityWeather: new SearchCityWeatherUseCase(weatherRepository),
    searchCitySuggestions: new SearchCitySuggestionsUseCase(weatherRepository),
    apiKeyStore,
  }
}
