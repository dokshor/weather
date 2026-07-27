import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { City } from '../../../domain/entities/City'
import { CurrentWeather } from '../../../domain/entities/CurrentWeather'
import { DailyForecast } from '../../../domain/entities/DailyForecast'
import { Temperature } from '../../../domain/entities/Temperature'
import { WeatherCondition } from '../../../domain/entities/WeatherCondition'
import { WeatherForecast } from '../../../domain/entities/WeatherForecast'
import { renderWithIntl } from '../../../test/test-utils'
import type { WeatherSearchState } from '../../hooks/useWeatherSearch'
import { WeatherPanel } from './WeatherPanel'

function buildForecast(): WeatherForecast {
  const city = new City('Chicago', 'US', { latitude: 41.88, longitude: -87.63 })
  const current = new CurrentWeather(Temperature.fromFahrenheit(80), new WeatherCondition('Clear', 'clear sky', '01d'))
  const daily = [
    new DailyForecast(
      new Date('2024-01-01T00:00:00.000Z'),
      Temperature.fromFahrenheit(69),
      Temperature.fromFahrenheit(85),
      new WeatherCondition('Clouds', 'scattered clouds', '03d'),
    ),
  ]
  return new WeatherForecast(city, current, daily)
}

describe('WeatherPanel', () => {
  it('shows the empty prompt when idle', () => {
    renderWithIntl(<WeatherPanel state={{ status: 'idle' }} onLanguageChange={vi.fn()} />)
    expect(screen.getByText('Search for a city')).toBeInTheDocument()
  })

  it('shows a loading indicator with the query while loading', () => {
    renderWithIntl(
      <WeatherPanel state={{ status: 'loading', query: 'Chicago' } as WeatherSearchState} onLanguageChange={vi.fn()} />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Chicago')
  })

  it('shows the error message on failure', () => {
    renderWithIntl(
      <WeatherPanel state={{ status: 'error', message: 'City not found.' }} onLanguageChange={vi.fn()} />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('City not found.')
  })

  it('shows the current weather and forecast on success', () => {
    renderWithIntl(
      <WeatherPanel state={{ status: 'success', forecast: buildForecast() }} onLanguageChange={vi.fn()} />,
    )

    expect(screen.getByText('Chicago')).toBeInTheDocument()
    expect(screen.getByText('80°')).toBeInTheDocument()
    expect(screen.getByText('5-Day Forecast')).toBeInTheDocument()
    expect(screen.getByText('Today')).toBeInTheDocument()
  })

  it('always shows the disclaimer regardless of state', () => {
    renderWithIntl(<WeatherPanel state={{ status: 'idle' }} onLanguageChange={vi.fn()} />)
    expect(screen.getByText(/consult official government sources/i)).toBeInTheDocument()
  })

  it('converts displayed temperatures when the unit toggle is switched to Celsius', async () => {
    const user = userEvent.setup()
    renderWithIntl(
      <WeatherPanel state={{ status: 'success', forecast: buildForecast() }} onLanguageChange={vi.fn()} />,
    )

    expect(screen.getByText('80°')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '°C' }))

    expect(screen.queryByText('80°')).not.toBeInTheDocument()
    expect(screen.getByText('27°')).toBeInTheDocument() // current: 80°F
    expect(screen.getByText('21°')).toBeInTheDocument() // forecast low: 69°F
    expect(screen.getByText('29°')).toBeInTheDocument() // forecast high: 85°F
  })

  it('re-renders in the selected language when the locale changes', () => {
    renderWithIntl(<WeatherPanel state={{ status: 'idle' }} onLanguageChange={vi.fn()} />, 'es')
    expect(screen.getByText('Busca una ciudad')).toBeInTheDocument()
  })

  it('switches language via the language switcher', async () => {
    const user = userEvent.setup()
    const onLanguageChange = vi.fn()
    renderWithIntl(<WeatherPanel state={{ status: 'idle' }} onLanguageChange={onLanguageChange} />)

    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'fr')

    expect(onLanguageChange).toHaveBeenCalledWith('fr')
  })
})
