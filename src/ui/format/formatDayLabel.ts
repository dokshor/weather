export function formatDayLabel(date: Date, dayIndex: number, todayLabel: string, locale: string): string {
  if (dayIndex === 0) {
    return todayLabel
  }
  // The date is a UTC midnight marker (see openWeatherMapMappers), so the
  // weekday must also be read in UTC or a negative-offset timezone would
  // roll it back to the previous day.
  return date.toLocaleDateString(locale, { weekday: 'long', timeZone: 'UTC' })
}
