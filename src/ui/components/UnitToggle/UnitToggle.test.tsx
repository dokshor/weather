import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '../../../test/test-utils'
import { UnitToggle } from './UnitToggle'

describe('UnitToggle', () => {
  it('marks the current unit as pressed', () => {
    renderWithIntl(<UnitToggle unit="fahrenheit" onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: '°F' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '°C' })).toHaveAttribute('aria-pressed', 'false')
  })

  it('calls onChange with celsius when the °C button is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithIntl(<UnitToggle unit="fahrenheit" onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: '°C' }))

    expect(onChange).toHaveBeenCalledWith('celsius')
  })

  it('calls onChange with fahrenheit when the °F button is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderWithIntl(<UnitToggle unit="celsius" onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: '°F' }))

    expect(onChange).toHaveBeenCalledWith('fahrenheit')
  })
})
