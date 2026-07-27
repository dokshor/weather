import { HttpResponse, http } from 'msw'
import { describe, expect, it } from 'vitest'
import { server } from '../../test/mocks/server'
import { WeatherServiceError } from '../../domain/errors/WeatherErrors'
import { FetchHttpClient } from './FetchHttpClient'

const TEST_URL = 'https://example.test/resource'

describe('FetchHttpClient', () => {
  it('returns the parsed JSON body on a successful response', async () => {
    server.use(http.get(TEST_URL, () => HttpResponse.json({ hello: 'world' })))

    const client = new FetchHttpClient()
    await expect(client.getJson(TEST_URL)).resolves.toEqual({ hello: 'world' })
  })

  it('throws a WeatherServiceError carrying the HTTP status when the response is not ok', async () => {
    server.use(http.get(TEST_URL, () => HttpResponse.json({ message: 'invalid key' }, { status: 401 })))

    const client = new FetchHttpClient()
    const error: unknown = await client.getJson(TEST_URL).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(WeatherServiceError)
    expect((error as WeatherServiceError).status).toBe(401)
    expect((error as WeatherServiceError).message).toBe('Weather service responded with status 401.')
  })

  it('throws a WeatherServiceError when the network request itself fails', async () => {
    server.use(http.get(TEST_URL, () => HttpResponse.error()))

    const client = new FetchHttpClient()
    await expect(client.getJson(TEST_URL)).rejects.toBeInstanceOf(WeatherServiceError)
  })
})
