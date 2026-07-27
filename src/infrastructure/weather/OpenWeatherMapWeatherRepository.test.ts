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

  describe('searchCities', () => {
    it('maps every geocoding candidate to a City, including disambiguating state', async () => {
      server.use(
        http.get('https://api.openweathermap.org/geo/1.0/direct', () =>
          HttpResponse.json([
            { name: 'Springfield', country: 'US', state: 'IL', lat: 39.78, lon: -89.65 },
            { name: 'Springfield', country: 'US', state: 'MO', lat: 37.21, lon: -93.29 },
          ]),
        ),
      )
      const repository = buildRepository()

      const cities = await repository.searchCities('Spr')

      expect(cities).toHaveLength(2)
      expect(cities[0]).toMatchObject({ name: 'Springfield', state: 'IL' })
      expect(cities[1]).toMatchObject({ name: 'Springfield', state: 'MO' })
    })

    it('requests up to 5 results, more than the single-result geocode used for a direct search', async () => {
      let requestedLimit: string | null = null
      server.use(
        http.get('https://api.openweathermap.org/geo/1.0/direct', ({ request }) => {
          requestedLimit = new URL(request.url).searchParams.get('limit')
          return HttpResponse.json([])
        }),
      )
      const repository = buildRepository()

      await repository.searchCities('Spr')

      expect(requestedLimit).toBe('5')
    })

    it('returns an empty array when nothing matches', async () => {
      server.use(http.get('https://api.openweathermap.org/geo/1.0/direct', () => HttpResponse.json([])))
      const repository = buildRepository()

      await expect(repository.searchCities('zzz')).resolves.toEqual([])
    })

    it('throws MissingApiKeyError without making a request when no key is available', async () => {
      const repository = buildRepository(() => '')

      await expect(repository.searchCities('Spr')).rejects.toBeInstanceOf(MissingApiKeyError)
    })
  })
})
