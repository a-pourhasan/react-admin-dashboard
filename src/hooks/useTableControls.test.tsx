import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useTableControls, type TableFilter, type TableSortField } from './useTableControls'

interface TestRecord {
  id: string
  name: string
  status: 'active' | 'inactive'
  score: number
  createdAt: string
}

const records: TestRecord[] = [
  { id: 'r3', name: 'Gamma Team', status: 'active', score: 8, createdAt: '2024-03-01' },
  { id: 'r1', name: 'Alpha Team', status: 'active', score: 2, createdAt: '2024-01-01' },
  { id: 'r2', name: 'Beta Team', status: 'inactive', score: 2, createdAt: '2024-02-01' },
  { id: 'r4', name: 'Delta Team', status: 'inactive', score: 4, createdAt: '2024-04-01' },
  { id: 'r5', name: 'Epsilon Team', status: 'active', score: 6, createdAt: '2024-05-01' },
  { id: 'r6', name: 'Zeta Team', status: 'active', score: 1, createdAt: '2024-06-01' },
]
const searchableFields: ((record: TestRecord) => unknown)[] = [
  (record) => record.id, (record) => record.name, (record) => record.status,
]
const filters: TableFilter<TestRecord>[] = [{
  id: 'status', label: 'Status', options: [
    { value: '', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' },
  ], getValue: (record) => record.status,
}]
const sortableFields: TableSortField<TestRecord>[] = [
  { id: 'name', label: 'Name', getValue: (record) => record.name },
  { id: 'score', label: 'Score', getValue: (record) => record.score, type: 'number' },
  { id: 'createdAt', label: 'Created', getValue: (record) => record.createdAt, type: 'date' },
]
const options = { records, searchableFields, filters, sortableFields, initialPageSize: 2 }

describe('useTableControls', () => {
  it('handles empty collections and whitespace-insensitive case-insensitive search', () => {
    const empty = renderHook(() => useTableControls({ ...options, records: [] }))
    expect(empty.result.current.records).toEqual([])
    expect(empty.result.current.totalCount).toBe(0)
    expect(empty.result.current.totalPages).toBe(0)

    const { result } = renderHook(() => useTableControls(options))
    act(() => result.current.setQuery('  aLpHa   TeAm  '))
    expect(result.current.records.map((record) => record.id)).toEqual(['r1'])
  })

  it('applies multiple filters and clears the page when controls change', () => {
    const { result } = renderHook(() => useTableControls(options))
    act(() => result.current.setFilter('status', 'inactive'))
    act(() => result.current.setQuery('team'))
    expect(result.current.records.map((record) => record.id)).toEqual(['r2', 'r4'])
    act(() => result.current.setPage(3))
    expect(result.current.page).toBe(1)
    act(() => result.current.setFilter('status', ''))
    expect(result.current.totalCount).toBe(6)
    expect(result.current.page).toBe(1)
  })

  it('sorts ascending and descending for strings, numbers, and dates deterministically', () => {
    const { result } = renderHook(() => useTableControls(options))
    act(() => result.current.toggleSort('name'))
    expect(result.current.filteredRecords.map((record) => record.name)).toEqual([
      'Alpha Team', 'Beta Team', 'Delta Team', 'Epsilon Team', 'Gamma Team', 'Zeta Team',
    ])
    act(() => result.current.toggleSort('score'))
    expect(result.current.filteredRecords.map((record) => record.id)).toEqual(['r6', 'r1', 'r2', 'r4', 'r5', 'r3'])
    act(() => result.current.toggleSort('score'))
    expect(result.current.filteredRecords.map((record) => record.id)).toEqual(['r3', 'r5', 'r4', 'r1', 'r2', 'r6'])
    act(() => result.current.setSortOrder('createdAt', 'desc'))
    expect(result.current.filteredRecords[0].id).toBe('r6')
  })

  it('paginates, changes page size, clamps after records are removed, and resets controls', () => {
    const { result, rerender } = renderHook(({ source }) => useTableControls({ ...options, records: source }), {
      initialProps: { source: records },
    })
    act(() => result.current.setPage(3))
    expect(result.current.records.map((record) => record.id)).toEqual(['r5', 'r6'])
    act(() => result.current.setPageSize(5))
    expect(result.current.page).toBe(1)
    act(() => result.current.setPage(2))
    rerender({ source: records.slice(0, 3) })
    expect(result.current.page).toBe(1)
    expect(result.current.records).toHaveLength(3)
    act(() => result.current.setQuery('Delta'))
    act(() => result.current.resetFilters())
    expect(result.current.query).toBe('')
    expect(result.current.sort).toBeNull()
    expect(result.current.pageSize).toBe(2)
    expect(result.current.totalCount).toBe(3)
  })

  it('does not mutate source order and preserves record IDs through derived results', () => {
    const source = [...records]
    const { result } = renderHook(() => useTableControls({ ...options, records: source }))
    act(() => result.current.setSortOrder('score', 'asc'))
    expect(source).toEqual(records)
    expect(result.current.records.map(({ id }) => id)).toEqual(['r6', 'r1'])
  })

  it('ignores stale selected filters when available filter values change', () => {
    const { result, rerender } = renderHook(({ currentFilters }) => useTableControls({
      ...options, filters: currentFilters,
    }), { initialProps: { currentFilters: filters } })
    act(() => result.current.setFilter('status', 'inactive'))
    rerender({ currentFilters: [{ ...filters[0], options: [{ value: '', label: 'All' }] }] })
    expect(result.current.filterValues).toEqual({})
    expect(result.current.totalCount).toBe(records.length)
  })
})
