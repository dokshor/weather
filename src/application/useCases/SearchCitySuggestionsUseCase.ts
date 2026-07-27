import type { City } from '../../domain/entities/City'
import type { WeatherRepository } from '../../domain/ports/WeatherRepository'
import type { SearchCitySuggestions } from '../ports/SearchCitySuggestions'

/** Below this length a query is too ambiguous to be worth an API call. */
export const MINIMUM_QUERY_LENGTH = 3

export class SearchCitySuggestionsUseCase implements SearchCitySuggestions {
  private readonly weatherRepository: WeatherRepository

  constructor(weatherRepository: WeatherRepository) {
    this.weatherRepository = weatherRepository
  }

  async execute(query: string): Promise<City[]> {
    const trimmedQuery = query.trim()
    if (trimmedQuery.length < MINIMUM_QUERY_LENGTH) {
      return []
    }
    return this.weatherRepository.searchCities(trimmedQuery)
  }
}
