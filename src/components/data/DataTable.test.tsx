import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { DataTable, type DataTableColumn } from './DataTable'
import { EmptyState } from '@/components/ui/EmptyState'
import { useTableControls, type TableSortField } from '@/hooks/useTableControls'

interface Row { id: string; name: string; value: number }
const rows: Row[] = [
  { id: 'row-2', name: 'Beta', value: 2 },
  { id: 'row-1', name: 'Alpha', value: 1 },
]
const sortableFields: TableSortField<Row>[] = [{ id: 'name', label: 'Name', getValue: (row) => row.name }]
const columns: DataTableColumn<Row>[] = [
  { id: 'name', header: 'Name', sortField: sortableFields[0], render: (row) => row.name },
  { id: 'value', header: 'Value', render: (row) => row.value, align: 'right' },
]

describe('DataTable', () => {
  it('renders semantic headers and typed cell content, with accessible sorting', () => {
    const onSort = vi.fn()
    render(<DataTable records={rows} columns={columns} sort={null} onSort={onSort} ariaLabel="Test records" />)
    const table = screen.getByRole('table', { name: 'Test records' })
    expect(within(table).getByRole('columnheader', { name: /Name/ })).toHaveAttribute('aria-sort', 'none')
    expect(within(table).getByRole('columnheader', { name: 'Value' })).toBeInTheDocument()
    expect(within(table).getByText('Beta')).toBeInTheDocument()
    fireEvent.click(within(table).getByRole('button', { name: /Name/ }))
    expect(onSort).toHaveBeenCalledWith('name')
  })

  it('renders a distinct empty state when no page records exist', () => {
    render(<DataTable records={[]} columns={columns} emptyState={<EmptyState title="No matches." />} />)
    expect(screen.getByRole('status')).toHaveTextContent('No matches.')
  })

  it('targets the record by stable ID after sort, search, and pagination', () => {
    const onAction = vi.fn()
    const Harness = () => {
      const table = useTableControls({
        records: rows,
        searchableFields: [(row: Row) => row.name],
        sortableFields,
        initialPageSize: 1,
      })
      return <>
        <button type="button" onClick={() => table.toggleSort('name')}>Sort</button>
        <DataTable records={table.records} columns={columns} sort={table.sort} onSort={table.toggleSort}
          actions={[{ id: 'inspect', label: 'Inspect', onClick: onAction }]} />
      </>
    }
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: 'Sort' }))
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Inspect row-1' }))
    expect(onAction).toHaveBeenCalledWith(rows[1])
  })
})
