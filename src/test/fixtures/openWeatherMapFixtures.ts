import type {
  CurrentWeatherResponseDto,
  ForecastListItemDto,
  ForecastResponseDto,
  GeocodingResultDto,
} from '../../infrastructure/weather/openWeatherMapDtos'

export const geocodingResponseFixture: GeocodingResultDto[] = [
  { name: 'Chicago', country: 'US', lat: 41.8781, lon: -87.6298 },
]

export const currentWeatherResponseFixture: CurrentWeatherResponseDto = {
  main: { temp: 80.4 },
  weather: [{ main: 'Clear', description: 'clear sky', icon: '01d' }],
}

const REFERENCE_EPOCH_SECONDS = Date.UTC(2024, 0, 1, 0, 0, 0) / 1000
const DAYS_OF_DATA = 6
const SLOTS_PER_DAY = 8
const SECONDS_PER_SLOT = 3 * 3600

function hourlyTempOffset(hour: number): number {
  return Math.round(10 * Math.sin(((hour - 6) / 24) * Math.PI * 2))
}

function buildForecastList(): ForecastListItemDto[] {
  const items: ForecastListItemDto[] = []
  for (let day = 0; day < DAYS_OF_DATA; day += 1) {
    for (let slot = 0; slot < SLOTS_PER_DAY; slot += 1) {
      const hour = (slot * 3) % 24
      const dt = REFERENCE_EPOCH_SECONDS + day * 86400 + slot * SECONDS_PER_SLOT
      const baseTemp = 60 + day * 2 + hourlyTempOffset(hour)
      items.push({
        dt,
        main: { temp: baseTemp, temp_min: baseTemp - 3, temp_max: baseTemp + 3 },
        weather: [{ main: 'Clouds', description: 'scattered clouds', icon: hour === 12 ? '02d' : '03d' }],
      })
    }
  }
  return items
}

export const forecastResponseFixture: ForecastResponseDto = {
  list: buildForecastList(),
}
