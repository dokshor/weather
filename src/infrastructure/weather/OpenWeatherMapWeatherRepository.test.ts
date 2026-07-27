import { HttpResponse, http } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../test/mocks/server'
import { CityNotFoundError, MissingApiKeyError, WeatherServiceError } from '../../domain/errors/WeatherErrors'
import { FetchHttpClient } from '../http/FetchHttpClient'
import { DEFAULT_FORECAST_DAYS, DEFAULT_OPEN_WEATHER_MAP_BASE_URL } from './OpenWeatherMapConfig'
import { OpenWeatherMapWeatherRepository } from './OpenWeatherMapWeatherRepository'

function buildRepository(getApiKey: () => string = () => 'test-key') {
  return new OpenWeatherMapWeatherRepository(
    { baseUrl: DEFAULT_OPEN_WEATHER_MAP_BASE_URL, forecastDays: DEFAULT_FORECAST_DAYS },
    new FetchHttpClient(),
    getApiKey,
  )
}

describe('OpenWeatherMapWeatherRepository', () => {
  it('resolves a full WeatherForecast for a known city (fixtures wired via MSW)', async () => {
    const repository = buildRepository()

    const forecast = await repository.findForecastByCity('Chicago')

    expect(forecast.city.name).toBe('Chicago')
    expect(forecast.current.temperature.roundedFahrenheit()).toBe(80)
    expect(forecast.daily).toHaveLength(DEFAULT_FORECAST_DAYS)
  })

  it('throws MissingApiKeyError without making a request when no key is available', async () => {
    const repository = buildRepository(() => '')

    await expect(repository.findForecastByCity('Chicago')).rejects.toBeInstanceOf(MissingApiKeyError)
  })

  it('throws CityNotFoundError when geocoding returns no results', async () => {
    server.use(http.get('https://api.openweathermap.org/geo/1.0/direct', () => HttpResponse.json([])))
    const repository = buildRepository()

    await expect(repository.findForecastByCity('Atlantis')).rejects.toBeInstanceOf(CityNotFoundError)
  })

  it('propagates a WeatherServiceError when the current-weather call fails', async () => {
    server.use(
      http.get('https://api.openweathermap.org/data/2.5/weather', () =>
        HttpResponse.json({ message: 'server error' }, { status: 500 }),
      ),
    )
    const repository = buildRepository()

    await expect(repository.findForecastByCity('Chicago')).rejects.toBeInstanceOf(WeatherServiceError)
  })

  it('propagates the HTTP status on the error when the API key is rejected', async () => {
    server.use(
      http.get('https://api.openweathermap.org/geo/1.0/direct', () =>
        HttpResponse.json({ message: 'invalid api key' }, { status: 401 }),
      ),
    )
    const repository = buildRepository()

    await expect(repository.findForecastByCity('Chicago')).rejects.toMatchObject({ status: 401 })
  })
})
