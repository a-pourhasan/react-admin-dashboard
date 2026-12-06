import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { orders as seedOrders } from '@/api/mockData'
import { legacyOrderSchema, orderSchema } from '@/types/schemas'
import type { Order, OrderStatus } from '@/types'
import {
  extractPersistedRecords,
  SafePersistStorage,
  STORAGE_WRITE_ERROR,
  validateUniqueIds,
  type MutationResult,
} from './persistence'

const STORAGE_KEY = 'orbinex-orders'
const STORE_VERSION = 1
type PersistedOrders = { records: Order[] }

/** Explicit demo-only mapping for records persisted by the previous Order shape. */
export const LEGACY_ORDER_STATUS_MAPPING: Record<
  OrderStatus,
  Pick<Order, 'payment' | 'fulfillment'>
> = {
  completed: { payment: 'paid', fulfillment: 'fulfilled' },
  shipped: { payment: 'paid', fulfillment: 'shipped' },
  processing: { payment: 'paid', fulfillment: 'processing' },
  cancelled: { payment: 'unknown', fulfillment: 'cancelled' },
}

export function migrateLegacyOrder(value: unknown): Order | null {
  const current = orderSchema.safeParse(value)
  if (current.success) return current.data

  const legacy = legacyOrderSchema.safeParse(value)
  if (!legacy.success) return null
  return { ...legacy.data, ...LEGACY_ORDER_STATUS_MAPPING[legacy.data.status] }
}

function parseOrders(value: unknown, allowLegacy = false): Order[] | null {
  if (!Array.isArray(value)) return null
  const records: Order[] = []
  for (const item of value) {
    if (allowLegacy) {
      const order = migrateLegacyOrder(item)
      if (!order) return null
      records.push(order)
      continue
    }
    const parsed = orderSchema.safeParse(item)
    if (!parsed.success) return null
    records.push(parsed.data)
  }
  return validateUniqueIds(records) ? records : null
}

const safeStorage = new SafePersistStorage<PersistedOrders>()
let reportPersistenceError: (message: string | null) => void = () => undefined

interface OrdersState {
  records: Order[]
  persistenceError: string | null
  getById: (id: string) => Order | undefined
  fulfill: (id: string) => MutationResult
}

export const useOrdersStore = create<OrdersState>()(
  persist(
    (set, get) => {
      reportPersistenceError = (message) => set({ persistenceError: message })
      return {
        records: seedOrders,
        persistenceError: null,
        getById: (id) => get().records.find((order) => order.id === id),
        fulfill: (id) => {
          const records = get().records
          const order = records.find((record) => record.id === id)
          if (!order) return missingOrderResult('not-found')
          if (order.payment !== 'paid' || order.fulfillment !== 'processing') {
            return missingOrderResult('not-eligible')
          }
          return saveRecords(
            records.map((record) =>
              record.id === id
                ? { ...record, status: 'completed', fulfillment: 'fulfilled' }
                : record,
            ),
            set,
          )
        },
      }
    },
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: safeStorage.storage,
      partialize: ({ records }) => ({ records }),
      migrate: (persistedState, version) => {
        if (version < 0 || version > STORE_VERSION) {
          safeStorage.protectExistingValue()
          throw new Error('Unsupported orders storage version.')
        }
        const records = parseOrders(extractPersistedRecords(persistedState), true)
        if (!records && persistedState !== undefined) {
          safeStorage.reportIssue({
            operation: 'read',
            message: 'Saved orders were invalid. Demo seed data was loaded instead.',
          })
        }
        return { records: records ?? seedOrders }
      },
      merge: (persistedState, currentState) => {
        const records = parseOrders(extractPersistedRecords(persistedState))
        if (persistedState !== undefined && !records) {
          safeStorage.reportIssue({
            operation: 'read',
            message: 'Saved orders were invalid. Demo seed data was loaded instead.',
          })
        }
        return {
          ...currentState,
          records: records ?? seedOrders,
          persistenceError: safeStorage.peekIssue()?.message ?? currentState.persistenceError,
        }
      },
      onRehydrateStorage: () => (_state, error) => {
        const issue = safeStorage.takeIssue()
        const message = issue?.message ?? (error ? 'Saved orders could not be restored.' : null)
        if (message) reportPersistenceError(message)
      },
    },
  ),
)

function saveRecords(records: Order[], set: (partial: Partial<OrdersState>) => void): MutationResult {
  safeStorage.clearIssue()
  set({ records, persistenceError: null })
  const issue = safeStorage.takeIssue()
  if (issue) {
    set({ persistenceError: STORAGE_WRITE_ERROR })
    safeStorage.takeIssue()
    return {
      ok: false,
      persisted: false,
      reason: 'storage-unavailable',
      message: STORAGE_WRITE_ERROR,
    }
  }
  return { ok: true, persisted: true }
}

function missingOrderResult(reason: 'not-found' | 'not-eligible'): MutationResult {
  return {
    ok: false,
    persisted: false,
    reason,
    message:
      reason === 'not-found'
        ? 'This order no longer exists.'
        : 'Only paid orders in processing can be marked fulfilled.',
  }
}
