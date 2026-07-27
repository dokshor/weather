import type { City } from '../../domain/entities/City'

/** Display label for a city suggestion, e.g. "Springfield, IL, US" or "Paris, FR". */
export function formatCityLabel(city: City): string {
  return [city.name, city.state, city.country].filter(Boolean).join(', ')
}

/**
 * A geocoding query precise enough to re-resolve the exact city the user
 * picked, not just the first match for its bare name (OpenWeatherMap's `q`
 * param accepts "city,state,country").
 */
export function buildCityQuery(city: City): string {
  return [city.name, city.state, city.country].filter(Boolean).join(',')
}
