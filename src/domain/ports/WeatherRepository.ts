import type { WeatherForecast } from '../entities/WeatherForecast'

/**
 * Secondary (driven) port. The domain/application layers depend on this
 * abstraction only; infrastructure adapters (e.g. OpenWeatherMap) implement it.
 */
export interface WeatherRepository {
  findForecastByCity(query: string): Promise<WeatherForecast>
}
