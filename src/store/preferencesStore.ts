import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { z } from 'zod'
import { SafePersistStorage, STORAGE_WRITE_ERROR, type MutationResult } from './persistence'

export const currencyCodes = ['USD', 'EUR'] as const
export type CurrencyCode = (typeof currencyCodes)[number]

export const DEFAULT_PREFERENCES = {
  workspace: 'Orbinex Workspace',
  currency: 'USD' as CurrencyCode,
  orderEmails: true,
  pushNotifications: false,
  weeklySummary: true,
}

const preferencesSchema = z.object({
  workspace: z.string().trim().min(2).max(40),
  currency: z.enum(currencyCodes),
  orderEmails: z.boolean(),
  pushNotifications: z.boolean(),
  weeklySummary: z.boolean(),
})
export type Preferences = z.infer<typeof preferencesSchema>

const STORAGE_KEY = 'orbinex-preferences'
const STORE_VERSION = 1
type PersistedPreferences = { preferences: Preferences }
const safeStorage = new SafePersistStorage<PersistedPreferences>()
let reportPersistenceError: (message: string | null) => void = () => undefined

function parsePreferences(value: unknown): Preferences | null {
  const parsed = preferencesSchema.safeParse(value)
  return parsed.success ? parsed.data : null
}

interface PreferencesState {
  preferences: Preferences
  persistenceError: string | null
  save: (value: unknown) => MutationResult
  reset: () => MutationResult
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => {
      reportPersistenceError = (message) => set({ persistenceError: message })
      return {
        preferences: DEFAULT_PREFERENCES,
        persistenceError: null,
        save: (value) => {
          const parsed = parsePreferences(value)
          if (!parsed) return {
            ok: false, persisted: false, reason: 'invalid-record',
            message: 'Preferences are invalid and were not saved.',
          }
          return persistPreferences(parsed, set)
        },
        reset: () => persistPreferences(DEFAULT_PREFERENCES, set),
      }
    },
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: safeStorage.storage,
      partialize: ({ preferences }) => ({ preferences }),
      migrate: (persistedState, version) => {
        if (version < 0 || version > STORE_VERSION) {
          safeStorage.protectExistingValue()
          throw new Error('Unsupported preferences storage version.')
        }
        const preferences = parsePreferences((persistedState as { preferences?: unknown } | undefined)?.preferences)
        if (!preferences && persistedState !== undefined) safeStorage.reportIssue({
          operation: 'read', message: 'Saved preferences were invalid. Default preferences were loaded instead.',
        })
        return { preferences: preferences ?? DEFAULT_PREFERENCES }
      },
      merge: (persistedState, currentState) => {
        const preferences = parsePreferences((persistedState as { preferences?: unknown } | undefined)?.preferences)
        if (!preferences && persistedState !== undefined) safeStorage.reportIssue({
          operation: 'read', message: 'Saved preferences were invalid. Default preferences were loaded instead.',
        })
        return {
          ...currentState,
          preferences: preferences ?? DEFAULT_PREFERENCES,
          persistenceError: safeStorage.peekIssue()?.message ?? currentState.persistenceError,
        }
      },
      onRehydrateStorage: () => (_state, error) => {
        const issue = safeStorage.takeIssue()
        const message = issue?.message ?? (error ? 'Saved preferences could not be restored.' : null)
        if (message) reportPersistenceError(message)
      },
    },
  ),
)

function persistPreferences(
  preferences: Preferences,
  set: (partial: Partial<PreferencesState>) => void,
): MutationResult {
  safeStorage.clearIssue()
  set({ preferences, persistenceError: null })
  const issue = safeStorage.takeIssue()
  if (issue) {
    set({ persistenceError: STORAGE_WRITE_ERROR })
    safeStorage.takeIssue()
    return { ok: false, persisted: false, reason: 'storage-unavailable', message: STORAGE_WRITE_ERROR }
  }
  return { ok: true, persisted: true }
}
