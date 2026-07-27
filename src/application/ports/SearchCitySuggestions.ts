import type { City } from '../../domain/entities/City'

/**
 * Primary (driving) port for city-name autocomplete. Separate from
 * SearchCityWeather because it returns candidates, not a forecast.
 */
export interface SearchCitySuggestions {
  execute(query: string): Promise<City[]>
}
