import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { TABLE_PAGE_SIZE_OPTIONS } from '@/hooks/useTableControls'

export interface ToolbarFilter {
  id: string
  label: string
  value: string
  options: readonly { value: string; label: string }[]
  onChange: (value: string) => void
}

interface TableToolbarProps {
  searchValue?: string
  onSearchChange?: (value: string) => void
  searchLabel?: string
  filters?: readonly ToolbarFilter[]
  pageSize?: number
  onPageSizeChange?: (value: number) => void
  sortValue?: string
  sortOptions?: readonly { value: string; label: string }[]
  onSortChange?: (value: string) => void
  resultCount?: number
  onReset?: () => void
  actions?: ReactNode
}

export function TableToolbar({
  searchValue,
  onSearchChange,
  searchLabel = 'Search records',
  filters = [],
  pageSize,
  onPageSizeChange,
  sortValue,
  sortOptions,
  onSortChange,
  resultCount,
  onReset,
  actions,
}: TableToolbarProps) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:flex-wrap sm:items-end">
      {onSearchChange && <div className="w-full sm:max-w-xs">
        <Input id="table-search" type="search" label={searchLabel} value={searchValue ?? ''}
          onChange={(event) => onSearchChange(event.target.value)} placeholder={searchLabel} />
      </div>}
      {filters.map((filter) => (
        <div key={filter.id} className="w-full space-y-1.5 sm:w-auto">
          <label htmlFor={`table-filter-${filter.id}`} className="block text-sm font-medium text-slate-700 dark:text-slate-300">{filter.label}</label>
          <select id={`table-filter-${filter.id}`} value={filter.value} onChange={(event) => filter.onChange(event.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:min-w-36">
            {filter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </div>
      ))}
      {onPageSizeChange && <div className="w-full space-y-1.5 sm:w-auto">
        <label htmlFor="table-page-size" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Rows per page</label>
        <select id="table-page-size" value={pageSize ?? TABLE_PAGE_SIZE_OPTIONS[0]} onChange={(event) => onPageSizeChange(Number(event.target.value))}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          {TABLE_PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size}</option>)}
        </select>
      </div>}
      {onSortChange && sortOptions && <div className="w-full space-y-1.5 sm:w-auto">
        <label htmlFor="table-sort" className="block text-sm font-medium text-slate-700 dark:text-slate-300">Sort by</label>
        <select id="table-sort" value={sortValue ?? ''} onChange={(event) => onSortChange(event.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
          <option value="">Default order</option>
          {sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </div>}
      {resultCount !== undefined && <p className="self-center text-sm text-slate-500 dark:text-slate-400">{resultCount} {resultCount === 1 ? 'record' : 'records'}</p>}
      {onReset && <Button type="button" variant="secondary" onClick={onReset} className="self-start sm:self-end">
        <RotateCcw aria-hidden="true" className="size-4" /> Reset filters
      </Button>}
      {actions && <div className="sm:ml-auto">{actions}</div>}
    </div>
  )
}
