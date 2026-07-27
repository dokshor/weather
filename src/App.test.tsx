import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, http } from 'msw'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { server } from './test/mocks/server'

const API_KEY_STORAGE_KEY = 'weatherApp:openWeatherMapApiKey'
const LANGUAGE_STORAGE_KEY = 'weatherApp:language'

function seedStoredApiKey() {
  window.localStorage.setItem(API_KEY_STORAGE_KEY, 'test-key')
}

describe('App (full stack integration through MSW fixtures)', () => {
  afterEach(() => {
    window.localStorage.clear()
  })

  describe('first run (no API key stored yet)', () => {
    it('shows the API key setup form instead of the weather app', () => {
      render(<App />)

      expect(screen.getByRole('heading', { name: /connect your openweathermap account/i })).toBeInTheDocument()
      expect(screen.queryByPlaceholderText('Search by city')).not.toBeInTheDocument()
    })

    it('persists the key and loads the app once one is submitted', async () => {
      const user = userEvent.setup()
      render(<App />)

      await user.type(screen.getByLabelText('OpenWeatherMap API key'), 'freshly-entered-key')
      await user.click(screen.getByRole('button', { name: /save & continue/i }))

      expect(await screen.findByText('Chicago', {}, { timeout: 3000 })).toBeInTheDocument()
      expect(window.localStorage.getItem(API_KEY_STORAGE_KEY)).toBe('freshly-entered-key')
    })

    it('lets the user switch language on the setup screen itself, and persists the choice', async () => {
      const user = userEvent.setup()
      render(<App />)

      await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es')

      expect(screen.getByRole('heading', { name: 'Conecta tu cuenta de OpenWeatherMap' })).toBeInTheDocument()
      expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('es')
    })
  })

  describe('once an API key is already stored', () => {
    beforeEach(() => {
      seedStoredApiKey()
    })

    it('loads the default city forecast on mount using the real DI-wired stack', async () => {
      render(<App />)

      expect(await screen.findByText('Chicago', {}, { timeout: 3000 })).toBeInTheDocument()
      expect(screen.getByText('80°')).toBeInTheDocument()
      expect(screen.getByText('5-Day Forecast')).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(5)
    })

    it('lets the user search for a different city and see the updated forecast', async () => {
      const user = userEvent.setup()
      render(<App />)
      await screen.findByText('Chicago', {}, { timeout: 3000 })

      server.use(
        http.get('https://api.openweathermap.org/geo/1.0/direct', () =>
          HttpResponse.json([{ name: 'Paris', country: 'FR', lat: 48.8566, lon: 2.3522 }]),
        ),
      )

      await user.type(screen.getByPlaceholderText('Search by city'), 'Paris')
      await user.keyboard('{Enter}')

      expect(await screen.findByText('Paris', {}, { timeout: 3000 })).toBeInTheDocument()
    })

    it('shows a friendly error when the city cannot be found', async () => {
      const user = userEvent.setup()
      server.use(http.get('https://api.openweathermap.org/geo/1.0/direct', () => HttpResponse.json([])))

      render(<App />)
      await screen.findByRole('alert', {}, { timeout: 3000 })

      await user.type(screen.getByPlaceholderText('Search by city'), 'Atlantis')
      await user.keyboard('{Enter}')

      expect(await screen.findByText(/We couldn't find "Atlantis"/i)).toBeInTheDocument()
    })

    it('shows autocomplete suggestions after 3 characters and loads the forecast for the one selected', async () => {
      const user = userEvent.setup()
      render(<App />)
      await screen.findByText('Chicago', {}, { timeout: 3000 })

      server.use(
        http.get('https://api.openweathermap.org/geo/1.0/direct', () =>
          HttpResponse.json([{ name: 'Springfield', country: 'US', state: 'IL', lat: 39.78, lon: -89.65 }]),
        ),
      )

      const input = screen.getByPlaceholderText('Search by city')
      await user.type(input, 'Sp')
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()

      await user.type(input, 'r')
      const option = await screen.findByRole('option', { name: 'Springfield, IL, US' }, { timeout: 3000 })

      await user.click(option)

      expect(input).toHaveValue('Springfield, IL, US')
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
      expect(await screen.findByText('Springfield', {}, { timeout: 3000 })).toBeInTheDocument()
    })

    it('returns to the setup form and forgets the key when "Change API key" is clicked', async () => {
      const user = userEvent.setup()
      render(<App />)
      await screen.findByText('Chicago', {}, { timeout: 3000 })

      await user.click(screen.getByRole('button', { name: 'Change API key' }))

      expect(screen.getByRole('heading', { name: /connect your openweathermap account/i })).toBeInTheDocument()
      expect(window.localStorage.getItem(API_KEY_STORAGE_KEY)).toBeNull()
    })

    it('lets the user switch language while the weather app is showing, and persists the choice', async () => {
      const user = userEvent.setup()
      render(<App />)
      await screen.findByText('Chicago', {}, { timeout: 3000 })

      await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'fr')

      expect(screen.getByRole('heading', { name: 'Météo' })).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Rechercher' })).toBeInTheDocument()
      expect(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('fr')
    })

    it('remembers a previously chosen language across a fresh App mount', async () => {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, 'es')
      render(<App />)

      expect(await screen.findByText('Chicago', {}, { timeout: 3000 })).toBeInTheDocument()
      expect(screen.getByRole('heading', { name: 'Clima' })).toBeInTheDocument()
    })
  })
})
