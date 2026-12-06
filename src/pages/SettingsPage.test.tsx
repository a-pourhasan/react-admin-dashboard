import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SettingsPage } from './SettingsPage'
import { usePreferencesStore } from '@/store/preferencesStore'
import { useCurrency } from '@/hooks/useCurrency'

function CurrencyProbe() {
  const currency = useCurrency()
  return <output data-testid="converted">{currency.format(100)}</output>
}

describe('SettingsPage', () => {
  it('loads saved preferences and saves valid workspace and notification settings', async () => {
    usePreferencesStore.getState().save({
      ...usePreferencesStore.getState().preferences,
      workspace: 'Saved Workspace', currency: 'EUR', orderEmails: false,
    })
    render(<SettingsPage />)
    expect(screen.getByLabelText('Workspace name')).toHaveValue('Saved Workspace')
    expect(screen.getByLabelText('Display currency')).toHaveValue('EUR')
    expect(screen.getByLabelText('Order email updates')).not.toBeChecked()

    fireEvent.change(screen.getByLabelText('Workspace name'), { target: { value: 'New Workspace' } })
    fireEvent.click(screen.getByLabelText('Weekly report'))
    fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }))
    await screen.findByText('Preferences saved in this browser.')
    expect(usePreferencesStore.getState().preferences).toMatchObject({ workspace: 'New Workspace', weeklySummary: false })
  })

  it('rejects invalid values, does not announce success, and can reset preferences', async () => {
    render(<SettingsPage />)
    fireEvent.change(screen.getByLabelText('Workspace name'), { target: { value: 'x' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }))
    expect(await screen.findByText(/at least 2 characters/i)).toBeInTheDocument()
    expect(screen.queryByText('Preferences saved in this browser.')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Reset preferences' }))
    await screen.findByText('Preferences restored to defaults.')
    expect(usePreferencesStore.getState().preferences.workspace).toBe('Orbinex Workspace')
  })

  it('reactively updates currency displays and reports failed persistence without false success', async () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
    try {
      render(<><SettingsPage /><CurrencyProbe /></>)
      expect(screen.getByTestId('converted')).toHaveTextContent('$100.00')
      fireEvent.change(screen.getByLabelText('Display currency'), { target: { value: 'EUR' } })
      fireEvent.click(screen.getByRole('button', { name: 'Save preferences' }))
      await waitFor(() => expect(screen.getByTestId('converted')).toHaveTextContent('€92.00'))
      expect(await screen.findByRole('alert')).toHaveTextContent(/could not be saved to browser storage/i)
      expect(screen.queryByText('Preferences saved in this browser.')).not.toBeInTheDocument()
    } finally {
      setItem.mockRestore()
    }
  })
})
