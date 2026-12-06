import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './Button'

interface PaginationProps {
  page: number
  totalPages: number
  onPageChange: (page: number) => void
  totalCount?: number
  pageSize?: number
}

export function Pagination({ page, totalPages, onPageChange, totalCount, pageSize }: PaginationProps) {
  if (totalCount === 0 || (totalPages <= 1 && totalCount === undefined)) return null

  const start = totalCount === undefined || !pageSize ? undefined : (page - 1) * pageSize + 1
  const end = totalCount === undefined || !pageSize ? undefined : Math.min(page * pageSize, totalCount)

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
      <p className="text-sm text-slate-500 dark:text-slate-400" aria-live="polite">
        {start !== undefined && end !== undefined && totalCount !== undefined
          ? `Showing ${start}–${end} of ${totalCount}`
          : null}
        {start !== undefined && totalPages > 1 ? ' · ' : null}
        {totalPages > 1 && <>Page {page} of {totalPages}</>}
      </p>
      {totalPages > 1 && <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" />
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" />
        </Button>
      </div>}
    </div>
  )
}
