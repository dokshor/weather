import type { WeatherForecast } from '../../domain/entities/WeatherForecast'

/**
 * Primary (driving) port. The UI depends on this abstraction to trigger the
 * "search weather by city" use case, never on the concrete implementation.
 */
export interface SearchCityWeather {
  execute(query: string): Promise<WeatherForecast>
}
