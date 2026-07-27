import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { City } from '../../domain/entities/City'
import { CurrentWeather } from '../../domain/entities/CurrentWeather'
import { Temperature } from '../../domain/entities/Temperature'
import { WeatherCondition } from '../../domain/entities/WeatherCondition'
import { WeatherForecast } from '../../domain/entities/WeatherForecast'
import { CityNotFoundError, MissingApiKeyError, WeatherServiceError } from '../../domain/errors/WeatherErrors'
import {
  createDependenciesWrapper,
  createMockApiKeyStore,
  createMockSearchCitySuggestions,
  createMockSearchCityWeather,
} from '../../test/test-utils'
import { useWeatherSearch } from './useWeatherSearch'

function buildForecast(cityName = 'Chicago'): WeatherForecast {
  const city = new City(cityName, 'US', { latitude: 0, longitude: 0 })
  const current = new CurrentWeather(Temperature.fromFahrenheit(80), new WeatherCondition('Clear', 'clear sky', '01d'))
  return new WeatherForecast(city, current, [])
}

function buildWrapper(searchCityWeather = createMockSearchCityWeather()) {
  return createDependenciesWrapper({
    searchCityWeather,
    searchCitySuggestions: createMockSearchCitySuggestions(),
    apiKeyStore: createMockApiKeyStore('test-key'),
  })
}

describe('useWeatherSearch', () => {
  it('starts idle', () => {
    const wrapper = buildWrapper()

    const { result } = renderHook(() => useWeatherSearch(), { wrapper })

    expect(result.current.state).toEqual({ status: 'idle' })
  })

  it('transitions idle -> loading -> success', async () => {
    const forecast = buildForecast()
    const searchCityWeather = createMockSearchCityWeather()
    vi.mocked(searchCityWeather.execute).mockResolvedValue(forecast)

    const { result } = renderHook(() => useWeatherSearch(), { wrapper: buildWrapper(searchCityWeather) })

    act(() => result.current.search('Chicago'))
    expect(result.current.state).toEqual({ status: 'loading', query: 'Chicago' })

    await waitFor(() => expect(result.current.state.status).toBe('success'))
    expect(result.current.state).toEqual({ status: 'success', forecast })
  })

  it('produces a friendly message for CityNotFoundError', async () => {
    const searchCityWeather = createMockSearchCityWeather()
    vi.mocked(searchCityWeather.execute).mockRejectedValue(new CityNotFoundError('Atlantis'))

    const { result } = renderHook(() => useWeatherSearch(), { wrapper: buildWrapper(searchCityWeather) })
    act(() => result.current.search('Atlantis'))

    await waitFor(() => expect(result.current.state.status).toBe('error'))
    expect(result.current.state).toEqual({
      status: 'error',
      message: 'We couldn\'t find "Atlantis". Check the spelling and try again.',
    })
  })

  it('produces a message pointing at "Change API key" when no key is configured', async () => {
    const searchCityWeather = createMockSearchCityWeather()
    vi.mocked(searchCityWeather.execute).mockRejectedValue(new MissingApiKeyError())

    const { result } = renderHook(() => useWeatherSearch(), { wrapper: buildWrapper(searchCityWeather) })
    act(() => result.current.search('Chicago'))

    await waitFor(() => expect(result.current.state.status).toBe('error'))
    expect(result.current.state).toEqual({
      status: 'error',
      message: 'No OpenWeatherMap API key is set. Use "Change API key" in the sidebar to add one.',
    })
  })

  it('produces a message pointing at "Change API key" when the key is rejected (401)', async () => {
    const searchCityWeather = createMockSearchCityWeather()
    vi.mocked(searchCityWeather.execute).mockRejectedValue(
      new WeatherServiceError('Weather service responded with status 401.', { status: 401 }),
    )

    const { result } = renderHook(() => useWeatherSearch(), { wrapper: buildWrapper(searchCityWeather) })
    act(() => result.current.search('Chicago'))

    await waitFor(() => expect(result.current.state.status).toBe('error'))
    expect(result.current.state).toEqual({
      status: 'error',
      message: 'OpenWeatherMap rejected your API key. Use "Change API key" in the sidebar to update it.',
    })
  })

  it('produces a generic message for any other error', async () => {
    const searchCityWeather = createMockSearchCityWeather()
    vi.mocked(searchCityWeather.execute).mockRejectedValue(new WeatherServiceError('down'))

    const { result } = renderHook(() => useWeatherSearch(), { wrapper: buildWrapper(searchCityWeather) })
    act(() => result.current.search('Chicago'))

    await waitFor(() => expect(result.current.state.status).toBe('error'))
    expect(result.current.state).toEqual({
      status: 'error',
      message: 'Something went wrong fetching the weather. Please try again.',
    })
  })

  it('ignores a blank query', () => {
    const searchCityWeather = createMockSearchCityWeather()

    const { result } = renderHook(() => useWeatherSearch(), { wrapper: buildWrapper(searchCityWeather) })
    act(() => result.current.search('   '))

    expect(result.current.state).toEqual({ status: 'idle' })
    expect(searchCityWeather.execute).not.toHaveBeenCalled()
  })

  it('only keeps the result of the most recent search when requests race', async () => {
    const searchCityWeather = createMockSearchCityWeather()
    const staleForecast = buildForecast('Slowville')
    const freshForecast = buildForecast('Chicago')

    let resolveStale: (forecast: WeatherForecast) => void = () => {}
    const stalePromise = new Promise<WeatherForecast>((resolve) => {
      resolveStale = resolve
    })

    vi.mocked(searchCityWeather.execute)
      .mockImplementationOnce(() => stalePromise)
      .mockImplementationOnce(() => Promise.resolve(freshForecast))

    const { result } = renderHook(() => useWeatherSearch(), { wrapper: buildWrapper(searchCityWeather) })

    act(() => result.current.search('Slowville'))
    act(() => result.current.search('Chicago'))

    await waitFor(() => expect(result.current.state.status).toBe('success'))
    expect(result.current.state).toEqual({ status: 'success', forecast: freshForecast })

    await act(async () => {
      resolveStale(staleForecast)
    })

    expect(result.current.state).toEqual({ status: 'success', forecast: freshForecast })
  })
})
