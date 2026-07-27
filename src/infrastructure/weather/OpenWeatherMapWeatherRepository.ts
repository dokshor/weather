import { CityNotFoundError, MissingApiKeyError } from '../../domain/errors/WeatherErrors'
import { WeatherForecast } from '../../domain/entities/WeatherForecast'
import type { City } from '../../domain/entities/City'
import type { WeatherRepository } from '../../domain/ports/WeatherRepository'
import type { HttpClient } from '../http/HttpClient'
import type { ApiKeyProvider, OpenWeatherMapConfig } from './OpenWeatherMapConfig'
import type {
  CurrentWeatherResponseDto,
  ForecastResponseDto,
  GeocodingResultDto,
} from './openWeatherMapDtos'
import {
  buildDailyForecasts,
  mapCityFromGeocoding,
  mapCurrentWeather,
} from './openWeatherMapMappers'

const AUTOCOMPLETE_RESULT_LIMIT = 5

export class OpenWeatherMapWeatherRepository implements WeatherRepository {
  private readonly config: OpenWeatherMapConfig
  private readonly httpClient: HttpClient
  private readonly getApiKey: ApiKeyProvider

  constructor(config: OpenWeatherMapConfig, httpClient: HttpClient, getApiKey: ApiKeyProvider) {
    this.config = config
    this.httpClient = httpClient
    this.getApiKey = getApiKey
  }

  async findForecastByCity(query: string): Promise<WeatherForecast> {
    const apiKey = this.requireApiKey()
    const geocodingResults = await this.geocode(query, 1, apiKey)
    const location = geocodingResults[0]
    if (!location) {
      throw new CityNotFoundError(query)
    }

    const [currentWeatherDto, forecastDto] = await Promise.all([
      this.httpClient.getJson<CurrentWeatherResponseDto>(this.buildCurrentWeatherUrl(location, apiKey)),
      this.httpClient.getJson<ForecastResponseDto>(this.buildForecastUrl(location, apiKey)),
    ])

    return new WeatherForecast(
      mapCityFromGeocoding(location),
      mapCurrentWeather(currentWeatherDto),
      buildDailyForecasts(forecastDto.list, this.config.forecastDays),
    )
  }

  async searchCities(query: string): Promise<City[]> {
    const apiKey = this.requireApiKey()
    const results = await this.geocode(query, AUTOCOMPLETE_RESULT_LIMIT, apiKey)
    return results.map(mapCityFromGeocoding)
  }

  private requireApiKey(): string {
    const apiKey = this.getApiKey()
    if (!apiKey) {
      throw new MissingApiKeyError()
    }
    return apiKey
  }

  private geocode(query: string, limit: number, apiKey: string): Promise<GeocodingResultDto[]> {
    return this.httpClient.getJson<GeocodingResultDto[]>(this.buildGeocodingUrl(query, limit, apiKey))
  }

  private buildGeocodingUrl(query: string, limit: number, apiKey: string): string {
    const params = new URLSearchParams({ q: query, limit: String(limit), appid: apiKey })
    return `${this.config.baseUrl}/geo/1.0/direct?${params.toString()}`
  }

  private buildCurrentWeatherUrl(location: GeocodingResultDto, apiKey: string): string {
    return `${this.config.baseUrl}/data/2.5/weather?${this.buildCoordinateParams(location, apiKey).toString()}`
  }

  private buildForecastUrl(location: GeocodingResultDto, apiKey: string): string {
    return `${this.config.baseUrl}/data/2.5/forecast?${this.buildCoordinateParams(location, apiKey).toString()}`
  }

  private buildCoordinateParams(location: GeocodingResultDto, apiKey: string): URLSearchParams {
    return new URLSearchParams({
      lat: String(location.lat),
      lon: String(location.lon),
      units: 'imperial',
      appid: apiKey,
    })
  }
}
