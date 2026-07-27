import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  createMockApiKeyStore,
  createMockSearchCitySuggestions,
  createMockSearchCityWeather,
  renderWithDependencies,
} from '../../../test/test-utils'
import { ApiKeyGate } from './ApiKeyGate'

function renderGate(initialApiKey: string | null, onLanguageChange = vi.fn()) {
  const apiKeyStore = createMockApiKeyStore(initialApiKey)
  renderWithDependencies(<ApiKeyGate onLanguageChange={onLanguageChange} />, {
    searchCityWeather: createMockSearchCityWeather(),
    searchCitySuggestions: createMockSearchCitySuggestions(),
    apiKeyStore,
  })
  return { apiKeyStore }
}

describe('ApiKeyGate', () => {
  it('shows the setup form when no API key is stored', () => {
    renderGate(null)
    expect(screen.getByRole('heading', { name: /connect your openweathermap account/i })).toBeInTheDocument()
  })

  it('renders the weather app once a key is already stored', () => {
    renderGate('existing-key')
    expect(screen.getByRole('heading', { name: 'Search' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Weather' })).toBeInTheDocument()
  })

  it('switches from the setup form to the weather app after submitting a key', async () => {
    const user = userEvent.setup()
    renderGate(null)

    await user.type(screen.getByLabelText('OpenWeatherMap API key'), 'abc123')
    await user.click(screen.getByRole('button', { name: /save & continue/i }))

    expect(screen.getByRole('heading', { name: 'Search' })).toBeInTheDocument()
  })

  it('switches back to the setup form after "Change API key" is clicked', async () => {
    const user = userEvent.setup()
    renderGate('existing-key')

    await user.click(screen.getByRole('button', { name: 'Change API key' }))

    expect(screen.getByRole('heading', { name: /connect your openweathermap account/i })).toBeInTheDocument()
  })

  it('forwards onLanguageChange to the language switcher on the setup form', async () => {
    const user = userEvent.setup()
    const onLanguageChange = vi.fn()
    renderGate(null, onLanguageChange)

    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'fr')

    expect(onLanguageChange).toHaveBeenCalledWith('fr')
  })
})
