import type { City } from './City'
import type { CurrentWeather } from './CurrentWeather'
import type { DailyForecast } from './DailyForecast'

/** Aggregate root: everything a consumer needs to render a forecast for one city. */
export class WeatherForecast {
  readonly city: City
  readonly current: CurrentWeather
  readonly daily: readonly DailyForecast[]

  constructor(city: City, current: CurrentWeather, daily: readonly DailyForecast[]) {
    this.city = city
    this.current = current
    this.daily = daily
  }
}
