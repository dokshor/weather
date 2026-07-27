import type { Temperature } from './Temperature'
import type { WeatherCondition } from './WeatherCondition'

export class DailyForecast {
  readonly date: Date
  readonly low: Temperature
  readonly high: Temperature
  readonly condition: WeatherCondition

  constructor(date: Date, low: Temperature, high: Temperature, condition: WeatherCondition) {
    this.date = date
    this.low = low
    this.high = high
    this.condition = condition
  }
}
