import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { notifications as seedNotifications } from '@/api/mockData'
import { notificationSchema } from '@/types/schemas'
import type { AppNotification } from '@/types'
import {
  extractPersistedRecords,
  SafePersistStorage,
  validateUniqueIds,
  type MutationResult,
} from './persistence'

const STORAGE_KEY = 'orbinex-notifications'
const STORE_VERSION = 1
type PersistedNotifications = { records: AppNotification[] }

function parseNotifications(value: unknown): AppNotification[] | null {
  const parsed = notificationSchema.array().safeParse(value)
  if (!parsed.success || !validateUniqueIds(parsed.data)) return null
  return parsed.data
}

const safeStorage = new SafePersistStorage<PersistedNotifications>()
let reportPersistenceError: (message: string | null) => void = () => undefined

export interface NotificationState {
  notifications: AppNotification[]
  persistenceError: string | null
  markAsRead: (id: string) => MutationResult
  markAsUnread: (id: string) => MutationResult
  markAllAsRead: () => MutationResult
  deleteNotification: (id: string) => MutationResult
}

export const selectUnreadNotificationCount = (state: Pick<NotificationState, 'notifications'>) =>
  state.notifications.reduce((count, notification) => count + (notification.read ? 0 : 1), 0)

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => {
      reportPersistenceError = (message) => set({ persistenceError: message })
      return {
        notifications: seedNotifications,
        persistenceError: null,
        markAsRead: (id) => changeReadState(id, true, get().notifications, set),
        markAsUnread: (id) => changeReadState(id, false, get().notifications, set),
        markAllAsRead: () => saveNotifications(
          get().notifications.map((notification) => ({ ...notification, read: true })), set,
        ),
        deleteNotification: (id) => {
          const current = get().notifications
          if (!current.some((notification) => notification.id === id)) return missingNotificationResult()
          return saveNotifications(current.filter((notification) => notification.id !== id), set)
        },
      }
    },
    {
      name: STORAGE_KEY,
      version: STORE_VERSION,
      storage: safeStorage.storage,
      partialize: ({ notifications }) => ({ records: notifications }),
      migrate: (persistedState, version) => {
        if (version < 0 || version > STORE_VERSION) {
          safeStorage.protectExistingValue()
          throw new Error('Unsupported notifications storage version.')
        }
        const records = parseNotifications(extractPersistedRecords(persistedState))
        if (!records && persistedState !== undefined) safeStorage.reportIssue({
          operation: 'read', message: 'Saved notifications were invalid. Demo notifications were loaded instead.',
        })
        return { records: records ?? seedNotifications }
      },
      merge: (persistedState, currentState) => {
        const records = parseNotifications(extractPersistedRecords(persistedState))
        if (persistedState !== undefined && !records) safeStorage.reportIssue({
          operation: 'read', message: 'Saved notifications were invalid. Demo notifications were loaded instead.',
        })
        return {
          ...currentState,
          notifications: records ?? seedNotifications,
          persistenceError: safeStorage.peekIssue()?.message ?? currentState.persistenceError,
        }
      },
      onRehydrateStorage: () => (_state, error) => {
        const issue = safeStorage.takeIssue()
        const message = issue?.message ?? (error ? 'Saved notifications could not be restored.' : null)
        if (message) reportPersistenceError(message)
      },
    },
  ),
)

function changeReadState(
  id: string,
  read: boolean,
  current: AppNotification[],
  set: (partial: Partial<NotificationState>) => void,
): MutationResult {
  if (!current.some((notification) => notification.id === id)) return missingNotificationResult()
  return saveNotifications(current.map((notification) => notification.id === id
    ? { ...notification, read }
    : notification), set)
}

function saveNotifications(
  notifications: AppNotification[],
  set: (partial: Partial<NotificationState>) => void,
): MutationResult {
  safeStorage.clearIssue()
  set({ notifications, persistenceError: null })
  const issue = safeStorage.takeIssue()
  if (issue) {
    set({ persistenceError: issue.message })
    safeStorage.takeIssue()
    return { ok: false, persisted: false, reason: 'storage-unavailable', message: issue.message }
  }
  return { ok: true, persisted: true }
}

function missingNotificationResult(): MutationResult {
  return {
    ok: false,
    persisted: false,
    reason: 'not-found',
    message: 'This notification no longer exists.',
  }
}
