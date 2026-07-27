import type { Temperature } from '../../domain/entities/Temperature'
import type { TemperatureUnit } from './TemperatureUnit'

export function formatTemperature(temperature: Temperature, unit: TemperatureUnit = 'fahrenheit'): string {
  const roundedValue = unit === 'celsius' ? temperature.roundedCelsius() : temperature.roundedFahrenheit()
  return `${roundedValue}°`
}
