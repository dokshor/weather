const OPEN_WEATHER_ICON_TO_WEATHER_ICONS_CLASS: Record<string, string> = {
  '01d': 'wi-day-sunny',
  '01n': 'wi-night-clear',
  '02d': 'wi-day-cloudy',
  '02n': 'wi-night-alt-cloudy',
  '03d': 'wi-cloud',
  '03n': 'wi-cloud',
  '04d': 'wi-cloudy',
  '04n': 'wi-cloudy',
  '09d': 'wi-day-showers',
  '09n': 'wi-night-alt-showers',
  '10d': 'wi-day-rain',
  '10n': 'wi-night-alt-rain',
  '11d': 'wi-day-thunderstorm',
  '11n': 'wi-night-alt-thunderstorm',
  '13d': 'wi-day-snow',
  '13n': 'wi-night-alt-snow',
  '50d': 'wi-day-fog',
  '50n': 'wi-night-fog',
}

const FALLBACK_ICON_CLASS = 'wi-na'

export function getWeatherIconClass(iconCode: string): string {
  return OPEN_WEATHER_ICON_TO_WEATHER_ICONS_CLASS[iconCode] ?? FALLBACK_ICON_CLASS
}
