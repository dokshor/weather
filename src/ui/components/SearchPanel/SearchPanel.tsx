import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useIntl } from 'react-intl'
import { Disclaimer } from '../Disclaimer/Disclaimer'
import styles from './SearchPanel.module.css'

export interface SearchPanelProps {
  onSearch: (query: string) => void
  isSearching: boolean
  onChangeApiKey: () => void
}

export function SearchPanel({ onSearch, isSearching, onChangeApiKey }: SearchPanelProps) {
  const intl = useIntl()
  const [query, setQuery] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearch(query)
  }

  return (
    <aside className={styles.panel}>
      <div>
        <h1 className={styles.heading}>{intl.formatMessage({ id: 'searchPanel.heading' })}</h1>
        <form onSubmit={handleSubmit} role="search">
          <label htmlFor="city-search" className={styles.visuallyHidden}>
            {intl.formatMessage({ id: 'searchPanel.searchLabel' })}
          </label>
          <input
            id="city-search"
            className={styles.input}
            type="search"
            placeholder={intl.formatMessage({ id: 'searchPanel.searchPlaceholder' })}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            disabled={isSearching}
          />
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
