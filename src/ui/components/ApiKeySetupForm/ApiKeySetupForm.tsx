import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useIntl } from 'react-intl'
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher'
import type { Language } from '../../i18n/Language'
import styles from './ApiKeySetupForm.module.css'

export interface ApiKeySetupFormProps {
  onSubmit: (apiKey: string) => void
  onLanguageChange: (language: Language) => void
}

export function ApiKeySetupForm({ onSubmit, onLanguageChange }: ApiKeySetupFormProps) {
  const intl = useIntl()
  const [apiKey, setApiKey] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(apiKey)
  }

  return (
    <div className={styles.screen}>
      <div className={styles.languageSwitcher}>
        <LanguageSwitcher onChange={onLanguageChange} />
      </div>
      <div className={styles.card}>
        <h1 className={styles.heading}>{intl.formatMessage({ id: 'apiKeySetup.heading' })}</h1>
        <p className={styles.description}>{intl.formatMessage({ id: 'apiKeySetup.description' })}</p>
        <form onSubmit={handleSubmit}>
          <label htmlFor="api-key-input" className={styles.label}>
            {intl.formatMessage({ id: 'apiKeySetup.label' })}
          </label>
          <input
            id="api-key-input"
            className={styles.input}
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder={intl.formatMessage({ id: 'apiKeySetup.placeholder' })}
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
          />
          <button type="submit" className={styles.submit} disabled={!apiKey.trim()}>
            {intl.formatMessage({ id: 'apiKeySetup.submit' })}
          </button>
        </form>
        <a className={styles.link} href="https://openweathermap.org/appid" target="_blank" rel="noreferrer noopener">
          {intl.formatMessage({ id: 'apiKeySetup.getKeyLink' })}
        </a>
      </div>
    </div>
  )
}
