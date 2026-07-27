import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { City } from '../../domain/entities/City'
import { createDependenciesWrapper, createMockApiKeyStore, createMockSearchCitySuggestions, createMockSearchCityWeather } from '../../test/test-utils'
import { useCityAutocomplete } from './useCityAutocomplete'

const DEBOUNCE_MS = 300

function buildWrapper(searchCitySuggestions = createMockSearchCitySuggestions()) {
  return createDependenciesWrapper({
    searchCityWeather: createMockSearchCityWeather(),
    searchCitySuggestions,
    apiKeyStore: createMockApiKeyStore('test-key'),
  })
}

describe('useCityAutocomplete', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts idle with no suggestions', () => {
    const { result } = renderHook(() => useCityAutocomplete(), { wrapper: buildWrapper() })

    expect(result.current.status).toBe('idle')
    expect(result.current.suggestions).toEqual([])
  })

  it('does not call the use case, or schedule anything, for a query under 3 characters', async () => {
    const searchCitySuggestions = createMockSearchCitySuggestions()
    const { result } = renderHook(() => useCityAutocomplete(), { wrapper: buildWrapper(searchCitySuggestions) })

    act(() => result.current.search('sp'))
    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS))

    expect(result.current.status).toBe('idle')
    expect(searchCitySuggestions.execute).not.toHaveBeenCalled()
  })

  it('flips to loading immediately, then calls the use case only after the debounce window', async () => {
    const cities = [new City('Springfield', 'US', { latitude: 39.78, longitude: -89.65 }, 'IL')]
    const searchCitySuggestions = createMockSearchCitySuggestions()
    vi.mocked(searchCitySuggestions.execute).mockResolvedValue(cities)
    const { result } = renderHook(() => useCityAutocomplete(), { wrapper: buildWrapper(searchCitySuggestions) })

    act(() => result.current.search('spr'))
    expect(result.current.status).toBe('loading')
    expect(searchCitySuggestions.execute).not.toHaveBeenCalled()

    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS))

    expect(searchCitySuggestions.execute).toHaveBeenCalledWith('spr')
    expect(result.current.status).toBe('success')
    expect(result.current.suggestions).toEqual(cities)
  })

  it('debounces rapid keystrokes into a single call for the final query', async () => {
    const searchCitySuggestions = createMockSearchCitySuggestions()
    vi.mocked(searchCitySuggestions.execute).mockResolvedValue([])
    const { result } = renderHook(() => useCityAutocomplete(), { wrapper: buildWrapper(searchCitySuggestions) })

    act(() => result.current.search('spr'))
    await act(() => vi.advanceTimersByTimeAsync(100))
    act(() => result.current.search('spri'))
    await act(() => vi.advanceTimersByTimeAsync(100))
    act(() => result.current.search('springfield'))
    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS))

    expect(searchCitySuggestions.execute).toHaveBeenCalledTimes(1)
    expect(searchCitySuggestions.execute).toHaveBeenCalledWith('springfield')
  })

  it('only keeps the result of the most recently fired request when responses race', async () => {
    const staleCities = [new City('Slowville', 'US', { latitude: 0, longitude: 0 })]
    const freshCities = [new City('Springfield', 'US', { latitude: 39.78, longitude: -89.65 }, 'IL')]
    const searchCitySuggestions = createMockSearchCitySuggestions()

    let resolveStale: (cities: City[]) => void = () => {}
    const stalePromise = new Promise<City[]>((resolve) => {
      resolveStale = resolve
    })
    vi.mocked(searchCitySuggestions.execute)
      .mockImplementationOnce(() => stalePromise)
      .mockImplementationOnce(() => Promise.resolve(freshCities))

    const { result } = renderHook(() => useCityAutocomplete(), { wrapper: buildWrapper(searchCitySuggestions) })

    // First debounced call fires and is now in flight (slow).
    act(() => result.current.search('slo'))
    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS))
    expect(searchCitySuggestions.execute).toHaveBeenCalledTimes(1)

    // A second, independent debounced call fires and resolves first.
    act(() => result.current.search('springfield'))
    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS))
    expect(result.current.suggestions).toEqual(freshCities)

    // The stale first request finally resolves — it must not clobber the fresh result.
    await act(async () => {
      resolveStale(staleCities)
    })
    expect(result.current.suggestions).toEqual(freshCities)
  })

  it('fails silently (empty suggestions, no error state) when the use case rejects', async () => {
    const searchCitySuggestions = createMockSearchCitySuggestions()
    vi.mocked(searchCitySuggestions.execute).mockRejectedValue(new Error('network down'))
    const { result } = renderHook(() => useCityAutocomplete(), { wrapper: buildWrapper(searchCitySuggestions) })

    act(() => result.current.search('springfield'))
    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS))

    expect(result.current.status).toBe('success')
    expect(result.current.suggestions).toEqual([])
  })

  it('clear() resets state and cancels a pending debounced search', async () => {
    const searchCitySuggestions = createMockSearchCitySuggestions()
    const { result } = renderHook(() => useCityAutocomplete(), { wrapper: buildWrapper(searchCitySuggestions) })

    act(() => result.current.search('springfield'))
    expect(result.current.status).toBe('loading')

    act(() => result.current.clear())
    await act(() => vi.advanceTimersByTimeAsync(DEBOUNCE_MS))

    expect(result.current.status).toBe('idle')
    expect(result.current.suggestions).toEqual([])
    expect(searchCitySuggestions.execute).not.toHaveBeenCalled()
  })
})
