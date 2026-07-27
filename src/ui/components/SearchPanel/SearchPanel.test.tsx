import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '../../../test/test-utils'
import { SearchPanel } from './SearchPanel'

describe('SearchPanel', () => {
  it('calls onSearch with the entered city when the form is submitted', async () => {
    const user = userEvent.setup()
    const onSearch = vi.fn()
    renderWithIntl(<SearchPanel onSearch={onSearch} isSearching={false} onChangeApiKey={vi.fn()} />)

    await user.type(screen.getByPlaceholderText('Search by city'), 'Chicago')
    await user.keyboard('{Enter}')

    expect(onSearch).toHaveBeenCalledWith('Chicago')
  })

  it('disables the input while a search is in progress', () => {
    renderWithIntl(<SearchPanel onSearch={vi.fn()} isSearching onChangeApiKey={vi.fn()} />)
    expect(screen.getByPlaceholderText('Search by city')).toBeDisabled()
  })

  it('renders the disclaimer text', () => {
    renderWithIntl(<SearchPanel onSearch={vi.fn()} isSearching={false} onChangeApiKey={vi.fn()} />)
    expect(screen.getByText(/general informational purposes only/i)).toBeInTheDocument()
  })

  it('calls onChangeApiKey when "Change API key" is clicked', async () => {
    const user = userEvent.setup()
    const onChangeApiKey = vi.fn()
    renderWithIntl(<SearchPanel onSearch={vi.fn()} isSearching={false} onChangeApiKey={onChangeApiKey} />)

    await user.click(screen.getByRole('button', { name: 'Change API key' }))

    expect(onChangeApiKey).toHaveBeenCalledOnce()
  })

  it('renders in Spanish when that locale is active', () => {
    renderWithIntl(<SearchPanel onSearch={vi.fn()} isSearching={false} onChangeApiKey={vi.fn()} />, 'es')
    expect(screen.getByRole('heading', { name: 'Buscar' })).toBeInTheDocument()
  })
})
