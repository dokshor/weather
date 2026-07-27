import { useIntl } from 'react-intl'
import { formatDayLabel } from '../../format/formatDayLabel'
import { formatTemperature } from '../../format/formatTemperature'
import { WeatherIcon } from '../WeatherIcon/WeatherIcon'
import type { TemperatureUnit } from '../../format/TemperatureUnit'
import type { DailyForecast } from '../../../domain/entities/DailyForecast'
import styles from './ForecastCard.module.css'

export interface ForecastCardProps {
  forecast: DailyForecast
  dayIndex: number
  unit: TemperatureUnit
}

export function ForecastCard({ forecast, dayIndex, unit }: ForecastCardProps) {
  const intl = useIntl()
  const todayLabel = intl.formatMessage({ id: 'forecast.today' })
  const dayLabel = formatDayLabel(forecast.date, dayIndex, todayLabel, intl.locale)

  return (
    <li className={styles.card}>
      <p className={styles.day}>{dayLabel}</p>
      <WeatherIcon iconCode={forecast.condition.iconCode} description={forecast.condition.description} />
      <div className={styles.range}>
        <span className={styles.rangeItem}>
          <span className={styles.rangeLabel}>{intl.formatMessage({ id: 'forecast.low' })}</span>
          {formatTemperature(forecast.low, unit)}
        </span>
        <span className={styles.rangeItem}>
          <span className={styles.rangeLabel}>{intl.formatMessage({ id: 'forecast.high' })}</span>
          {formatTemperature(forecast.high, unit)}
        </span>
      </div>
    </li>
  )
}
