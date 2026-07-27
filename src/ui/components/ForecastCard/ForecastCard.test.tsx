import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DailyForecast } from '../../../domain/entities/DailyForecast'
import { Temperature } from '../../../domain/entities/Temperature'
import { WeatherCondition } from '../../../domain/entities/WeatherCondition'
import { renderWithIntl } from '../../../test/test-utils'
import { ForecastCard } from './ForecastCard'

describe('ForecastCard', () => {
  it('renders the day label, temperature range, and icon description', () => {
    const forecast = new DailyForecast(
      new Date('2024-01-02T00:00:00.000Z'),
      Temperature.fromFahrenheit(69),
      Temperature.fromFahrenheit(81),
      new WeatherCondition('Clouds', 'scattered clouds', '03d'),
    )

    renderWithIntl(<ForecastCard forecast={forecast} dayIndex={1} unit="fahrenheit" />)

    expect(screen.getByText('Tuesday')).toBeInTheDocument()
    expect(screen.getByText('69°')).toBeInTheDocument()
    expect(screen.getByText('81°')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'scattered clouds' })).toBeInTheDocument()
  })

  it('labels the card "Today" when it is the first day', () => {
    const forecast = new DailyForecast(
      new Date('2024-01-01T00:00:00.000Z'),
      Temperature.fromFahrenheit(60),
      Temperature.fromFahrenheit(70),
      new WeatherCondition('Clear', 'clear sky', '01d'),
    )

    renderWithIntl(<ForecastCard forecast={forecast} dayIndex={0} unit="fahrenheit" />)

    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('formats the weekday and "today" label in French', () => {
    const today = new DailyForecast(
      new Date('2024-01-01T00:00:00.000Z'),
      Temperature.fromFahrenheit(60),
      Temperature.fromFahrenheit(70),
      new WeatherCondition('Clear', 'clear sky', '01d'),
    )
    const tuesday = new DailyForecast(
      new Date('2024-01-02T00:00:00.000Z'),
      Temperature.fromFahrenheit(69),
      Temperature.fromFahrenheit(81),
      new WeatherCondition('Clouds', 'scattered clouds', '03d'),
    )

    renderWithIntl(<ForecastCard forecast={today} dayIndex={0} unit="fahrenheit" />, 'fr')
    expect(screen.getByText("Aujourd'hui")).toBeInTheDocument()

    renderWithIntl(<ForecastCard forecast={tuesday} dayIndex={1} unit="fahrenheit" />, 'fr')
    expect(screen.getByText('mardi')).toBeInTheDocument()
  })
})
