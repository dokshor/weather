import { useIntl } from 'react-intl'
import type { TemperatureUnit } from '../../format/TemperatureUnit'
import styles from './UnitToggle.module.css'

export interface UnitToggleProps {
  unit: TemperatureUnit
  onChange: (unit: TemperatureUnit) => void
}

export function UnitToggle({ unit, onChange }: UnitToggleProps) {
  const intl = useIntl()

  return (
    <div className={styles.toggle} role="group" aria-label={intl.formatMessage({ id: 'weatherPanel.unitToggleLabel' })}>
      <button
        type="button"
        className={unit === 'fahrenheit' ? styles.optionActive : styles.option}
        aria-pressed={unit === 'fahrenheit'}
        onClick={() => onChange('fahrenheit')}
      >
        °F
      </button>
      <button
        type="button"
        className={unit === 'celsius' ? styles.optionActive : styles.option}
        aria-pressed={unit === 'celsius'}
        onClick={() => onChange('celsius')}
      >
        °C
      </button>
    </div>
  )
}
