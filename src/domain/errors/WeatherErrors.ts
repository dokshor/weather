export class InvalidSearchQueryError extends Error {
  constructor() {
    super('Search query must not be empty.')
    this.name = 'InvalidSearchQueryError'
  }
}

export class CityNotFoundError extends Error {
  readonly query: string

  constructor(query: string) {
    super(`No city found matching "${query}".`)
    this.name = 'CityNotFoundError'
    this.query = query
  }
}

export class MissingApiKeyError extends Error {
  constructor() {
    super('No OpenWeatherMap API key is configured.')
    this.name = 'MissingApiKeyError'
  }
}

export class WeatherServiceError extends Error {
  readonly cause?: unknown
  /** The HTTP status code, when the failure came from an HTTP response (e.g. 401 for a rejected API key). */
  readonly status?: number

  constructor(message: string, options?: { cause?: unknown; status?: number }) {
    super(message)
    this.name = 'WeatherServiceError'
    this.cause = options?.cause
    this.status = options?.status
  }
}
