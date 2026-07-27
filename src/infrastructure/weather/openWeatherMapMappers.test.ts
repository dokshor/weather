import { describe, expect, it } from 'vitest'
import type { CurrentWeatherResponseDto, ForecastListItemDto, GeocodingResultDto } from './openWeatherMapDtos'
import { buildDailyForecasts, mapCityFromGeocoding, mapCurrentWeather } from './openWeatherMapMappers'

function item(dt: number, temp: number, icon: string): ForecastListItemDto {
  return {
    dt,
    main: { temp, temp_min: temp - 2, temp_max: temp + 2 },
    weather: [{ main: 'Clouds', description: 'clouds', icon }],
  }
}

const DAY_SECONDS = 86400

describe('mapCityFromGeocoding', () => {
  it('maps a geocoding result to a City entity', () => {
    const dto: GeocodingResultDto = { name: 'Chicago', country: 'US', lat: 41.8781, lon: -87.6298 }
    const city = mapCityFromGeocoding(dto)

    expect(city.name).toBe('Chicago')
    expect(city.country).toBe('US')
    expect(city.coordinates).toEqual({ latitude: 41.8781, longitude: -87.6298 })
    expect(city.state).toBeUndefined()
  })

  it('carries the state through when the geocoding result has one', () => {
    const dto: GeocodingResultDto = { name: 'Springfield', country: 'US', lat: 39.78, lon: -89.65, state: 'IL' }
    const city = mapCityFromGeocoding(dto)

    expect(city.state).toBe('IL')
  })
})

describe('mapCurrentWeather', () => {
  it('maps the current weather response to a CurrentWeather entity', () => {
    const dto: CurrentWeatherResponseDto = {
      main: { temp: 80.4 },
      weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
    }

    const current = mapCurrentWeather(dto)

    expect(current.temperature.roundedFahrenheit()).toBe(80)
    expect(current.condition.main).toBe('Clear')
    expect(current.condition.iconCode).toBe('01d')
  })
})

describe('buildDailyForecasts', () => {
  it('groups 3-hourly entries into calendar days, ordered chronologically', () => {
    const items = [
      item(0, 60, '01d'), // day 0, 00:00 UTC
      item(3 * 3600, 65, '01d'), // day 0, 03:00 UTC
      item(DAY_SECONDS, 62, '01d'), // day 1, 00:00 UTC
    ]

    const days = buildDailyForecasts(items, 5)

    expect(days).toHaveLength(2)
    expect(days[0].date.toISOString()).toBe('1970-01-01T00:00:00.000Z')
    expect(days[1].date.toISOString()).toBe('1970-01-02T00:00:00.000Z')
  })

  it('caps the result at forecastDays even when more days are present', () => {
    const items = Array.from({ length: 8 }, (_, dayIndex) => item(dayIndex * DAY_SECONDS, 60, '01d'))

    const days = buildDailyForecasts(items, 5)

    expect(days).toHaveLength(5)
  })

  it('computes the low/high from the min and max across the day', () => {
    const items = [item(0, 60, '01d'), item(3 * 3600, 70, '01d'), item(6 * 3600, 55, '01d')]

    const [today] = buildDailyForecasts(items, 5)

    // temp_min/temp_max are temp -2/+2, so overall low is 55-2=53 and high is 70+2=72
    expect(today.low.roundedFahrenheit()).toBe(53)
    expect(today.high.roundedFahrenheit()).toBe(72)
  })

  it('picks the condition from the entry closest to noon UTC', () => {
    const items = [
      item(6 * 3600, 60, '01d'), // 06:00 UTC
      item(12 * 3600, 65, '02d'), // 12:00 UTC — closest to noon
      item(21 * 3600, 55, '03d'), // 21:00 UTC
    ]

    const [today] = buildDailyForecasts(items, 5)

    expect(today.condition.iconCode).toBe('02d')
  })

  it('returns an empty list when there are no forecast entries', () => {
    expect(buildDailyForecasts([], 5)).toEqual([])
  })
})
