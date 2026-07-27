import { useState } from 'react'
import type { KeyboardEvent, SubmitEvent } from 'react'
import { useIntl } from 'react-intl'
import { Disclaimer } from '../Disclaimer/Disclaimer'
import { formatCityLabel } from '../../format/formatCityLabel'
import type { CityAutocompleteStatus } from '../../hooks/useCityAutocomplete'
import type { City } from '../../../domain/entities/City'
import styles from './SearchPanel.module.css'

export interface SearchPanelProps {
  onSearch: (query: string) => void
  isSearching: boolean
  onChangeApiKey: () => void
  onQueryChange: (query: string) => void
  suggestions: readonly City[]
  suggestionsStatus: CityAutocompleteStatus
  onSelectCity: (city: City) => void
}

export function SearchPanel({
  onSearch,
  isSearching,
  onChangeApiKey,
  onQueryChange,
  suggestions,
  suggestionsStatus,
  onSelectCity,
}: SearchPanelProps) {
  const intl = useIntl()
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState(-1)

  const showDropdown = isOpen && suggestionsStatus !== 'idle'

  function handleChange(value: string) {
    setQuery(value)
    setIsOpen(true)
    setHighlightedIndex(-1)
    onQueryChange(value)
  }

  function selectCity(city: City) {
    setQuery(formatCityLabel(city))
    setIsOpen(false)
    setHighlightedIndex(-1)
    onSelectCity(city)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsOpen(false)
    onSearch(query)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (!showDropdown || suggestions.length === 0) {
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setHighlightedIndex((index) => Math.min(index + 1, suggestions.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setHighlightedIndex((index) => Math.max(index - 1, -1))
    } else if (event.key === 'Enter' && highlightedIndex >= 0) {
      event.preventDefault()
      selectCity(suggestions[highlightedIndex])
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setHighlightedIndex(-1)
    }
  }

  return (
    <aside className={styles.panel}>
      <div>
        <h1 className={styles.heading}>{intl.formatMessage({ id: 'searchPanel.heading' })}</h1>
        <form onSubmit={handleSubmit} role="search">
          <label htmlFor="city-search" className={styles.visuallyHidden}>
            {intl.formatMessage({ id: 'searchPanel.searchLabel' })}
          </label>
          <div className={styles.comboboxWrapper}>
            <input
              id="city-search"
              className={styles.input}
              type="search"
              role="combobox"
              autoComplete="off"
              aria-expanded={showDropdown}
              aria-controls="city-suggestions"
              aria-autocomplete="list"
              aria-activedescendant={highlightedIndex >= 0 ? `city-suggestion-${highlightedIndex}` : undefined}
              placeholder={intl.formatMessage({ id: 'searchPanel.searchPlaceholder' })}
              value={query}
              onChange={(event) => handleChange(event.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setIsOpen(true)}
              onBlur={() => setIsOpen(false)}
              disabled={isSearching}
            />
            {showDropdown && (
              <ul id="city-suggestions" role="listbox" className={styles.suggestions}>
                {suggestionsStatus === 'loading' && (
                  <li className={styles.suggestionStatus}>{intl.formatMessage({ id: 'searchPanel.suggestionsLoading' })}</li>
                )}
                {suggestionsStatus === 'success' && suggestions.length === 0 && (
                  <li className={styles.suggestionStatus}>{intl.formatMessage({ id: 'searchPanel.suggestionsEmpty' })}</li>
                )}
                {suggestions.map((city, index) => (
                  <li
                    key={`${city.name}-${city.state ?? ''}-${city.country}-${index}`}
                    id={`city-suggestion-${index}`}
                    role="option"
                    aria-selected={index === highlightedIndex}
                    className={index === highlightedIndex ? styles.suggestionActive : styles.suggestion}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => selectCity(city)}
                  >
                    {formatCityLabel(city)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </form>
      </div>
      <div className={styles.footer}>
        <Disclaimer className={styles.disclaimer}>
          {intl.formatMessage({ id: 'searchPanel.disclaimer' })}
        </Disclaimer>
        <button type="button" className={styles.changeApiKey} onClick={onChangeApiKey}>
          {intl.formatMessage({ id: 'searchPanel.changeApiKey' })}
        </button>
      </div>
    </aside>
  )
}
