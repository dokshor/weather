import { useCallback, useRef, useState } from 'react'
import { useIntl } from 'react-intl'
import type { IntlShape } from 'react-intl'
import { useWeatherContainer } from '../../di/useWeatherContainer'
import { CityNotFoundError, MissingApiKeyError, WeatherServiceError } from '../../domain/errors/WeatherErrors'
import type { WeatherForecast } from '../../domain/entities/WeatherForecast'

export type WeatherSearchState =
  | { status: 'idle' }
  | { status: 'loading'; query: string }
  | { status: 'success'; forecast: WeatherForecast }
  | { status: 'error'; message: string }

export interface UseWeatherSearchResult {
  state: WeatherSearchState
  search: (query: string) => void
}

const UNAUTHORIZED_STATUS_CODES = new Set([401, 403])

function toErrorMessage(error: unknown, query: string, intl: IntlShape): string {
  if (error instanceof CityNotFoundError) {
    return intl.formatMessage({ id: 'errors.cityNotFound' }, { query })
  }
  if (error instanceof MissingApiKeyError) {
    return intl.formatMessage({ id: 'errors.missingApiKey' })
  }
  if (error instanceof WeatherServiceError && error.status !== undefined && UNAUTHORIZED_STATUS_CODES.has(error.status)) {
    return intl.formatMessage({ id: 'errors.invalidApiKey' })
  }
  return intl.formatMessage({ id: 'errors.generic' })
}

/**
 * The custom hook is the primary port from the UI's point of view: components
 * only ever talk to this hook, never to the DI container or use case directly.
 */
export function useWeatherSearch(): UseWeatherSearchResult {
  const { searchCityWeather } = useWeatherContainer()
  const intl = useIntl()
  const [state, setState] = useState<WeatherSearchState>({ status: 'idle' })
  const latestRequestId = useRef(0)

  const search = useCallback(
    (query: string) => {
      const trimmedQuery = query.trim()
      if (!trimmedQuery) {
        return
      }

      const requestId = latestRequestId.current + 1
      latestRequestId.current = requestId
      setState({ status: 'loading', query: trimmedQuery })

      searchCityWeather
        .execute(trimmedQuery)
        .then((forecast) => {
          if (latestRequestId.current === requestId) {
            setState({ status: 'success', forecast })
          }
        })
        .catch((error: unknown) => {
          if (latestRequestId.current === requestId) {
            setState({ status: 'error', message: toErrorMessage(error, trimmedQuery, intl) })
          }
        })
    },
    [searchCityWeather, intl],
  )

  return { state, search }
}
