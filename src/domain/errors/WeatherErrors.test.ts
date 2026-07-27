import { describe, expect, it } from 'vitest'
import { CityNotFoundError, InvalidSearchQueryError, MissingApiKeyError, WeatherServiceError } from './WeatherErrors'

describe('WeatherErrors', () => {
  it('InvalidSearchQueryError has a descriptive name and message', () => {
    const error = new InvalidSearchQueryError()
    expect(error.name).toBe('InvalidSearchQueryError')
    expect(error.message).toMatch(/must not be empty/i)
    expect(error).toBeInstanceOf(Error)
  })

  it('CityNotFoundError carries the original query', () => {
    const error = new CityNotFoundError('Atlantis')
    expect(error.name).toBe('CityNotFoundError')
    expect(error.query).toBe('Atlantis')
    expect(error.message).toContain('Atlantis')
  })

  it('WeatherServiceError carries an optional cause and status', () => {
    const cause = new Error('network down')
    const error = new WeatherServiceError('Weather service failed', { cause, status: 401 })
    expect(error.name).toBe('WeatherServiceError')
    expect(error.cause).toBe(cause)
    expect(error.status).toBe(401)
  })

  it('WeatherServiceError works with no options', () => {
    const error = new WeatherServiceError('boom')
    expect(error.cause).toBeUndefined()
    expect(error.status).toBeUndefined()
  })

  it('MissingApiKeyError has a descriptive name and message', () => {
    const error = new MissingApiKeyError()
    expect(error.name).toBe('MissingApiKeyError')
    expect(error.message).toMatch(/api key/i)
  })
})
