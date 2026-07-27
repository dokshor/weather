import { useState } from 'react'
import { useIntl } from 'react-intl'
import { CurrentWeatherDisplay } from '../CurrentWeatherDisplay/CurrentWeatherDisplay'
import { Disclaimer } from '../Disclaimer/Disclaimer'
import { EmptyView } from '../StatusView/EmptyView'
import { ErrorView } from '../StatusView/ErrorView'
import { ForecastList } from '../ForecastList/ForecastList'
import { LanguageSwitcher } from '../LanguageSwitcher/LanguageSwitcher'
import { LoadingView } from '../StatusView/LoadingView'
import { UnitToggle } from '../UnitToggle/UnitToggle'
import type { TemperatureUnit } from '../../format/TemperatureUnit'
import type { Language } from '../../i18n/Language'
import type { WeatherSearchState } from '../../hooks/useWeatherSearch'
import styles from './WeatherPanel.module.css'

export interface WeatherPanelProps {
  state: WeatherSearchState
  onLanguageChange: (language: Language) => void
}

export function WeatherPanel({ state, onLanguageChange }: WeatherPanelProps) {
  const intl = useIntl()
  const [unit, setUnit] = useState<TemperatureUnit>('fahrenheit')

  return (
    <main className={styles.panel}>
      <div className={styles.header}>
        <h1 className={styles.heading}>{intl.formatMessage({ id: 'weatherPanel.heading' })}</h1>
        <div className={styles.headerControls}>
          <LanguageSwitcher onChange={onLanguageChange} />
          <UnitToggle unit={unit} onChange={setUnit} />
        </div>
      </div>
      <div className={styles.content}>{renderContent(state, unit)}</div>
      <Disclaimer className={styles.disclaimer}>
        {intl.formatMessage({ id: 'weatherPanel.disclaimer' })}
      </Disclaimer>
    </main>
  )
}

function renderContent(state: WeatherSearchState, unit: TemperatureUnit) {
  switch (state.status) {
    case 'idle':
      return <EmptyView />
    case 'loading':
      return <LoadingView query={state.query} />
    case 'error':
      return <ErrorView message={state.message} />
    case 'success':
      return (
        <>
          <CurrentWeatherDisplay city={state.forecast.city} current={state.forecast.current} unit={unit} />
          <ForecastList days={state.forecast.daily} unit={unit} />
        </>
      )
  }
}
