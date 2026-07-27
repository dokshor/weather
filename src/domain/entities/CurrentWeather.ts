import type { Temperature } from './Temperature'
import type { WeatherCondition } from './WeatherCondition'

export class CurrentWeather {
  readonly temperature: Temperature
  readonly condition: WeatherCondition

  constructor(temperature: Temperature, condition: WeatherCondition) {
    this.temperature = temperature
    this.condition = condition
  }
}
