import { describe, expect, it, vi } from 'vitest'
import { City } from '../../domain/entities/City'
import type { WeatherRepository } from '../../domain/ports/WeatherRepository'
import { MINIMUM_QUERY_LENGTH, SearchCitySuggestionsUseCase } from './SearchCitySuggestionsUseCase'

function buildRepository(searchCities = vi.fn()): WeatherRepository {
  return { findForecastByCity: vi.fn(), searchCities }
}

describe('SearchCitySuggestionsUseCase', () => {
  it(`returns an empty list without calling the repository when the query is shorter than ${MINIMUM_QUERY_LENGTH} characters`, async () => {
    const searchCities = vi.fn()
    const useCase = new SearchCitySuggestionsUseCase(buildRepository(searchCities))

    const result = await useCase.execute('sp')

    expect(result).toEqual([])
    expect(searchCities).not.toHaveBeenCalled()
  })

  it('trims the query before checking its length and before delegating', async () => {
    const cities = [new City('Springfield', 'US', { latitude: 39.78, longitude: -89.65 }, 'IL')]
    const searchCities = vi.fn().mockResolvedValue(cities)
    const useCase = new SearchCitySuggestionsUseCase(buildRepository(searchCities))

    const result = await useCase.execute('  spr  ')

    expect(searchCities).toHaveBeenCalledWith('spr')
    expect(result).toBe(cities)
  })

  it(`delegates to the repository once the query reaches ${MINIMUM_QUERY_LENGTH} characters`, async () => {
    const cities = [new City('Springfield', 'US', { latitude: 39.78, longitude: -89.65 }, 'IL')]
    const searchCities = vi.fn().mockResolvedValue(cities)
    const useCase = new SearchCitySuggestionsUseCase(buildRepository(searchCities))

    const result = await useCase.execute('spr')

    expect(searchCities).toHaveBeenCalledWith('spr')
    expect(result).toBe(cities)
  })

  it('propagates errors raised by the repository', async () => {
    const searchCities = vi.fn().mockRejectedValue(new Error('boom'))
    const useCase = new SearchCitySuggestionsUseCase(buildRepository(searchCities))

    await expect(useCase.execute('springfield')).rejects.toThrow('boom')
  })
})
