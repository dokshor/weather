import { useIntl } from 'react-intl'
import { LANGUAGE_NATIVE_NAMES, SUPPORTED_LANGUAGES } from '../../i18n/Language'
import type { Language } from '../../i18n/Language'
import styles from './LanguageSwitcher.module.css'

export interface LanguageSwitcherProps {
  onChange: (language: Language) => void
}

export function LanguageSwitcher({ onChange }: LanguageSwitcherProps) {
  const intl = useIntl()
  const label = intl.formatMessage({ id: 'languageSwitcher.label' })

  return (
    <label className={styles.wrapper}>
      <span className={styles.visuallyHidden}>{label}</span>
      <select
        className={styles.select}
        value={intl.locale}
        onChange={(event) => onChange(event.target.value as Language)}
        aria-label={label}
      >
        {SUPPORTED_LANGUAGES.map((supportedLanguage) => (
          <option key={supportedLanguage} value={supportedLanguage}>
            {LANGUAGE_NATIVE_NAMES[supportedLanguage]}
          </option>
        ))}
      </select>
    </label>
  )
}
