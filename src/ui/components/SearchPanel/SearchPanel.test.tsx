import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { City } from '../../../domain/entities/City'
import { renderWithIntl } from '../../../test/test-utils'
import { SearchPanel } from './SearchPanel'
import type { SearchPanelProps } from './SearchPanel'

const springfieldIL = new City('Springfield', 'US', { latitude: 39.78, longitude: -89.65 }, 'IL')
const springfieldMO = new City('Springfield', 'US', { latitude: 37.21, longitude: -93.29 }, 'MO')

function defaultProps(overrides: Partial<SearchPanelProps> = {}): SearchPanelProps {
  return {
    onSearch: vi.fn(),
    isSearching: false,
    onChangeApiKey: vi.fn(),
    onQueryChange: vi.fn(),
    suggestions: [],
    suggestionsStatus: 'idle',
    onSelectCity: vi.fn(),
    ...overrides,
  }
}

describe('SearchPanel', () => {
  it('calls onSearch with the entered city when the form is submitted', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    renderWithIntl(<SearchPanel {...defaultProps({ onSearch })} />)

    await user.type(screen.getByPlaceholderText('Search by city'), 'Chicago')
    await user.keyboard('{Enter}')

    expect(onSearch).toHaveBeenCalledWith('Chicago')
  })

  it('disables the input while a search is in progress', () => {
    renderWithIntl(<SearchPanel {...defaultProps({ isSearching: true })} />)
    expect(screen.getByPlaceholderText('Search by city')).toBeDisabled()
  })

  it('renders the disclaimer text', () => {
    renderWithIntl(<SearchPanel {...defaultProps()} />)
    expect(screen.getByText(/general informational purposes only/i)).toBeInTheDocument()
  })

  it('calls onChangeApiKey when "Change API key" is clicked', async () => {
    const user = userEvent.setup()
    const onChangeApiKey = vi.fn()
    renderWithIntl(<SearchPanel {...defaultProps({ onChangeApiKey })} />)

    await user.click(screen.getByRole('button', { name: 'Change API key' }))

    expect(onChangeApiKey).toHaveBeenCalledOnce()
  })

  it('renders in Spanish when that locale is active', () => {
    renderWithIntl(<SearchPanel {...defaultProps()} />, 'es')
    expect(screen.getByRole('heading', { name: 'Buscar' })).toBeInTheDocument()
  })

  describe('autocomplete', () => {
    it('calls onQueryChange on every keystroke, raw and undebounced (debouncing is the hook\'s job)', async () => {
      const user = userEvent.setup()
      const onQueryChange = vi.fn()
      renderWithIntl(<SearchPanel {...defaultProps({ onQueryChange })} />)

      await user.type(screen.getByPlaceholderText('Search by city'), 'Spr')

      expect(onQueryChange).toHaveBeenCalledTimes(3)
      expect(onQueryChange).toHaveBeenLastCalledWith('Spr')
    })

    it('shows a loading message in the dropdown while suggestions are loading', async () => {
      const user = userEvent.setup()
      renderWithIntl(<SearchPanel {...defaultProps({ suggestionsStatus: 'loading' })} />)

      await user.click(screen.getByPlaceholderText('Search by city'))

      expect(screen.getByRole('listbox')).toHaveTextContent('Searching…')
    })

    it('shows a "no matching cities" message when the search resolved to zero results', async () => {
      const user = userEvent.setup()
      renderWithIntl(<SearchPanel {...defaultProps({ suggestionsStatus: 'success', suggestions: [] })} />)

      await user.click(screen.getByPlaceholderText('Search by city'))

      expect(screen.getByRole('listbox')).toHaveTextContent('No matching cities')
    })

    it('lists formatted city suggestions, disambiguated by state/country', async () => {
      const user = userEvent.setup()
      renderWithIntl(
        <SearchPanel {...defaultProps({ suggestionsStatus: 'success', suggestions: [springfieldIL, springfieldMO] })} />,
      )

      await user.click(screen.getByPlaceholderText('Search by city'))

      const options = screen.getAllByRole('option')
      expect(options).toHaveLength(2)
      expect(options[0]).toHaveTextContent('Springfield, IL, US')
      expect(options[1]).toHaveTextContent('Springfield, MO, US')
    })

    it('selects a suggestion on click: calls onSelectCity, fills the input, and closes the dropdown', async () => {
      const user = userEvent.setup()
      const onSelectCity = vi.fn()
      const onSearch = vi.fn()
      renderWithIntl(
        <SearchPanel
          {...defaultProps({
            onSelectCity,
            onSearch,
            suggestionsStatus: 'success',
            suggestions: [springfieldIL, springfieldMO],
          })}
        />,
      )

      const input = screen.getByPlaceholderText('Search by city')
      await user.click(input)
      await user.click(screen.getByRole('option', { name: 'Springfield, MO, US' }))

      expect(onSelectCity).toHaveBeenCalledWith(springfieldMO)
      expect(onSearch).not.toHaveBeenCalled()
      expect(input).toHaveValue('Springfield, MO, US')
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })

    it('selects the highlighted suggestion with ArrowDown + Enter, instead of submitting raw text', async () => {
      const user = userEvent.setup()
      const onSelectCity = vi.fn()
      const onSearch = vi.fn()
      renderWithIntl(
        <SearchPanel
          {...defaultProps({
            onSelectCity,
            onSearch,
            suggestionsStatus: 'success',
            suggestions: [springfieldIL, springfieldMO],
          })}
        />,
      )

      const input = screen.getByPlaceholderText('Search by city')
      await user.click(input)
      await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')

      expect(onSelectCity).toHaveBeenCalledWith(springfieldMO)
      expect(onSearch).not.toHaveBeenCalled()
    })

    it('closes the dropdown on Escape without selecting anything', async () => {
      const user = userEvent.setup()
      renderWithIntl(
        <SearchPanel {...defaultProps({ suggestionsStatus: 'success', suggestions: [springfieldIL] })} />,
      )

      const input = screen.getByPlaceholderText('Search by city')
      await user.click(input)
      expect(screen.getByRole('listbox')).toBeInTheDocument()

      await user.keyboard('{Escape}')

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })

    it('does not show a dropdown at all while status is idle (query too short)', async () => {
      const user = userEvent.setup()
      renderWithIntl(<SearchPanel {...defaultProps({ suggestionsStatus: 'idle' })} />)

      await user.click(screen.getByPlaceholderText('Search by city'))

      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })
  })
})
