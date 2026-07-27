import { describe, expect, it } from 'vitest'
import { City } from '../../domain/entities/City'
import { buildCityQuery, formatCityLabel } from './formatCityLabel'

describe('formatCityLabel', () => {
  it('joins name, state, and country when all are present', () => {
    const city = new City('Springfield', 'US', { latitude: 39.78, longitude: -89.65 }, 'IL')
    expect(formatCityLabel(city)).toBe('Springfield, IL, US')
  })

  it('omits the state when the city has none', () => {
    const city = new City('Paris', 'FR', { latitude: 48.85, longitude: 2.35 })
    expect(formatCityLabel(city)).toBe('Paris, FR')
  })
})

describe('buildCityQuery', () => {
  it('builds a comma-joined, disambiguated geocoding query', () => {
    const city = new City('Springfield', 'US', { latitude: 39.78, longitude: -89.65 }, 'IL')
    expect(buildCityQuery(city)).toBe('Springfield,IL,US')
  })

  it('omits the state segment when the city has none', () => {
    const city = new City('Paris', 'FR', { latitude: 48.85, longitude: 2.35 })
    expect(buildCityQuery(city)).toBe('Paris,FR')
  })
})
