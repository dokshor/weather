import { describe, expect, it, vi } from 'vitest'
import { City } from '../../domain/entities/City'
import { CurrentWeather } from '../../domain/entities/CurrentWeather'
import { Temperature } from '../../domain/entities/Temperature'
import { WeatherCondition } from '../../domain/entities/WeatherCondition'
import { WeatherForecast } from '../../domain/entities/WeatherForecast'
import { InvalidSearchQueryError, WeatherServiceError } from '../../domain/errors/WeatherErrors'
import type { WeatherRepository } from '../../domain/ports/WeatherRepository'
import { SearchCityWeatherUseCase } from './SearchCityWeatherUseCase'

function buildForecast(): WeatherForecast {
  const city = new City('Chicago', 'US', { latitude: 41.88, longitude: -87.63 })
  const current = new CurrentWeather(Temperature.fromFahrenheit(80), new WeatherCondition('Clear', 'clear sky', '01d'))
  return new WeatherForecast(city, current, [])
}

function buildRepository(findForecastByCity = vi.fn()): WeatherRepository {
  return { findForecastByCity, searchCities: vi.fn().mockResolvedValue([]) }
}

describe('SearchCityWeatherUseCase', () => {
  it('delegates to the repository with the trimmed query', async () => {
    const forecast = buildForecast()
    const findForecastByCity = vi.fn().mockResolvedValue(forecast)
    const useCase = new SearchCityWeatherUseCase(buildRepository(findForecastByCity))

    const result = await useCase.execute('  Chicago  ')

    expect(findForecastByCity).toHaveBeenCalledWith('Chicago')
    expect(result).toBe(forecast)
  })

  it('rejects an empty query without calling the repository', async () => {
    const findForecastByCity = vi.fn()
    const useCase = new SearchCityWeatherUseCase(buildRepository(findForecastByCity))

    await expect(useCase.execute('   ')).rejects.toBeInstanceOf(InvalidSearchQueryError)
    expect(findForecastByCity).not.toHaveBeenCalled()
  })

  it('propagates errors raised by the repository', async () => {
    const findForecastByCity = vi.fn().mockRejectedValue(new WeatherServiceError('boom'))
    const useCase = new SearchCityWeatherUseCase(buildRepository(findForecastByCity))

    await expect(useCase.execute('Chicago')).rejects.toBeInstanceOf(WeatherServiceError)
  })
})
