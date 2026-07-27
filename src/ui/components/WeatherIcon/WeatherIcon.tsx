import { getWeatherIconClass } from './iconMap'
import styles from './WeatherIcon.module.css'

export interface WeatherIconProps {
  iconCode: string
  description: string
  size?: 'large' | 'medium'
}

export function WeatherIcon({ iconCode, description, size = 'medium' }: WeatherIconProps) {
  const sizeClassName = size === 'large' ? styles.large : styles.medium

  return (
    <i
      className={`wi ${getWeatherIconClass(iconCode)} ${styles.icon} ${sizeClassName}`}
      role="img"
      aria-label={description}
      title={description}
    />
  )
}
