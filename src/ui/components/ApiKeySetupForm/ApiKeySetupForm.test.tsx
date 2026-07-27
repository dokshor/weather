import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '../../../test/test-utils'
import { ApiKeySetupForm } from './ApiKeySetupForm'

describe('ApiKeySetupForm', () => {
  it('calls onSubmit with the entered key when the form is submitted', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()
    renderWithIntl(<ApiKeySetupForm onSubmit={onSubmit} onLanguageChange={vi.fn()} />)

    await user.type(screen.getByLabelText('OpenWeatherMap API key'), 'abc123')
    await user.click(screen.getByRole('button', { name: /save & continue/i }))

    expect(onSubmit).toHaveBeenCalledWith('abc123')
  })

  it('disables the submit button until something is typed', () => {
    renderWithIntl(<ApiKeySetupForm onSubmit={vi.fn()} onLanguageChange={vi.fn()} />)
    expect(screen.getByRole('button', { name: /save & continue/i })).toBeDisabled()
  })

  it('links out to the free OpenWeatherMap signup', () => {
    renderWithIntl(<ApiKeySetupForm onSubmit={vi.fn()} onLanguageChange={vi.fn()} />)
    const link = screen.getByRole('link', { name: /get a free one from openweathermap/i })
    expect(link).toHaveAttribute('href', 'https://openweathermap.org/appid')
  })

  it('renders a language switcher', () => {
    renderWithIntl(<ApiKeySetupForm onSubmit={vi.fn()} onLanguageChange={vi.fn()} />)
    expect(screen.getByRole('combobox', { name: 'Language' })).toBeInTheDocument()
  })

  it('calls onLanguageChange when a different language is selected', async () => {
    const user = userEvent.setup()
    const onLanguageChange = vi.fn()
    renderWithIntl(<ApiKeySetupForm onSubmit={vi.fn()} onLanguageChange={onLanguageChange} />)

    await user.selectOptions(screen.getByRole('combobox', { name: 'Language' }), 'es')

    expect(onLanguageChange).toHaveBeenCalledWith('es')
  })
})
