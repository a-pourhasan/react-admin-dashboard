import { act } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { orders, products, users } from '@/api/mockData'
import { LEGACY_ORDER_STATUS_MAPPING, useOrdersStore } from './ordersStore'
import { STORAGE_WRITE_ERROR } from './persistence'
import { useProductsStore } from './productsStore'
import { useUsersStore } from './usersStore'

describe('persisted business stores', () => {
  beforeEach(() => {
    localStorage.clear()
    useUsersStore.setState({ records: users, persistenceError: null })
    useProductsStore.setState({ records: products, persistenceError: null })
    useOrdersStore.setState({ records: orders, persistenceError: null })
    useUsersStore.persist.clearStorage()
    useProductsStore.persist.clearStorage()
    useOrdersStore.persist.clearStorage()
  })

  it('loads stable seeded records and allows an empty collection to persist', async () => {
    expect(useUsersStore.getState().records.map(({ id }) => id)).toEqual(users.map(({ id }) => id))
    expect(useProductsStore.getState().records.map(({ id }) => id)).toEqual(products.map(({ id }) => id))
    expect(useOrdersStore.getState().records.map(({ id }) => id)).toEqual(orders.map(({ id }) => id))

    for (const user of [...useUsersStore.getState().records]) {
      expect(useUsersStore.getState().remove(user.id)).toEqual({ ok: true, persisted: true })
    }
    expect(useUsersStore.getState().records).toEqual([])

    await act(async () => useUsersStore.persist.rehydrate())
    expect(useUsersStore.getState().records).toEqual([])
    expect(JSON.parse(localStorage.getItem('orbinex-users')!).state.records).toEqual([])
  })

  it('creates, updates, finds, and deletes users immutably with stable identifiers', () => {
    const originalRecords = useUsersStore.getState().records
    const created = useUsersStore.getState().create({
      name: 'Taylor Green',
      email: 'taylor@example.com',
      role: 'viewer',
      status: 'pending',
      joinedAt: '2026-01-10',
      avatar: 'TG',
    })

    expect(created).toEqual({ ok: true, persisted: true })
    const createdUser = useUsersStore.getState().records[0]
    expect(createdUser.id).toMatch(/^user-/)
    expect(useUsersStore.getState().getById(createdUser.id)).toEqual(createdUser)
    expect(originalRecords).toHaveLength(users.length)

    const previousUser = createdUser
    expect(
      useUsersStore.getState().update(createdUser.id, {
        ...createdUser,
        name: 'Taylor Updated',
      }),
    ).toEqual({ ok: true, persisted: true })
    expect(useUsersStore.getState().getById(createdUser.id)?.name).toBe('Taylor Updated')
    expect(previousUser.name).toBe('Taylor Green')
    expect(useUsersStore.getState().remove(createdUser.id)).toEqual({ ok: true, persisted: true })
    expect(useUsersStore.getState().getById(createdUser.id)).toBeUndefined()
    expect(useUsersStore.getState().remove(createdUser.id)).toMatchObject({ reason: 'not-found' })
  })

  it('rejects invalid users and invalid IDs in persisted collections', async () => {
    const invalid = useUsersStore.getState().create({
      name: 'No Email',
      email: 'not-an-email',
      role: 'viewer',
      status: 'active',
      joinedAt: '2026-02-30',
      avatar: 'NE',
    })
    expect(invalid).toMatchObject({ ok: false, persisted: false, reason: 'invalid-record' })

    localStorage.setItem(
      'orbinex-users',
      JSON.stringify({ version: 1, state: { records: [{ ...users[0], role: 'owner' }] } }),
    )
    await act(async () => useUsersStore.persist.rehydrate())
    expect(useUsersStore.getState().records).toEqual(users)
    expect(useUsersStore.getState().persistenceError).toMatch(/invalid/i)
  })

  it('migrates the supported version-zero users envelope', async () => {
    const legacyUser = { ...users[0], name: 'Migrated User' }
    localStorage.setItem(
      'orbinex-users',
      JSON.stringify({ version: 0, state: { records: [legacyUser] } }),
    )

    await act(async () => useUsersStore.persist.rehydrate())
    expect(useUsersStore.getState().records).toEqual([legacyUser])
    expect(JSON.parse(localStorage.getItem('orbinex-users')!).version).toBe(1)
  })

  it('does not overwrite a saved collection from a newer unsupported version', async () => {
    const newer = JSON.stringify({ version: 99, state: { records: [{ id: 'future' }] } })
    localStorage.setItem('orbinex-users', newer)

    await act(async () => useUsersStore.persist.rehydrate())
    expect(useUsersStore.getState().records).toEqual(users)
    expect(useUsersStore.getState().persistenceError).toMatch(/newer app version/i)
    expect(localStorage.getItem('orbinex-users')).toBe(newer)
  })

  it('recovers from browser storage read failures without crashing', async () => {
    const getItem = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage access denied')
    })
    try {
      await expect(act(async () => useUsersStore.persist.rehydrate())).resolves.toBeUndefined()
      expect(useUsersStore.getState().records).toEqual(users)
      expect(useUsersStore.getState().persistenceError).toMatch(/could not be read/i)
    } finally {
      getItem.mockRestore()
    }
  })

  it('falls back safely on malformed JSON and reports unavailable storage writes', () => {
    localStorage.setItem('orbinex-users', '{broken json')
    expect(() => useUsersStore.persist.rehydrate()).not.toThrow()
    expect(useUsersStore.getState().records).toEqual(users)
    expect(useUsersStore.getState().persistenceError).toMatch(/could not be read/i)

    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded')
    })
    try {
      const result = useUsersStore.getState().create({
        name: 'Session Only',
        email: 'session@example.com',
        role: 'editor',
        status: 'active',
        joinedAt: '2026-01-10',
        avatar: 'SO',
      })
      expect(result).toEqual({
        ok: false,
        persisted: false,
        reason: 'storage-unavailable',
        message: STORAGE_WRITE_ERROR,
      })
      expect(useUsersStore.getState().persistenceError).toBe(STORAGE_WRITE_ERROR)
      expect(useUsersStore.getState().records[0].name).toBe('Session Only')
    } finally {
      setItem.mockRestore()
    }
  })

  it('creates, updates, and deletes products with validated values', () => {
    const result = useProductsStore.getState().create({
      name: 'Desk Lamp',
      category: 'Office',
      price: 42.5,
      stock: 4,
      status: 'low_stock',
      image: 'DL',
    })
    expect(result).toEqual({ ok: true, persisted: true })
    const lamp = useProductsStore.getState().records[0]
    expect(lamp.id).toMatch(/^product-/)

    expect(
      useProductsStore.getState().update(lamp.id, { ...lamp, stock: 0, status: 'out_of_stock' }),
    ).toEqual({ ok: true, persisted: true })
    expect(useProductsStore.getState().getById(lamp.id)?.stock).toBe(0)
    expect(useProductsStore.getState().remove(lamp.id)).toEqual({ ok: true, persisted: true })
    expect(useProductsStore.getState().getById(lamp.id)).toBeUndefined()

    const invalid = useProductsStore.getState().create({ ...lamp, price: -1 })
    expect(invalid).toMatchObject({ ok: false, persisted: false, reason: 'invalid-record' })
  })

  it('migrates legacy orders explicitly and only fulfills paid processing orders', async () => {
    expect(LEGACY_ORDER_STATUS_MAPPING).toEqual({
      completed: { payment: 'paid', fulfillment: 'fulfilled' },
      shipped: { payment: 'paid', fulfillment: 'shipped' },
      processing: { payment: 'paid', fulfillment: 'processing' },
      cancelled: { payment: 'unknown', fulfillment: 'cancelled' },
    })

    localStorage.setItem(
      'orbinex-orders',
      JSON.stringify({ version: 0, state: { records: [{ ...orders[2], payment: undefined, fulfillment: undefined }] } }),
    )
    await act(async () => useOrdersStore.persist.rehydrate())
    expect(useOrdersStore.getState().records).toEqual([
      { ...orders[2], payment: 'paid', fulfillment: 'processing' },
    ])

    expect(useOrdersStore.getState().fulfill(orders[2].id)).toEqual({ ok: true, persisted: true })
    expect(useOrdersStore.getState().getById(orders[2].id)).toMatchObject({
      status: 'completed',
      payment: 'paid',
      fulfillment: 'fulfilled',
    })
    expect(useOrdersStore.getState().fulfill('missing-order')).toMatchObject({ reason: 'not-found' })

    localStorage.setItem(
      'orbinex-orders',
      JSON.stringify({ version: 1, state: { records: [orders[4]] } }),
    )
    await act(async () => useOrdersStore.persist.rehydrate())
    expect(useOrdersStore.getState().fulfill(orders[4].id)).toMatchObject({ reason: 'not-eligible' })
  })

  it('survives rehydration with updated records and rejects malformed records without crashing', async () => {
    const created = useProductsStore.getState().create({
      name: 'Persisted Product',
      category: 'Home',
      price: 12,
      stock: 1,
      status: 'low_stock',
      image: 'PP',
    })
    expect(created.ok).toBe(true)
    const id = useProductsStore.getState().records[0].id
    await act(async () => useProductsStore.persist.rehydrate())
    expect(useProductsStore.getState().getById(id)?.name).toBe('Persisted Product')

    localStorage.setItem(
      'orbinex-products',
      JSON.stringify({ version: 1, state: { records: [{ id: 'bad', price: Number.NaN }] } }),
    )
    await act(async () => useProductsStore.persist.rehydrate())
    expect(useProductsStore.getState().records).toEqual(products)
    expect(useProductsStore.getState().persistenceError).toMatch(/invalid/i)
  })
})
