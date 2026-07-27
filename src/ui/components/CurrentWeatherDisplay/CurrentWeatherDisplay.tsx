import { useIntl } from 'react-intl'
import { formatTemperature } from '../../format/formatTemperature'
import { WeatherIcon } from '../WeatherIcon/WeatherIcon'
import type { TemperatureUnit } from '../../format/TemperatureUnit'
import type { CurrentWeather } from '../../../domain/entities/CurrentWeather'
import type { City } from '../../../domain/entities/City'
import styles from './CurrentWeatherDisplay.module.css'

export interface CurrentWeatherDisplayProps {
  city: City
  current: CurrentWeather
  unit: TemperatureUnit
}

export function CurrentWeatherDisplay({ city, current, unit }: CurrentWeatherDisplayProps) {
  const intl = useIntl()
  const label = intl.formatMessage({ id: 'weatherPanel.currentWeatherLabel' }, { cityName: city.name })

  return (
    <section className={styles.container} aria-label={label}>
      <WeatherIcon iconCode={current.condition.iconCode} description={current.condition.description} size="large" />
      <h2 className={styles.cityName}>{city.name}</h2>
      <p className={styles.temperature}>{formatTemperature(current.temperature, unit)}</p>
    </section>
  )
}
