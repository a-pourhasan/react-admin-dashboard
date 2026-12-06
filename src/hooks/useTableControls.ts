import { useMemo, useState } from 'react'

export const TABLE_PAGE_SIZE_OPTIONS = [5, 10, 25] as const
export const DEFAULT_TABLE_PAGE_SIZE = 5

export interface TableFilter<T> {
  id: string
  label: string
  options: readonly { value: string; label: string }[]
  getValue: (record: T) => string
}

export interface TableSortField<T> {
  id: string
  label: string
  getValue: (record: T) => string | number | Date
  type?: 'string' | 'number' | 'date'
}

export interface UseTableControlsOptions<T extends { id: string }> {
  records: readonly T[]
  searchableFields: readonly ((record: T) => unknown)[]
  filters?: readonly TableFilter<T>[]
  sortableFields?: readonly TableSortField<T>[]
  initialPageSize?: number
}

function compareValues(a: string | number | Date, b: string | number | Date, type: TableSortField<unknown>['type']) {
  if (type === 'date' || a instanceof Date || b instanceof Date) {
    const left = a instanceof Date ? a.getTime() : Date.parse(String(a))
    const right = b instanceof Date ? b.getTime() : Date.parse(String(b))
    return (Number.isNaN(left) ? 0 : left) - (Number.isNaN(right) ? 0 : right)
  }
  if (type === 'number' || (typeof a === 'number' && typeof b === 'number')) {
    const left = typeof a === 'number' ? a : Number(a)
    const right = typeof b === 'number' ? b : Number(b)
    return (Number.isFinite(left) ? left : 0) - (Number.isFinite(right) ? right : 0)
  }
  return String(a).localeCompare(String(b), 'en', { numeric: true, sensitivity: 'base' })
}

export function useTableControls<T extends { id: string }>({
  records,
  searchableFields,
  filters = [],
  sortableFields = [],
  initialPageSize = DEFAULT_TABLE_PAGE_SIZE,
}: UseTableControlsOptions<T>) {
  const [query, setQueryState] = useState('')
  const [filterValues, setFilterValues] = useState<Record<string, string>>({})
  const [sort, setSort] = useState<{ id: string; direction: 'asc' | 'desc' } | null>(null)
  const [pagination, setPagination] = useState(() => ({ page: 1, records }))
  const [pageSize, setPageSizeState] = useState(initialPageSize)

  const activeFilterValues = useMemo(() => Object.fromEntries(
    filters.flatMap((filter) => {
      const selected = filterValues[filter.id]
      return selected && filter.options.some((option) => option.value === selected)
        ? [[filter.id, selected]]
        : []
    }),
  ), [filters, filterValues])

  const searchedAndFiltered = useMemo(() => {
    const normalizedQuery = query.trim().replace(/\s+/g, ' ').toLocaleLowerCase()
    return records.filter((record) => {
      const matchesSearch = !normalizedQuery || searchableFields.some((getValue) =>
        String(getValue(record) ?? '').toLocaleLowerCase().includes(normalizedQuery),
      )
      const matchesFilters = filters.every((filter) => {
        const selected = activeFilterValues[filter.id]
        return !selected || filter.getValue(record) === selected
      })
      return matchesSearch && matchesFilters
    })
  }, [records, query, searchableFields, filters, activeFilterValues])

  const sortedRecords = useMemo(() => {
    if (!sort) return [...searchedAndFiltered]
    const field = sortableFields.find((candidate) => candidate.id === sort.id)
    if (!field) return [...searchedAndFiltered]
    const direction = sort.direction === 'asc' ? 1 : -1
    return [...searchedAndFiltered].sort((left, right) => {
      const result = compareValues(field.getValue(left), field.getValue(right), field.type)
      return result === 0 ? left.id.localeCompare(right.id, 'en', { numeric: true }) : result * direction
    })
  }, [searchedAndFiltered, sort, sortableFields])

  const totalCount = sortedRecords.length
  const totalPages = Math.ceil(totalCount / pageSize)
  const requestedPage = pagination.records === records ? pagination.page : 1
  const currentPage = totalPages === 0 ? 1 : Math.min(Math.max(requestedPage, 1), totalPages)
  const paginatedRecords = useMemo(
    () => sortedRecords.slice((currentPage - 1) * pageSize, currentPage * pageSize),
    [sortedRecords, currentPage, pageSize],
  )

  const setQuery = (value: string) => {
    setQueryState(value)
    setPagination({ page: 1, records })
  }
  const setFilter = (id: string, value: string) => {
    setFilterValues((current) => {
      const next = { ...current }
      if (value) next[id] = value
      else delete next[id]
      return next
    })
    setPagination({ page: 1, records })
  }
  const setPage = (value: number) => setPagination({
    page: Math.min(Math.max(1, value), Math.max(totalPages, 1)), records,
  })
  const setPageSize = (value: number) => {
    if (!Number.isFinite(value) || value <= 0) return
    setPageSizeState(Math.floor(value))
    setPagination({ page: 1, records })
  }
  const toggleSort = (id: string) => {
    if (!sortableFields.some((field) => field.id === id)) return
    setSort((current) => current?.id === id
      ? { id, direction: current.direction === 'asc' ? 'desc' : 'asc' }
      : { id, direction: 'asc' })
    setPagination({ page: 1, records })
  }
  const setSortOrder = (id: string, direction: 'asc' | 'desc') => {
    if (!sortableFields.some((field) => field.id === id)) return
    setSort({ id, direction })
    setPagination({ page: 1, records })
  }
  const clearSort = () => {
    setSort(null)
    setPagination({ page: 1, records })
  }
  const resetFilters = () => {
    setQueryState('')
    setFilterValues({})
    setSort(null)
    setPagination({ page: 1, records })
    setPageSizeState(initialPageSize)
  }

  return {
    query,
    filterValues: activeFilterValues,
    sort,
    page: currentPage,
    pageSize,
    totalCount,
    totalPages,
    filteredRecords: sortedRecords,
    records: paginatedRecords,
    setQuery,
    setFilter,
    setPage,
    setPageSize,
    toggleSort,
    setSortOrder,
    clearSort,
    resetFilters,
  }
}
