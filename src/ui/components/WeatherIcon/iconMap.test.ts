import { describe, expect, it } from 'vitest'
import { getWeatherIconClass } from './iconMap'

describe('getWeatherIconClass', () => {
  it('maps a known day icon code to its weather-icons class', () => {
    expect(getWeatherIconClass('01d')).toBe('wi-day-sunny')
  })

  it('maps the night variant differently from the day variant', () => {
    expect(getWeatherIconClass('01n')).toBe('wi-night-clear')
  })

  it('falls back to a neutral icon for an unknown code', () => {
    expect(getWeatherIconClass('99x')).toBe('wi-na')
  })
})
