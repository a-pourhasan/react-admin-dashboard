import type { ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import { EmptyState } from '@/components/ui/EmptyState'
import type { TableSortField } from '@/hooks/useTableControls'

export interface DataTableColumn<T> {
  id: string
  header: ReactNode
  render: (record: T) => ReactNode
  sortField?: TableSortField<T>
  align?: 'left' | 'center' | 'right'
  className?: string
}

export interface DataTableAction<T> {
  id: string
  label: string
  ariaLabel?: (record: T) => string
  renderIcon?: (record: T) => ReactNode
  onClick: (record: T) => void
}

interface DataTableProps<T extends { id: string }> {
  records: readonly T[]
  columns: readonly DataTableColumn<T>[]
  sort?: { id: string; direction: 'asc' | 'desc' } | null
  onSort?: (id: string) => void
  actions?: readonly DataTableAction<T>[]
  emptyState?: ReactNode
  ariaLabel?: string
}

const alignment: Record<'left' | 'center' | 'right', string> = {
  left: 'text-left', center: 'text-center', right: 'text-right',
}

export function DataTable<T extends { id: string }>({
  records,
  columns,
  sort = null,
  onSort,
  actions = [],
  emptyState = <EmptyState title="No records available." />,
  ariaLabel = 'Records',
}: DataTableProps<T>) {
  const columnCount = columns.length + (actions.length > 0 ? 1 : 0)
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-max text-left text-sm" aria-label={ariaLabel}>
        <thead>
          <tr className="border-b border-slate-100 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            {columns.map((column) => {
              const sortId = column.sortField?.id
              const activeDirection = sortId && sort?.id === sortId ? sort.direction : null
              return (
                <th key={column.id} scope="col" aria-sort={sortId ? (activeDirection === 'asc' ? 'ascending' : activeDirection === 'desc' ? 'descending' : 'none') : undefined}
                  className={`whitespace-nowrap px-6 py-3 font-medium ${alignment[column.align ?? 'left']} ${column.className ?? ''}`}>
                  {sortId && onSort ? (
                    <button type="button" onClick={() => onSort(sortId)} className="inline-flex items-center gap-1.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500">
                      {column.header}
                      {activeDirection === 'asc' ? <ArrowUp aria-hidden="true" className="size-3.5" />
                        : activeDirection === 'desc' ? <ArrowDown aria-hidden="true" className="size-3.5" />
                          : <ArrowUpDown aria-hidden="true" className="size-3.5 opacity-50" />}
                    </button>
                  ) : column.header}
                </th>
              )
            })}
            {actions.length > 0 && <th scope="col" className="whitespace-nowrap px-6 py-3 font-medium">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {records.length === 0 ? (
            <tr><td colSpan={Math.max(columnCount, 1)}>{emptyState}</td></tr>
          ) : records.map((record) => (
            <tr key={record.id} className="border-b border-slate-50 last:border-0 dark:border-slate-800/50">
              {columns.map((column) => (
                <td key={column.id} className={`px-6 py-4 ${alignment[column.align ?? 'left']} ${column.className ?? ''}`}>
                  {column.render(record)}
                </td>
              ))}
              {actions.length > 0 && <td className="whitespace-nowrap px-6 py-4">
                <div className="flex items-center gap-1">
                  {actions.map((action) => (
                    <button key={action.id} type="button" onClick={() => action.onClick(record)}
                      aria-label={action.ariaLabel?.(record) ?? `${action.label} ${record.id}`}
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800">
                      {action.renderIcon?.(record) ?? action.label}
                    </button>
                  ))}
                </div>
              </td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
