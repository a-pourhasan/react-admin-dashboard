import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { users } from '@/api/mockData'
import { orders } from '@/api/mockData'
import { products } from '@/api/mockData'
import { useAuthStore } from '@/store/authStore'
import { useOrdersStore } from '@/store/ordersStore'
import { notifications } from '@/api/mockData'
import { useNotificationStore } from '@/store/notificationStore'
import { useProductsStore } from '@/store/productsStore'
import { DEFAULT_PREFERENCES, usePreferencesStore } from '@/store/preferencesStore'
import { useThemeStore } from '@/store/themeStore'
import { useUsersStore } from '@/store/usersStore'

function resetBrowserAndStores() {
  localStorage.clear()
  sessionStorage.clear()
  window.history.replaceState({}, '', '/')

  useAuthStore.setState({ user: null, isLoading: false, error: null })
  useThemeStore.setState({ theme: 'light' })
  useUsersStore.setState({ records: users, persistenceError: null })
  useProductsStore.setState({ records: products, persistenceError: null })
  usePreferencesStore.setState({ preferences: DEFAULT_PREFERENCES, persistenceError: null })
  useOrdersStore.setState({ records: orders, persistenceError: null })
  useNotificationStore.setState({ notifications, persistenceError: null })

  useAuthStore.persist.clearStorage()
  useThemeStore.persist.clearStorage()
  useUsersStore.persist.clearStorage()
  useProductsStore.persist.clearStorage()
  usePreferencesStore.persist.clearStorage()
  useOrdersStore.persist.clearStorage()
  useNotificationStore.persist.clearStorage()
  document.documentElement.classList.remove('dark')
}

beforeEach(resetBrowserAndStores)
afterEach(() => {
  cleanup()
  resetBrowserAndStores()
})
