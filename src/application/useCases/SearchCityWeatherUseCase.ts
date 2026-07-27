import { InvalidSearchQueryError } from '../../domain/errors/WeatherErrors'
import type { WeatherForecast } from '../../domain/entities/WeatherForecast'
import type { WeatherRepository } from '../../domain/ports/WeatherRepository'
import type { SearchCityWeather } from '../ports/SearchCityWeather'

export class SearchCityWeatherUseCase implements SearchCityWeather {
  private readonly weatherRepository: WeatherRepository

  constructor(weatherRepository: WeatherRepository) {
    this.weatherRepository = weatherRepository
  }

  async execute(query: string): Promise<WeatherForecast> {
    const trimmedQuery = query.trim()
    if (!trimmedQuery) {
      throw new InvalidSearchQueryError()
    }
    return this.weatherRepository.findForecastByCity(trimmedQuery)
  }
}
