export interface OpenWeatherMapConfig {
  baseUrl: string
  forecastDays: number
}

/** Read lazily on every request so a key entered after startup is picked up immediately. */
export type ApiKeyProvider = () => string

export const DEFAULT_OPEN_WEATHER_MAP_BASE_URL = 'https://api.openweathermap.org'
export const DEFAULT_FORECAST_DAYS = 5
