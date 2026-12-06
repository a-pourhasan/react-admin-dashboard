import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { DataTable, type DataTableAction, type DataTableColumn } from '@/components/data/DataTable'
import { TableToolbar } from '@/components/data/TableToolbar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { FeedbackMessage } from '@/components/ui/FeedbackMessage'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { Pagination } from '@/components/ui/Pagination'
import { useTableControls, type TableFilter, type TableSortField } from '@/hooks/useTableControls'
import { formatDate } from '@/lib/utils'
import { useUsersStore } from '@/store/usersStore'
import type { User, UserRole, UserStatus } from '@/types'

const roleVariant: Record<UserRole, 'info' | 'default' | 'warning'> = {
  admin: 'info', editor: 'default', viewer: 'warning',
}
const statusVariant: Record<UserStatus, 'success' | 'warning' | 'danger'> = {
  active: 'success', pending: 'warning', inactive: 'danger',
}
const statusFilters: TableFilter<User>[] = [{
  id: 'status', label: 'Status',
  options: [
    { value: '', label: 'All statuses' },
    { value: 'active', label: 'Active' },
    { value: 'pending', label: 'Pending' },
    { value: 'inactive', label: 'Inactive' },
  ],
  getValue: (user) => user.status,
}]
const sortableFields: TableSortField<User>[] = [
  { id: 'name', label: 'Name', getValue: (user) => user.name },
  { id: 'email', label: 'Email', getValue: (user) => user.email },
  { id: 'role', label: 'Role', getValue: (user) => user.role },
  { id: 'status', label: 'Status', getValue: (user) => user.status },
  { id: 'joinedAt', label: 'Joined date', getValue: (user) => user.joinedAt, type: 'date' },
]
const columns: DataTableColumn<User>[] = [
  {
    id: 'user', header: 'User', sortField: sortableFields[0],
    render: (user) => <div className="flex items-center gap-3">
      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{user.avatar}</span>
      <div className="min-w-0"><p className="truncate font-medium text-slate-900 dark:text-slate-100">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p></div>
    </div>,
  },
  { id: 'role', header: 'Role', sortField: sortableFields[2], render: (user) => <Badge variant={roleVariant[user.role]}>{user.role}</Badge> },
  { id: 'status', header: 'Status', sortField: sortableFields[3], render: (user) => <Badge variant={statusVariant[user.status]}>{user.status}</Badge> },
  { id: 'joinedAt', header: 'Joined', sortField: sortableFields[4], render: (user) => <span className="whitespace-nowrap text-slate-500">{formatDate(user.joinedAt)}</span> },
]

export function UsersPage() {
  const users = useUsersStore((state) => state.records)
  const removeUser = useUsersStore((state) => state.remove)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ tone: 'success' | 'error'; message: string } | null>(null)
  const table = useTableControls({
    records: users,
    searchableFields: [(user: User) => user.id, (user: User) => user.name, (user: User) => user.email, (user: User) => user.role],
    filters: statusFilters,
    sortableFields,
  })
  const userToDelete = users.find((user) => user.id === deleteId)
  const actions: DataTableAction<User>[] = [{
    id: 'delete', label: 'Delete', ariaLabel: (user) => `Delete ${user.name}`,
    renderIcon: () => <Trash2 aria-hidden="true" className="size-4" />,
    onClick: (user) => setDeleteId(user.id),
  }]

  const confirmDelete = () => {
    if (deleteId) {
      const result = removeUser(deleteId)
      if (result.ok) setFeedback({ tone: 'success', message: 'User removed from saved demo records.' })
      else if (result.reason !== 'storage-unavailable') setFeedback({ tone: 'error', message: result.message })
      else setFeedback(null)
    }
    setDeleteId(null)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Users</h1><p className="text-slate-500 dark:text-slate-400">Manage team members and permissions</p></div>
        <Button className="shrink-0">+ Add User</Button>
      </div>
      <Card>
        <CardHeader className="space-y-3">
          <CardTitle>All Users ({table.totalCount})</CardTitle>
          <TableToolbar searchLabel="Search users" searchValue={table.query} onSearchChange={table.setQuery}
            filters={statusFilters.map((filter) => ({
              id: filter.id, label: filter.label, options: filter.options,
              value: table.filterValues[filter.id] ?? '', onChange: (value) => table.setFilter(filter.id, value),
            }))}
            pageSize={table.pageSize} onPageSizeChange={table.setPageSize} resultCount={table.totalCount} onReset={table.resetFilters} />
        </CardHeader>
        <CardContent className="p-0">
          <DataTable records={table.records} columns={columns} sort={table.sort} onSort={table.toggleSort} actions={actions}
            ariaLabel="Users" emptyState={users.length === 0
              ? <EmptyState title="No users available." description="There are no saved user records in this browser." />
              : <EmptyState title="No users match these filters." description="Try changing your search or filters." />} />
          <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.totalCount} onPageChange={table.setPage} />
        </CardContent>
      </Card>
      {feedback && <FeedbackMessage tone={feedback.tone}>{feedback.message}</FeedbackMessage>}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Delete user"
        footer={<ModalActions onCancel={() => setDeleteId(null)} onConfirm={confirmDelete} confirmLabel="Delete" />}>
        <p className="text-slate-600 dark:text-slate-400">Remove <strong>{userToDelete?.name}</strong> from this browser's saved demo records?</p>
      </Modal>
    </div>
  )
}
