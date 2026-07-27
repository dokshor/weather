import { describe, expect, it } from 'vitest'
import { Temperature } from '../../domain/entities/Temperature'
import { formatTemperature } from './formatTemperature'

describe('formatTemperature', () => {
  it('formats a rounded temperature with a degree sign', () => {
    expect(formatTemperature(Temperature.fromFahrenheit(80.4))).toBe('80°')
  })

  it('rounds up when appropriate', () => {
    expect(formatTemperature(Temperature.fromFahrenheit(80.6))).toBe('81°')
  })

  it('formats negative temperatures', () => {
    expect(formatTemperature(Temperature.fromFahrenheit(-5))).toBe('-5°')
  })

  it('defaults to fahrenheit when no unit is given', () => {
    expect(formatTemperature(Temperature.fromFahrenheit(80))).toBe('80°')
  })

  it('formats in celsius when requested', () => {
    expect(formatTemperature(Temperature.fromFahrenheit(80), 'celsius')).toBe('27°')
    expect(formatTemperature(Temperature.fromFahrenheit(32), 'celsius')).toBe('0°')
  })
})
