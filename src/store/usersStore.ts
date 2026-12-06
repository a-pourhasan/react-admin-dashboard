import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { users as seedUsers } from '@/api/mockData'
import { userSchema } from '@/types/schemas'
import type { User } from '@/types'
import {
  extractPersistedRecords,
  SafePersistStorage,
  STORAGE_WRITE_ERROR,
  validateUniqueIds,
  type MutationResult,
} from './persistence'
import { createRecordId } from './ids'

const STORAGE_KEY = 'orbinex-users'
const STORE_VERSION = 1
type PersistedUsers = { records: User[] }

function parseUsers(value: unknown): User[] | null {
  const parsed = userSchema.array().safeParse(value)
  if (!parsed.success || !validateUniqueIds(parsed.data)) return null
  return parsed.data
}

const safeStorage = new SafePersistStorage<PersistedUsers>()
let reportPersistenceError: (message: string | null) => void = () => undefined

interface UsersState {
  records: User[]
  persistenceError: string | null
  getById: (id: string) => User | undefined
  create: (fields: Omit<User, 'id'>) => MutationResult
  update: (id: string, fields: Omit<User, 'id'>) => MutationResult
  remove: (id: string) => MutationResult
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => {
      reportPersistenceError = (message) => set({ persistenceError: message })
      return {
        records: seedUsers,
        persistenceError: null,
        getById: (id) => get().records.find((user) => user.id === id),
        create: (fields) => {
          const candidate = { ...fields, id: createRecordId('user') }
          const parsed = userSchema.safeParse(candidate)
          if (!parsed.success) {
            return {
              ok: false,
              persisted: false,
              reason: 'invalid-record',
              message: 'The user record is invalid and was not saved.',
            }
          }
          const records = [parsed.data, ...get().records]
          return saveRecords(records, set)
        },
        update: (id, fields) => {
          const records = get().records
          if (!records.some((user) => user.id === id)) return missingRecordResult()
          const parsed = userSchema.safeParse({ ...fields, id })
          if (!parsed.success) {
            return {
              ok: false,
              persisted: false,
              reason: 'invalid-record',
              message: 'The user record is invalid and was not saved.',
            }
          }
          return saveRecords(records.map((user) => (user.id === id ? parsed.data : user)), set)
        },
        remove: (id) => {
          const records = get().records
          const remaining = records.filter((user) => user.id !== id)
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
          throw new Error('Unsupported users storage version.')
        }
        const records = parseUsers(extractPersistedRecords(persistedState))
        if (!records && persistedState !== undefined) {
          safeStorage.reportIssue({
            operation: 'read',
            message: 'Saved users were invalid. Demo seed data was loaded instead.',
          })
        }
        return { records: records ?? seedUsers }
      },
      merge: (persistedState, currentState) => {
        const records = parseUsers(extractPersistedRecords(persistedState))
        if (persistedState !== undefined && !records) {
          safeStorage.reportIssue({
            operation: 'read',
            message: 'Saved users were invalid. Demo seed data was loaded instead.',
          })
        }
        return {
          ...currentState,
          records: records ?? seedUsers,
          persistenceError: safeStorage.peekIssue()?.message ?? currentState.persistenceError,
        }
      },
      onRehydrateStorage: () => (_state, error) => {
        const issue = safeStorage.takeIssue()
        const message = issue?.message ?? (error ? 'Saved users could not be restored.' : null)
        if (message) reportPersistenceError(message)
      },
    },
  ),
)

function saveRecords(records: User[], set: (partial: Partial<UsersState>) => void): MutationResult {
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
    message: 'This user record no longer exists.',
  }
}
