import { useEffect, useRef } from 'react'
import { SearchPanel } from '../../components/SearchPanel/SearchPanel'
import { WeatherPanel } from '../../components/WeatherPanel/WeatherPanel'
import { useWeatherSearch } from '../../hooks/useWeatherSearch'
import type { Language } from '../../i18n/Language'
import styles from './WeatherPage.module.css'

const DEFAULT_CITY = 'Temuco, Chile'

export interface WeatherPageProps {
  onChangeApiKey: () => void
  onLanguageChange: (language: Language) => void
}

/**
 * Composition point between the primary port (useWeatherSearch) and the
 * presentational components. Keep this the only place in the tree that
 * touches the hook so SearchPanel/WeatherPanel stay pure prop-in, JSX-out.
 */
export function WeatherPage({ onChangeApiKey, onLanguageChange }: WeatherPageProps) {
  const { state, search } = useWeatherSearch()
  const hasSearchedOnce = useRef(false)

  useEffect(() => {
    if (!hasSearchedOnce.current) {
      hasSearchedOnce.current = true
      search(DEFAULT_CITY)
    }
  }, [search])

  return (
    <div className={styles.layout}>
      <SearchPanel onSearch={search} isSearching={state.status === 'loading'} onChangeApiKey={onChangeApiKey} />
      <WeatherPanel state={state} onLanguageChange={onLanguageChange} />
    </div>
  )
}
