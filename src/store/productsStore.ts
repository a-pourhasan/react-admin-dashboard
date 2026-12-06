import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { products as seedProducts } from '@/api/mockData'
import { productSchema } from '@/types/schemas'
import type { Product } from '@/types'
import {
  extractPersistedRecords,
  SafePersistStorage,
  STORAGE_WRITE_ERROR,
  validateUniqueIds,
  type MutationResult,
} from './persistence'
import { createRecordId } from './ids'

const STORAGE_KEY = 'orbinex-products'
const STORE_VERSION = 1
type PersistedProducts = { records: Product[] }

function parseProducts(value: unknown): Product[] | null {
  const parsed = productSchema.array().safeParse(value)
  if (!parsed.success || !validateUniqueIds(parsed.data)) return null
  return parsed.data
}

const safeStorage = new SafePersistStorage<PersistedProducts>()
let reportPersistenceError: (message: string | null) => void = () => undefined

interface ProductsState {
  records: Product[]
  persistenceError: string | null
  getById: (id: string) => Product | undefined
  create: (fields: Omit<Product, 'id'>) => MutationResult
  update: (id: string, fields: Omit<Product, 'id'>) => MutationResult
  remove: (id: string) => MutationResult
}

export const useProductsStore = create<ProductsState>()(
  persist(
    (set, get) => {
      reportPersistenceError = (message) => set({ persistenceError: message })
      return {
        records: seedProducts,
        persistenceError: null,
        getById: (id) => get().records.find((product) => product.id === id),
        create: (fields) => {
          const parsed = productSchema.safeParse({ ...fields, id: createRecordId('product') })
          if (!parsed.success) {
            return {
              ok: false,
              persisted: false,
              reason: 'invalid-record',
              message: 'The product record is invalid and was not saved.',
            }
          }
          return saveRecords([parsed.data, ...get().records], set)
        },
        update: (id, fields) => {
          const records = get().records
          if (!records.some((product) => product.id === id)) return missingRecordResult()
          const parsed = productSchema.safeParse({ ...fields, id })
          if (!parsed.success) {
            return {
              ok: false,
              persisted: false,
              reason: 'invalid-record',
              message: 'The product record is invalid and was not saved.',
            }
          }
          return saveRecords(
            records.map((product) => (product.id === id ? parsed.data : product)),
            set,
          )
        },
        remove: (id) => {
          const records = get().records
          const remaining = records.filter((product) => product.id !== id)
          if (remaining.length === records.length) return missingRecordResult()
          return saveRecords(remaining, set)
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
          throw new Error('Unsupported products storage version.')
        }
        const records = parseProducts(extractPersistedRecords(persistedState))
        if (!records && persistedState !== undefined) {
          safeStorage.reportIssue({
            operation: 'read',
            message: 'Saved products were invalid. Demo seed data was loaded instead.',
          })
        }
        return { records: records ?? seedProducts }
      },
      merge: (persistedState, currentState) => {
        const records = parseProducts(extractPersistedRecords(persistedState))
        if (persistedState !== undefined && !records) {
          safeStorage.reportIssue({
            operation: 'read',
            message: 'Saved products were invalid. Demo seed data was loaded instead.',
          })
        }
        return {
          ...currentState,
          records: records ?? seedProducts,
          persistenceError: safeStorage.peekIssue()?.message ?? currentState.persistenceError,
        }
      },
      onRehydrateStorage: () => (_state, error) => {
        const issue = safeStorage.takeIssue()
        const message = issue?.message ?? (error ? 'Saved products could not be restored.' : null)
        if (message) reportPersistenceError(message)
      },
    },
  ),
)

function saveRecords(records: Product[], set: (partial: Partial<ProductsState>) => void): MutationResult {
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

function missingRecordResult(): MutationResult {
  return {
    ok: false,
    persisted: false,
    reason: 'not-found',
    message: 'This product record no longer exists.',
  }
}
