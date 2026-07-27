import { useEffect, useRef } from 'react'
import { SearchPanel } from '../../components/SearchPanel/SearchPanel'
import { WeatherPanel } from '../../components/WeatherPanel/WeatherPanel'
import { buildCityQuery } from '../../format/formatCityLabel'
import { useCityAutocomplete } from '../../hooks/useCityAutocomplete'
import { useWeatherSearch } from '../../hooks/useWeatherSearch'
import type { City } from '../../../domain/entities/City'
import type { Language } from '../../i18n/Language'
import styles from './WeatherPage.module.css'

const DEFAULT_CITY = 'Temuco, Chile'

export interface WeatherPageProps {
  onChangeApiKey: () => void
  onLanguageChange: (language: Language) => void
}

/**
 * Composition point between the primary ports (useWeatherSearch,
 * useCityAutocomplete) and the presentational components. Keep this the
 * only place in the tree that touches those hooks so SearchPanel/WeatherPanel
 * stay pure prop-in, JSX-out.
 */
export function WeatherPage({ onChangeApiKey, onLanguageChange }: WeatherPageProps) {
  const { state, search } = useWeatherSearch()
  const autocomplete = useCityAutocomplete()
  const hasSearchedOnce = useRef(false)

  useEffect(() => {
    if (!hasSearchedOnce.current) {
      hasSearchedOnce.current = true
      search(DEFAULT_CITY)
    }
  }, [search])

  function handleSelectCity(city: City) {
    autocomplete.clear()
    search(buildCityQuery(city))
  }

  return (
    <div className={styles.layout}>
      <SearchPanel
        onSearch={search}
        isSearching={state.status === 'loading'}
        onChangeApiKey={onChangeApiKey}
        onQueryChange={autocomplete.search}
        suggestions={autocomplete.suggestions}
        suggestionsStatus={autocomplete.status}
        onSelectCity={handleSelectCity}
      />
      <WeatherPanel state={state} onLanguageChange={onLanguageChange} />
    </div>
  )
}
