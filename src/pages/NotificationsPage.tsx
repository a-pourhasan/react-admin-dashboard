import { useEffect, useRef, useState } from 'react'
import { Check, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { FeedbackMessage } from '@/components/ui/FeedbackMessage'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { selectUnreadNotificationCount, useNotificationStore } from '@/store/notificationStore'
import type { AppNotification } from '@/types'

type NotificationFilter = 'all' | 'unread' | 'read'

const categoryVariant: Record<AppNotification['category'], 'info' | 'warning' | 'default'> = {
  orders: 'info', inventory: 'warning', system: 'default',
}

const timestampFormatter = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'medium', timeStyle: 'short',
})

export function NotificationsPage() {
  const notifications = useNotificationStore((state) => state.notifications)
  const unreadCount = useNotificationStore(selectUnreadNotificationCount)
  const markAsRead = useNotificationStore((state) => state.markAsRead)
  const markAsUnread = useNotificationStore((state) => state.markAsUnread)
  const markAllAsRead = useNotificationStore((state) => state.markAllAsRead)
  const deleteNotification = useNotificationStore((state) => state.deleteNotification)
  const [filter, setFilter] = useState<NotificationFilter>('all')
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const focusHeadingAfterDelete = useRef(false)

  useEffect(() => {
    if (!focusHeadingAfterDelete.current) return
    headingRef.current?.focus()
    focusHeadingAfterDelete.current = false
  }, [notifications])

  const visibleNotifications = notifications.filter((notification) =>
    filter === 'all' || (filter === 'unread' ? !notification.read : notification.read),
  )
  const selectedNotification = notifications.find((notification) => notification.id === deleteId)

  const reportMutation = (result: ReturnType<typeof markAsRead>, successMessage: string) => {
    setFeedback(result.ok
      ? { tone: 'success', message: successMessage }
      : { tone: 'error', message: result.message })
  }

  const confirmDelete = () => {
    if (!deleteId) return
    focusHeadingAfterDelete.current = true
    const result = deleteNotification(deleteId)
    reportMutation(result, 'Notification deleted.')
    setDeleteId(null)
  }

  const filterCounts: Record<NotificationFilter, number> = {
    all: notifications.length,
    unread: unreadCount,
    read: notifications.length - unreadCount,
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 ref={headingRef} tabIndex={-1} className="text-2xl font-bold text-slate-900 focus:outline-none dark:text-slate-100">Notifications</h1>
          <p className="mt-1 text-slate-500 dark:text-slate-400">Your recent simulated workspace updates.</p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300"><span className="font-semibold">{unreadCount}</span> unread notifications</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => reportMutation(markAllAsRead(), 'All notifications marked as read.')}
          disabled={unreadCount === 0}>
          <Check aria-hidden="true" className="size-4" /> Mark all as read
        </Button>
      </div>

      <Card>
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter notifications">
            {(['all', 'unread', 'read'] as const).map((value) => (
              <Button key={value} type="button" size="sm" variant={filter === value ? 'primary' : 'secondary'}
                aria-pressed={filter === value} onClick={() => setFilter(value)}>
                {value === 'all' ? 'All' : value === 'unread' ? 'Unread' : 'Read'} ({filterCounts[value]})
              </Button>
            ))}
          </div>

          {feedback && <FeedbackMessage tone={feedback.tone}>{feedback.message}</FeedbackMessage>}

          {visibleNotifications.length === 0 ? (
            <EmptyState
              title={notifications.length === 0 ? 'No notifications yet.' : filter === 'unread' ? 'You are all caught up.' : 'No read notifications.'}
              description={notifications.length === 0 ? 'New demo updates will appear here.' : undefined}
            />
          ) : (
            <div className="space-y-3" aria-label="Notification list">
              {visibleNotifications.map((notification) => (
                <article key={notification.id}
                  className={`flex flex-col gap-4 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${notification.read
                    ? 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                    : 'border-indigo-200 bg-indigo-50/60 dark:border-indigo-900 dark:bg-indigo-950/30'}`}>
                  <div className="flex min-w-0 gap-3">
                    <span aria-hidden="true" className={`mt-1.5 size-2.5 shrink-0 rounded-full ${notification.read ? 'bg-slate-300 dark:bg-slate-600' : 'bg-indigo-600'}`} />
                    <span className="sr-only">{notification.read ? 'Read' : 'Unread'}</span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-semibold text-slate-900 dark:text-slate-100">{notification.title}</h2>
                        <Badge variant={categoryVariant[notification.category]}>{notification.category}</Badge>
                      </div>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{notification.description}</p>
                      <time dateTime={notification.createdAt} className="mt-2 block text-xs text-slate-500 dark:text-slate-400">
                        {timestampFormatter.format(new Date(notification.createdAt))}
                      </time>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2 pl-5 sm:pl-0">
                    <Button type="button" variant="secondary" size="sm"
                      onClick={() => reportMutation(notification.read ? markAsUnread(notification.id) : markAsRead(notification.id),
                        notification.read ? 'Notification marked as unread.' : 'Notification marked as read.')}>
                      {notification.read ? 'Mark unread' : 'Mark read'}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" aria-label={`Delete notification: ${notification.title}`}
                      onClick={() => setDeleteId(notification.id)}>
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Modal open={deleteId !== null} onClose={() => setDeleteId(null)} title="Delete notification"
        footer={<ModalActions onCancel={() => setDeleteId(null)} onConfirm={confirmDelete} confirmLabel="Delete" />}>
        <p className="text-slate-600 dark:text-slate-400">Delete <strong>{selectedNotification?.title}</strong> from this browser's saved demo notifications?</p>
      </Modal>
    </div>
  )
}
