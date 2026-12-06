import { render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRouter } from './AppRouter'

function renderRouter() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <AppRouter />
    </QueryClientProvider>,
  )
}

describe('application routes and demo authentication', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/login')
  })

  it('renders the existing sign-in route', async () => {
    renderRouter()
    expect(await screen.findAllByRole('heading', { name: 'Sign in' })).not.toHaveLength(0)
  })

  it('redirects protected dashboard routes to login for a guest', async () => {
    window.history.replaceState({}, '', '/dashboard')
    renderRouter()
    expect(await screen.findAllByRole('heading', { name: 'Sign in' })).not.toHaveLength(0)
  })

  it('accepts the existing demo credentials and logs out through the current UI', async () => {
    const user = userEvent.setup()
    renderRouter()

    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'Dashboard' }, { timeout: 5_000 })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Logout' }))
    expect(await screen.findAllByRole('heading', { name: 'Sign in' })).not.toHaveLength(0)
  })

  it('shows the existing invalid-credentials message', async () => {
    const user = userEvent.setup()
    renderRouter()

    await user.clear(screen.getByLabelText('Password'))
    await user.type(screen.getByLabelText('Password'), 'wrongpass')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
  })
})
