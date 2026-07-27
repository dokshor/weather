import { City } from '../../domain/entities/City'
import { CurrentWeather } from '../../domain/entities/CurrentWeather'
import { DailyForecast } from '../../domain/entities/DailyForecast'
import { Temperature } from '../../domain/entities/Temperature'
import { WeatherCondition } from '../../domain/entities/WeatherCondition'
import type {
  CurrentWeatherResponseDto,
  ForecastListItemDto,
  GeocodingResultDto,
  WeatherConditionDto,
} from './openWeatherMapDtos'

const NOON_UTC_HOUR = 12

export function mapCityFromGeocoding(dto: GeocodingResultDto): City {
  return new City(dto.name, dto.country, { latitude: dto.lat, longitude: dto.lon }, dto.state)
}

export function mapCurrentWeather(dto: CurrentWeatherResponseDto): CurrentWeather {
  return new CurrentWeather(Temperature.fromFahrenheit(dto.main.temp), mapWeatherCondition(dto.weather[0]))
}

export function buildDailyForecasts(items: ForecastListItemDto[], forecastDays: number): DailyForecast[] {
  const itemsByDay = groupByUtcDate(items)

  return Array.from(itemsByDay.entries())
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .slice(0, forecastDays)
    .map(([dateKey, dayItems]) => toDailyForecast(dateKey, dayItems))
}

function groupByUtcDate(items: ForecastListItemDto[]): Map<string, ForecastListItemDto[]> {
  const itemsByDay = new Map<string, ForecastListItemDto[]>()
  for (const item of items) {
    const dateKey = toUtcDateKey(item.dt)
    const existingGroup = itemsByDay.get(dateKey)
    if (existingGroup) {
      existingGroup.push(item)
    } else {
      itemsByDay.set(dateKey, [item])
    }
  }
  return itemsByDay
}

function toDailyForecast(dateKey: string, items: ForecastListItemDto[]): DailyForecast {
  const lowFahrenheit = Math.min(...items.map((item) => item.main.temp_min))
  const highFahrenheit = Math.max(...items.map((item) => item.main.temp_max))
  return new DailyForecast(
    new Date(`${dateKey}T00:00:00.000Z`),
    Temperature.fromFahrenheit(lowFahrenheit),
    Temperature.fromFahrenheit(highFahrenheit),
    pickMiddayCondition(items),
  )
}

/** The 3-hourly slot closest to noon best represents a day's "typical" look. */
function pickMiddayCondition(items: ForecastListItemDto[]): WeatherCondition {
  let closestItem = items[0]
  let smallestHourDiff = Number.POSITIVE_INFINITY

  for (const item of items) {
    const hour = new Date(item.dt * 1000).getUTCHours()
    const hourDiff = Math.abs(hour - NOON_UTC_HOUR)
    if (hourDiff < smallestHourDiff) {
      smallestHourDiff = hourDiff
      closestItem = item
    }
  }

  return mapWeatherCondition(closestItem.weather[0])
}

function mapWeatherCondition(dto: WeatherConditionDto): WeatherCondition {
  return new WeatherCondition(dto.main, dto.description, dto.icon)
}

function toUtcDateKey(unixSeconds: number): string {
  return new Date(unixSeconds * 1000).toISOString().slice(0, 10)
}
