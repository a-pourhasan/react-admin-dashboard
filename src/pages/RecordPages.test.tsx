import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ProductsPage } from './ProductsPage'
import { UsersPage } from './UsersPage'
import { OrdersPage } from './OrdersPage'
import { DEFAULT_PREFERENCES, usePreferencesStore } from '@/store/preferencesStore'
import { useUsersStore } from '@/store/usersStore'

describe('record-management page integration', () => {
  it('filters, sorts, paginates users and deletes the selected stable record', async () => {
    const user = userEvent.setup()
    render(<UsersPage />)
    const search = screen.getByLabelText('Search users')
    await user.type(search, 'acme.io')
    await user.selectOptions(screen.getByLabelText('Status'), 'active')
    expect(screen.getByText('8 records')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^User$/ }))
    await user.selectOptions(screen.getByLabelText('Rows per page'), '5')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    const table = screen.getByRole('table', { name: 'Users' })
    expect(within(table).getByText('Sarah Chen')).toBeInTheDocument()
    await user.click(within(table).getByRole('button', { name: 'Delete Sarah Chen' }))
    expect(screen.getByRole('dialog', { name: 'Delete user' })).toHaveTextContent('Sarah Chen')
    await user.click(screen.getByRole('button', { name: /^Delete$/ }))
    expect(await screen.findByRole('status')).toHaveTextContent('User removed from saved demo records.')
    expect(useUsersStore.getState().getById('1')).toBeUndefined()
    expect(JSON.parse(localStorage.getItem('orbinex-users')!).state.records.some((record: { id: string }) => record.id === '1')).toBe(false)
  })

  it('keeps the product card grid while sharing search, category, status, sorting, and currency controls', async () => {
    const user = userEvent.setup()
    render(<ProductsPage />)
    expect(screen.getByRole('heading', { name: 'Wireless Headphones' })).toBeInTheDocument()
    await user.selectOptions(screen.getByLabelText('Category'), 'Electronics')
    await user.selectOptions(screen.getByLabelText('Status'), 'in_stock')
    await user.selectOptions(screen.getByLabelText('Sort by'), 'price:desc')
    expect(screen.getByText('4 records')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Webcam 4K' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Standing Desk' })).not.toBeInTheDocument()

    act(() => usePreferencesStore.getState().save({ ...DEFAULT_PREFERENCES, currency: 'EUR' }))
    expect(screen.getByText('€173.88')).toBeInTheDocument()
    expect(usePreferencesStore.getState().preferences.currency).toBe('EUR')
    expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument()
  })

  it('uses persisted orders with shared search, payment, fulfillment, sorting, and reactive currency', async () => {
    const user = userEvent.setup()
    render(<OrdersPage />)
    await user.type(screen.getByLabelText('Search orders'), 'ORD-1042')
    await user.selectOptions(screen.getByLabelText('Payment'), 'paid')
    await user.selectOptions(screen.getByLabelText('Fulfillment'), 'fulfilled')
    expect(screen.getByText('1 record')).toBeInTheDocument()
    const table = screen.getByRole('table', { name: 'Orders' })
    expect(within(table).getByText('ORD-1042')).toBeInTheDocument()
    expect(within(table).getByText('fulfilled')).toBeInTheDocument()
    await user.click(within(table).getByRole('button', { name: /Total/ }))
    expect(within(table).getByRole('columnheader', { name: /Total/ })).toHaveAttribute('aria-sort', 'ascending')
    act(() => usePreferencesStore.getState().save({ ...DEFAULT_PREFERENCES, currency: 'EUR' }))
    expect(within(table).getByText('€439.76')).toBeInTheDocument()
  })

  it('distinguishes an empty saved collection from a filter with no matches', async () => {
    act(() => { useUsersStore.setState({ records: [] }) })
    const { rerender } = render(<UsersPage />)
    expect(screen.getByText('No users available.')).toBeInTheDocument()
    act(() => useUsersStore.setState({ records: [{ id: 'x', name: 'Test', email: 'test@demo.io', role: 'viewer', status: 'active', joinedAt: '2025-01-01', avatar: 'T' }] }))
    rerender(<UsersPage />)
    fireEvent.change(screen.getByLabelText('Search users'), { target: { value: 'missing' } })
    expect(await screen.findByText('No users match these filters.')).toBeInTheDocument()
  })
})
