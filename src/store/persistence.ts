import type { PersistStorage, StorageValue } from 'zustand/middleware'

export type PersistenceOperation = 'read' | 'write' | 'remove' | 'unsupported-version'

export interface PersistenceIssue {
  operation: PersistenceOperation
  message: string
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isStorageValue<S>(value: unknown): value is StorageValue<S> {
  return (
    isObject(value) &&
    'state' in value &&
    (value.version === undefined || typeof value.version === 'number')
  )
}

export class SafePersistStorage<S> {
  private issue: PersistenceIssue | null = null
  private preserveExistingValue = false

  readonly storage: PersistStorage<S> = {
    getItem: (name) => {
      this.issue = null
      try {
        if (typeof window === 'undefined') throw new Error('Browser storage is unavailable.')
        const serialized = window.localStorage.getItem(name)
        if (serialized === null) return null

        const value: unknown = JSON.parse(serialized)
        if (!isStorageValue<S>(value)) {
          this.issue = {
            operation: 'read',
            message: 'Saved data has an invalid format. Demo seed data was loaded instead.',
          }
          return null
        }
        return value
      } catch {
        this.issue = {
          operation: 'read',
          message: 'Saved data could not be read. Demo seed data was loaded instead.',
        }
        return null
      }
    },
    setItem: (name, value) => {
      if (this.preserveExistingValue) {
        this.issue = {
          operation: 'unsupported-version',
          message: 'Saved data was created by a newer app version and was left unchanged.',
        }
        return
      }
      try {
        if (typeof window === 'undefined') throw new Error('Browser storage is unavailable.')
        window.localStorage.setItem(name, JSON.stringify(value))
      } catch {
        this.issue = {
          operation: 'write',
          message: 'Changes are available in this session but could not be saved to browser storage.',
        }
      }
    },
    removeItem: (name) => {
      try {
        if (typeof window === 'undefined') throw new Error('Browser storage is unavailable.')
        window.localStorage.removeItem(name)
        this.preserveExistingValue = false
        this.issue = null
      } catch {
        this.issue = {
          operation: 'remove',
          message: 'Saved data could not be removed from browser storage.',
        }
      }
    },
  }

  protectExistingValue() {
    this.preserveExistingValue = true
    this.issue = {
      operation: 'unsupported-version',
      message: 'Saved data was created by a newer app version and was left unchanged.',
    }
  }

  takeIssue() {
    const issue = this.issue
    this.issue = null
    return issue
  }

  peekIssue() {
    return this.issue
  }

  reportIssue(issue: PersistenceIssue) {
    this.issue = issue
  }

  clearIssue() {
    this.issue = null
  }
}

export function extractPersistedRecords(value: unknown): unknown[] | null {
  if (Array.isArray(value)) return value
  if (!isObject(value)) return null
  if (Array.isArray(value.records)) return value.records
  if (Array.isArray(value.items)) return value.items
  return null
}

export function validateUniqueIds<T extends { id: string }>(records: T[]) {
  const ids = new Set(records.map((record) => record.id))
  return ids.size === records.length
}

export type MutationResult =
  | { ok: true; persisted: true }
  | {
      ok: false
      persisted: false
      reason: 'storage-unavailable' | 'not-found' | 'invalid-record' | 'not-eligible'
      message: string
    }

export const STORAGE_WRITE_ERROR =
  'Changes are available in this session but could not be saved to browser storage.'
