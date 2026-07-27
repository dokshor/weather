import { describe, expect, it } from 'vitest'
import { formatDayLabel } from './formatDayLabel'

describe('formatDayLabel', () => {
  it('labels the first day with the given "today" label regardless of its date', () => {
    expect(formatDayLabel(new Date('2024-01-01T00:00:00.000Z'), 0, 'Today', 'en')).toBe('Today')
    expect(formatDayLabel(new Date('2024-01-01T00:00:00.000Z'), 0, 'Hoy', 'es')).toBe('Hoy')
  })

  it('labels subsequent days with their UTC weekday name in the given locale', () => {
    // 2024-01-02 is a Tuesday
    expect(formatDayLabel(new Date('2024-01-02T00:00:00.000Z'), 1, 'Today', 'en')).toBe('Tuesday')
    // 2024-01-03 is a Wednesday
    expect(formatDayLabel(new Date('2024-01-03T00:00:00.000Z'), 2, 'Today', 'en')).toBe('Wednesday')
  })

  it('formats the weekday name in French', () => {
    // 2024-01-02 is a Tuesday -> "mardi" in French
    expect(formatDayLabel(new Date('2024-01-02T00:00:00.000Z'), 1, "Aujourd'hui", 'fr')).toBe('mardi')
  })
})
