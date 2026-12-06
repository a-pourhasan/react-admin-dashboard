import { act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { notifications } from '@/api/mockData'
import { selectUnreadNotificationCount, useNotificationStore } from './notificationStore'
import { STORAGE_WRITE_ERROR } from './persistence'

describe('persistent notification store', () => {
  beforeEach(() => {
    localStorage.clear()
    useNotificationStore.setState({ notifications, persistenceError: null })
    useNotificationStore.persist.clearStorage()
  })

  it('initializes seeded notifications with stable IDs and a reactive unread count', () => {
    const state = useNotificationStore.getState()
    expect(state.notifications).toEqual(notifications)
    expect(new Set(state.notifications.map(({ id }) => id)).size).toBe(notifications.length)
    expect(selectUnreadNotificationCount(state)).toBe(3)
  })

  it('marks notifications read and unread and marks all read', () => {
    const firstUnread = notifications.find((item) => !item.read)!
    expect(useNotificationStore.getState().markAsRead(firstUnread.id)).toEqual({ ok: true, persisted: true })
    expect(useNotificationStore.getState().notifications.find(({ id }) => id === firstUnread.id)?.read).toBe(true)
    expect(selectUnreadNotificationCount(useNotificationStore.getState())).toBe(2)
    expect(useNotificationStore.getState().markAsUnread(firstUnread.id)).toEqual({ ok: true, persisted: true })
    expect(selectUnreadNotificationCount(useNotificationStore.getState())).toBe(3)
    expect(useNotificationStore.getState().markAllAsRead()).toEqual({ ok: true, persisted: true })
    expect(selectUnreadNotificationCount(useNotificationStore.getState())).toBe(0)
    expect(JSON.parse(localStorage.getItem('orbinex-notifications')!).state.records.every((item: { read: boolean }) => item.read)).toBe(true)
  })

  it('deletes only the requested notification and reports missing IDs', () => {
    const result = useNotificationStore.getState().deleteNotification(notifications[0].id)
    expect(result).toEqual({ ok: true, persisted: true })
    expect(useNotificationStore.getState().notifications.map(({ id }) => id)).toEqual(notifications.slice(1).map(({ id }) => id))
    expect(useNotificationStore.getState().deleteNotification('missing')).toMatchObject({ ok: false, reason: 'not-found' })
  })

  it('persists changes and rehydrates them, including an intentionally empty collection', async () => {
    useNotificationStore.getState().markAsRead(notifications[0].id)
    await act(async () => useNotificationStore.persist.rehydrate())
    expect(useNotificationStore.getState().notifications[0].read).toBe(true)

    for (const notification of [...useNotificationStore.getState().notifications]) {
      useNotificationStore.getState().deleteNotification(notification.id)
    }
    expect(useNotificationStore.getState().notifications).toEqual([])
    await act(async () => useNotificationStore.persist.rehydrate())
    expect(useNotificationStore.getState().notifications).toEqual([])
    expect(JSON.parse(localStorage.getItem('orbinex-notifications')!).state.records).toEqual([])
  })

  it('falls back safely for malformed and invalid saved notifications', async () => {
    localStorage.setItem('orbinex-notifications', '{malformed')
    await act(async () => useNotificationStore.persist.rehydrate())
    expect(useNotificationStore.getState().notifications).toEqual(notifications)
    expect(useNotificationStore.getState().persistenceError).toMatch(/could not be read/i)

    localStorage.setItem('orbinex-notifications', JSON.stringify({
      version: 1, state: { records: [{ ...notifications[0], category: 'security' }] },
    }))
    await act(async () => useNotificationStore.persist.rehydrate())
    expect(useNotificationStore.getState().notifications).toEqual(notifications)
    expect(useNotificationStore.getState().persistenceError).toMatch(/invalid/i)
  })

  it('recovers from unavailable browser storage during hydration', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('denied') })
    try {
      await act(async () => useNotificationStore.persist.rehydrate())
      expect(useNotificationStore.getState().notifications).toEqual(notifications)
      expect(useNotificationStore.getState().persistenceError).toMatch(/could not be read/i)
    } finally {
      getItem.mockRestore()
    }
  })

  it('reports unavailable storage without claiming persistence succeeded', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('denied') })
    try {
      const result = useNotificationStore.getState().markAsRead(notifications[0].id)
      expect(result).toEqual({ ok: false, persisted: false, reason: 'storage-unavailable', message: STORAGE_WRITE_ERROR })
      expect(useNotificationStore.getState().persistenceError).toBe(STORAGE_WRITE_ERROR)
      expect(useNotificationStore.getState().notifications[0].read).toBe(true)
    } finally {
      setItem.mockRestore()
    }
  })
})
