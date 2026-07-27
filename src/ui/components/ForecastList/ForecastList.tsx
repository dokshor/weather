import { useIntl } from 'react-intl'
import { ForecastCard } from '../ForecastCard/ForecastCard'
import type { TemperatureUnit } from '../../format/TemperatureUnit'
import type { DailyForecast } from '../../../domain/entities/DailyForecast'
import styles from './ForecastList.module.css'

export interface ForecastListProps {
  days: readonly DailyForecast[]
  unit: TemperatureUnit
}

export function ForecastList({ days, unit }: ForecastListProps) {
  const intl = useIntl()

  return (
    <section>
      <h3 className={styles.heading}>{intl.formatMessage({ id: 'forecast.heading' })}</h3>
      <ul className={styles.list}>
        {days.map((forecast, index) => (
          <ForecastCard key={forecast.date.toISOString()} forecast={forecast} dayIndex={index} unit={unit} />
        ))}
      </ul>
    </section>
  )
}
