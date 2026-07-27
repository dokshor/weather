export interface GeocodingResultDto {
  name: string
  country: string
  lat: number
  lon: number
  state?: string
}

export interface WeatherConditionDto {
  main: string
  description: string
  icon: string
}

export interface CurrentWeatherResponseDto {
  main: {
    temp: number
  }
  weather: WeatherConditionDto[]
}

export interface ForecastListItemDto {
  dt: number
  main: {
    temp: number
    temp_min: number
    temp_max: number
  }
  weather: WeatherConditionDto[]
}

export interface ForecastResponseDto {
  list: ForecastListItemDto[]
}
