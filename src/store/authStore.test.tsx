import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { Header } from '@/components/layout/Header'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/api/mockData'
import { useAuthStore } from './authStore'
import { useThemeStore } from './themeStore'

describe('existing auth and theme persistence', () => {
  it('persists the authenticated demo user and rehydrates it', async () => {
    let success = false
    await act(async () => {
      success = await useAuthStore.getState().login(DEMO_EMAIL, DEMO_PASSWORD)
    })

    expect(success).toBe(true)
    const savedAuth = localStorage.getItem('admin-auth')
    expect(savedAuth).toContain('admin-1')

    useAuthStore.persist.clearStorage()
    localStorage.setItem('admin-auth', savedAuth!)
    await act(async () => useAuthStore.persist.rehydrate())
    expect(useAuthStore.getState().user?.email).toBe(DEMO_EMAIL)
  })

  it('rejects invalid credentials and keeps the user signed out', async () => {
    let success = true
    await act(async () => {
      success = await useAuthStore.getState().login(DEMO_EMAIL, 'incorrect')
    })

    expect(success).toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().error).toBe('Invalid email or password')
  })

  it('toggles the theme and reapplies its persisted value after rehydration', async () => {
    const user = userEvent.setup()
    render(
      <MemoryRouter>
        <Header onMenuClick={() => {}} sidebarCollapsed={false} />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: 'Toggle theme' }))
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(document.documentElement).toHaveClass('dark')
    const savedTheme = localStorage.getItem('admin-theme')
    expect(savedTheme).toContain('dark')

    useThemeStore.persist.clearStorage()
    localStorage.setItem('admin-theme', savedTheme!)
    await act(async () => {
      await useThemeStore.persist.rehydrate()
    })
    expect(useThemeStore.getState().theme).toBe('dark')
    expect(document.documentElement).toHaveClass('dark')
  })
})
