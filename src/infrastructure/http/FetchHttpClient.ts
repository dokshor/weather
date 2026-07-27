import { WeatherServiceError } from '../../domain/errors/WeatherErrors'
import type { HttpClient } from './HttpClient'

export class FetchHttpClient implements HttpClient {
  async getJson<T>(url: string): Promise<T> {
    let response: Response
    try {
      response = await fetch(url)
    } catch (error) {
      throw new WeatherServiceError('Unable to reach the weather service. Check your connection.', { cause: error })
    }

    if (!response.ok) {
      throw new WeatherServiceError(`Weather service responded with status ${response.status}.`, {
        status: response.status,
        cause: await safeReadBody(response),
      })
    }

    return (await response.json()) as T
  }
}

async function safeReadBody(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return undefined
  }
}
