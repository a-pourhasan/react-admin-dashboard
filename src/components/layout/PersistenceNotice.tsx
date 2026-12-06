import { useOrdersStore } from '@/store/ordersStore'
import { useProductsStore } from '@/store/productsStore'
import { useUsersStore } from '@/store/usersStore'
import { useNotificationStore } from '@/store/notificationStore'

export function PersistenceNotice() {
  const userError = useUsersStore((state) => state.persistenceError)
  const productError = useProductsStore((state) => state.persistenceError)
  const orderError = useOrdersStore((state) => state.persistenceError)
  const notificationError = useNotificationStore((state) => state.persistenceError)
  const messages = [...new Set([userError, productError, orderError, notificationError].filter(Boolean))]

  if (messages.length === 0) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-4 mt-4 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 lg:mx-6"
    >
      {messages.map((message) => (
        <p key={message}>{message}</p>
      ))}
    </div>
  )
}
