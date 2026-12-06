import { act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_PREFERENCES, usePreferencesStore } from './preferencesStore'
import { STORAGE_WRITE_ERROR } from './persistence'
import { useAuthStore } from './authStore'
import { useThemeStore } from './themeStore'

describe('persistent preferences', () => {
  beforeEach(() => {
    localStorage.clear()
    usePreferencesStore.setState({ preferences: DEFAULT_PREFERENCES, persistenceError: null })
    usePreferencesStore.persist.clearStorage()
  })

  it('starts with defaults, saves valid preferences, and restores them', async () => {
    expect(usePreferencesStore.getState().preferences).toEqual(DEFAULT_PREFERENCES)
    const next = { ...DEFAULT_PREFERENCES, workspace: 'North Shop', currency: 'EUR' as const, orderEmails: false }
    expect(usePreferencesStore.getState().save(next)).toEqual({ ok: true, persisted: true })
    expect(JSON.parse(localStorage.getItem('orbinex-preferences')!).state.preferences).toEqual(next)

    await act(async () => usePreferencesStore.persist.rehydrate())
    expect(usePreferencesStore.getState().preferences).toEqual(next)
  })

  it('rejects invalid values without changing the saved state', () => {
    const result = usePreferencesStore.getState().save({ ...DEFAULT_PREFERENCES, currency: 'GBP' })
    expect(result).toMatchObject({ ok: false, persisted: false, reason: 'invalid-record' })
    expect(usePreferencesStore.getState().preferences).toEqual(DEFAULT_PREFERENCES)
  })

  it('resets preferences while preserving authentication and theme stores', () => {
    useAuthStore.setState({ user: { id: 'a', name: 'A', email: 'a@example.com', role: 'admin' } })
    useThemeStore.setState({ theme: 'dark' })
    usePreferencesStore.getState().save({ ...DEFAULT_PREFERENCES, workspace: 'Changed', currency: 'EUR' })
    expect(usePreferencesStore.getState().reset()).toEqual({ ok: true, persisted: true })
    expect(usePreferencesStore.getState().preferences).toEqual(DEFAULT_PREFERENCES)
    expect(useAuthStore.getState().user?.id).toBe('a')
    expect(useThemeStore.getState().theme).toBe('dark')
  })

  it('falls back to defaults for malformed and invalid persisted values', async () => {
    localStorage.setItem('orbinex-preferences', '{broken')
    await act(async () => usePreferencesStore.persist.rehydrate())
    expect(usePreferencesStore.getState().preferences).toEqual(DEFAULT_PREFERENCES)

    localStorage.setItem('orbinex-preferences', JSON.stringify({ version: 1, state: { preferences: { currency: 'GBP' } } }))
    await act(async () => usePreferencesStore.persist.rehydrate())
    expect(usePreferencesStore.getState().preferences).toEqual(DEFAULT_PREFERENCES)
    expect(usePreferencesStore.getState().persistenceError).toMatch(/invalid/i)
  })

  it('recovers from browser storage read failures without crashing', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
    try {
      await act(async () => usePreferencesStore.persist.rehydrate())
      expect(usePreferencesStore.getState().preferences).toEqual(DEFAULT_PREFERENCES)
      expect(usePreferencesStore.getState().persistenceError).toMatch(/could not be read/i)
    } finally {
      getItem.mockRestore()
    }
  })

  it('does not claim a successful save when browser storage writes fail', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
    try {
      const result = usePreferencesStore.getState().save({ ...DEFAULT_PREFERENCES, workspace: 'Unsaved' })
      expect(result).toMatchObject({ ok: false, persisted: false, reason: 'storage-unavailable' })
      expect(result).toMatchObject({ message: STORAGE_WRITE_ERROR })
      expect(usePreferencesStore.getState().persistenceError).toBe(STORAGE_WRITE_ERROR)
    } finally {
      setItem.mockRestore()
    }
  })
})
