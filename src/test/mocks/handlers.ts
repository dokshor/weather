import { HttpResponse, http } from 'msw'
import {
  currentWeatherResponseFixture,
  forecastResponseFixture,
  geocodingResponseFixture,
} from '../fixtures/openWeatherMapFixtures'

export const handlers = [
  http.get('https://api.openweathermap.org/geo/1.0/direct', () => HttpResponse.json(geocodingResponseFixture)),
  http.get('https://api.openweathermap.org/data/2.5/weather', () => HttpResponse.json(currentWeatherResponseFixture)),
  http.get('https://api.openweathermap.org/data/2.5/forecast', () => HttpResponse.json(forecastResponseFixture)),
]
