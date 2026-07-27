import { describe, expect, it } from 'vitest'
import { Temperature } from './Temperature'

describe('Temperature', () => {
  it('stores and returns the fahrenheit value it was created with', () => {
    const temperature = Temperature.fromFahrenheit(72)
    expect(temperature.fahrenheit).toBe(72)
  })

  it('converts fahrenheit to celsius', () => {
    const temperature = Temperature.fromFahrenheit(32)
    expect(temperature.celsius).toBeCloseTo(0)
  })

  it('creates a temperature from celsius and exposes it as fahrenheit', () => {
    const temperature = Temperature.fromCelsius(100)
    expect(temperature.fahrenheit).toBeCloseTo(212)
  })

  it('rounds the fahrenheit value for display', () => {
    expect(Temperature.fromFahrenheit(80.4).roundedFahrenheit()).toBe(80)
    expect(Temperature.fromFahrenheit(80.6).roundedFahrenheit()).toBe(81)
  })

  it('rounds the celsius value for display', () => {
    expect(Temperature.fromFahrenheit(80).roundedCelsius()).toBe(27)
    expect(Temperature.fromFahrenheit(32).roundedCelsius()).toBe(0)
  })

  it('considers two temperatures with the same fahrenheit value equal', () => {
    const a = Temperature.fromFahrenheit(50)
    const b = Temperature.fromCelsius(10)
    expect(a.equals(b)).toBe(true)
  })

  it('considers two different temperatures unequal', () => {
    const a = Temperature.fromFahrenheit(50)
    const b = Temperature.fromFahrenheit(51)
    expect(a.equals(b)).toBe(false)
  })
})
