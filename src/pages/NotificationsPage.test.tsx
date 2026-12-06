import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRouter } from '@/routes/AppRouter'
import { useAuthStore } from '@/store/authStore'
import { useNotificationStore } from '@/store/notificationStore'

function renderApp(path: string, authenticated = false) {
  window.history.replaceState({}, '', path)
  if (authenticated) {
    useAuthStore.setState({ user: { id: 'admin-1', name: 'Demo Admin', email: 'demo@admin.com', role: 'admin' } })
  }
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(<QueryClientProvider client={queryClient}><AppRouter /></QueryClientProvider>)
}

function getUnreadSummary(count: number) {
  return screen.getByText((_, element) =>
    element?.tagName === 'P' && element.textContent?.trim() === `${count} unread notifications`,
  )
}

describe('Notification Center routes and interactions', () => {
  beforeEach(() => window.history.replaceState({}, '', '/login'))

  it('keeps the notifications route protected', async () => {
    renderApp('/notifications')
    expect(await screen.findAllByRole('heading', { name: 'Sign in' })).not.toHaveLength(0)
  })

  it('shows all, unread, and read filters with empty and no-match states', async () => {
    const user = userEvent.setup()
    renderApp('/notifications', true)
    expect(await screen.findByRole('heading', { name: 'Notifications' })).toBeInTheDocument()
    expect(getUnreadSummary(3)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Unread (3)' })).toHaveAttribute('aria-pressed', 'false')

    await user.click(screen.getByRole('button', { name: 'Unread (3)' }))
    expect(screen.getByRole('button', { name: 'Unread (3)' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByRole('article')).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: 'Read (2)' }))
    expect(screen.getAllByRole('article')).toHaveLength(2)
    expect(screen.queryByText('New order received')).not.toBeInTheDocument()

    act(() => useNotificationStore.setState({ notifications: [] }))
    expect(await screen.findByText('No notifications yet.')).toBeInTheDocument()
  })

  it('opens from the header, updates the unread badge reactively, and marks individual or all read', async () => {
    const user = userEvent.setup()
    renderApp('/dashboard', true)
    const bell = screen.getByRole('button', { name: 'Notifications, 3 unread' })
    await user.click(bell)
    expect(await screen.findByRole('heading', { name: 'Notifications' })).toBeInTheDocument()

    const notification = screen.getByRole('heading', { name: 'New order received' }).closest('article')!
    await user.click(within(notification).getByRole('button', { name: 'Mark read' }))
    expect(getUnreadSummary(2)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Notifications, 2 unread' })).toBeInTheDocument()
    expect(await screen.findByText('Notification marked as read.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mark all as read' }))
    expect(getUnreadSummary(0)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument()
    expect(await screen.findByText('All notifications marked as read.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Unread (0)' }))
    expect(screen.getByText('You are all caught up.')).toBeInTheDocument()
  })

  it('confirms individual deletion, supports cancel, and persists the selected delete', async () => {
    const user = userEvent.setup()
    renderApp('/notifications', true)
    const title = 'Low stock alert'
    const article = screen.getByRole('heading', { name: title }).closest('article')!
    await user.click(within(article).getByRole('button', { name: `Delete notification: ${title}` }))
    expect(screen.getByRole('dialog', { name: 'Delete notification' })).toHaveTextContent(title)
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.getByText(title)).toBeInTheDocument()

    const currentArticle = screen.getByRole('heading', { name: title }).closest('article')!
    await user.click(within(currentArticle).getByRole('button', { name: `Delete notification: ${title}` }))
    await user.click(screen.getByRole('button', { name: /^Delete$/ }))
    expect(screen.queryByText(title)).not.toBeInTheDocument()
    expect(await screen.findByText('Notification deleted.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Notifications' })).toHaveFocus()
    expect(JSON.parse(localStorage.getItem('orbinex-notifications')!).state.records.some((item: { id: string }) => item.id === 'notification-stock-01')).toBe(false)
  })

  it('does not show success when saving a notification fails', async () => {
    const user = userEvent.setup()
    renderApp('/notifications', true)
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
    try {
      const article = screen.getByRole('heading', { name: 'New order received' }).closest('article')!
      await user.click(within(article).getByRole('button', { name: 'Mark read' }))
      expect(await screen.findByRole('alert')).toHaveTextContent(/could not be saved to browser storage/i)
      expect(screen.queryByText('Notification marked as read.')).not.toBeInTheDocument()
      expect(useNotificationStore.getState().notifications[0].read).toBe(true)
    } finally {
      setItem.mockRestore()
    }
  })
})
