import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  createDependenciesWrapper,
  createMockApiKeyStore,
  createMockSearchCitySuggestions,
  createMockSearchCityWeather,
} from '../../test/test-utils'
import { useApiKey } from './useApiKey'

function buildWrapper(initialApiKey: string | null = null) {
  const apiKeyStore = createMockApiKeyStore(initialApiKey)
  const wrapper = createDependenciesWrapper({
    searchCityWeather: createMockSearchCityWeather(),
    searchCitySuggestions: createMockSearchCitySuggestions(),
    apiKeyStore,
  })
  return { wrapper, apiKeyStore }
}

describe('useApiKey', () => {
  it('reads the initial key from the store on mount', () => {
    const { wrapper } = buildWrapper('existing-key')

    const { result } = renderHook(() => useApiKey(), { wrapper })

    expect(result.current.apiKey).toBe('existing-key')
  })

  it('starts null when the store has no key', () => {
    const { wrapper } = buildWrapper(null)

    const { result } = renderHook(() => useApiKey(), { wrapper })

    expect(result.current.apiKey).toBeNull()
  })

  it('setApiKey persists the (trimmed) key and updates state', () => {
    const { wrapper, apiKeyStore } = buildWrapper(null)
    const { result } = renderHook(() => useApiKey(), { wrapper })

    act(() => result.current.setApiKey('  new-key  '))

    expect(result.current.apiKey).toBe('new-key')
    expect(apiKeyStore.set).toHaveBeenCalledWith('new-key')
  })

  it('setApiKey ignores a blank value', () => {
    const { wrapper, apiKeyStore } = buildWrapper(null)
    const { result } = renderHook(() => useApiKey(), { wrapper })

    act(() => result.current.setApiKey('   '))

    expect(result.current.apiKey).toBeNull()
    expect(apiKeyStore.set).not.toHaveBeenCalled()
  })

  it('clearApiKey removes the key from the store and state', () => {
    const { wrapper, apiKeyStore } = buildWrapper('existing-key')
    const { result } = renderHook(() => useApiKey(), { wrapper })

    act(() => result.current.clearApiKey())

    expect(result.current.apiKey).toBeNull()
    expect(apiKeyStore.clear).toHaveBeenCalledOnce()
  })
})
