import { useCallback, useEffect, useRef, useState } from 'react'
import { useWeatherContainer } from '../../di/useWeatherContainer'
import type { City } from '../../domain/entities/City'

const DEBOUNCE_MS = 300
const MINIMUM_QUERY_LENGTH = 3

export type CityAutocompleteStatus = 'idle' | 'loading' | 'success'

export interface UseCityAutocompleteResult {
  suggestions: readonly City[]
  status: CityAutocompleteStatus
  search: (query: string) => void
  clear: () => void
}

/**
 * Primary port for the autocomplete-as-you-type concern. Debounces calls to
 * the use case and ignores queries under MINIMUM_QUERY_LENGTH entirely (no
 * network call, no debounce timer even scheduled) — mirrors the same
 * minimum enforced again, defensively, in SearchCitySuggestionsUseCase.
 */
export function useCityAutocomplete(): UseCityAutocompleteResult {
  const { searchCitySuggestions } = useWeatherContainer()
  const [suggestions, setSuggestions] = useState<readonly City[]>([])
  const [status, setStatus] = useState<CityAutocompleteStatus>('idle')
  const latestRequestId = useRef(0)
  const debounceTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const clear = useCallback(() => {
    clearTimeout(debounceTimer.current)
    latestRequestId.current += 1
    setSuggestions([])
    setStatus('idle')
  }, [])

  const search = useCallback(
    (query: string) => {
      clearTimeout(debounceTimer.current)
      const trimmedQuery = query.trim()

      if (trimmedQuery.length < MINIMUM_QUERY_LENGTH) {
        latestRequestId.current += 1
        setSuggestions([])
        setStatus('idle')
        return
      }

      setStatus('loading')
      debounceTimer.current = setTimeout(() => {
        const requestId = latestRequestId.current + 1
        latestRequestId.current = requestId

        searchCitySuggestions
          .execute(trimmedQuery)
          .then((cities) => {
            if (latestRequestId.current === requestId) {
              setSuggestions(cities)
              setStatus('success')
            }
          })
          .catch(() => {
            // Autocomplete failures degrade silently to "no suggestions" —
            // pressing Enter still runs a real search with a real error state.
            if (latestRequestId.current === requestId) {
              setSuggestions([])
              setStatus('success')
            }
          })
      }, DEBOUNCE_MS)
    },
    [searchCitySuggestions],
  )

  useEffect(() => () => clearTimeout(debounceTimer.current), [])

  return { suggestions, status, search, clear }
}
