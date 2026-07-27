import { renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import {
  createDependenciesWrapper,
  createMockApiKeyStore,
  createMockSearchCitySuggestions,
  createMockSearchCityWeather,
} from '../test/test-utils'
import { WeatherContainerProvider } from './WeatherContainer'
import { useWeatherContainer } from './useWeatherContainer'

describe('useWeatherContainer', () => {
  it('throws when used outside of a WeatherContainerProvider', () => {
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    expect(() => renderHook(() => useWeatherContainer())).toThrow(
      'useWeatherContainer must be used within a WeatherContainerProvider',
    )

    consoleErrorSpy.mockRestore()
  })

  it('returns the dependencies injected via the provider', () => {
    const searchCityWeather = createMockSearchCityWeather()
    const apiKeyStore = createMockApiKeyStore()
    const wrapper = createDependenciesWrapper({
      searchCityWeather,
      searchCitySuggestions: createMockSearchCitySuggestions(),
      apiKeyStore,
    })

    const { result } = renderHook(() => useWeatherContainer(), { wrapper })

    expect(result.current.searchCityWeather).toBe(searchCityWeather)
  })

  it('re-exports WeatherContainerProvider for direct use', () => {
    expect(WeatherContainerProvider).toBeTypeOf('function')
  })
})
