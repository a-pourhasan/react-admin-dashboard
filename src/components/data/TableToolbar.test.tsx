import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TableToolbar } from './TableToolbar'
import { Pagination } from '@/components/ui/Pagination'

describe('TableToolbar and Pagination', () => {
  it('provides labeled search, filter, page-size, and reset controls', () => {
    const onSearch = vi.fn()
    const onFilter = vi.fn()
    const onPageSize = vi.fn()
    const onReset = vi.fn()
    render(<TableToolbar searchValue="" onSearchChange={onSearch} searchLabel="Search users"
      filters={[{ id: 'status', label: 'Status', value: '', options: [{ value: '', label: 'All' }, { value: 'active', label: 'Active' }], onChange: onFilter }]}
      pageSize={5} onPageSizeChange={onPageSize} resultCount={12} onReset={onReset} />)
    fireEvent.change(screen.getByLabelText('Search users'), { target: { value: 'Sarah' } })
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'active' } })
    fireEvent.change(screen.getByLabelText('Rows per page'), { target: { value: '10' } })
    fireEvent.click(screen.getByRole('button', { name: /Reset filters/ }))
    expect(onSearch).toHaveBeenCalledWith('Sarah')
    expect(onFilter).toHaveBeenCalledWith('active')
    expect(onPageSize).toHaveBeenCalledWith(10)
    expect(onReset).toHaveBeenCalledOnce()
    expect(screen.getByText('12 records')).toBeInTheDocument()
  })

  it('shows accurate ranges, disables pagination at boundaries, and handles single or empty results', () => {
    const onPageChange = vi.fn()
    const { rerender } = render(<Pagination page={1} totalPages={3} totalCount={12} pageSize={5} onPageChange={onPageChange} />)
    expect(screen.getByText(/Showing 1.5 of 12.*Page 1 of 3/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    fireEvent.click(screen.getByRole('button', { name: 'Next page' }))
    expect(onPageChange).toHaveBeenCalledWith(2)

    rerender(<Pagination page={3} totalPages={3} totalCount={12} pageSize={5} onPageChange={onPageChange} />)
    expect(screen.getByText(/Showing 11.12 of 12.*Page 3 of 3/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
    rerender(<Pagination page={1} totalPages={1} totalCount={1} pageSize={5} onPageChange={onPageChange} />)
    expect(screen.getByText(/Showing 1.1 of 1/)).toBeInTheDocument()
    rerender(<Pagination page={1} totalPages={0} totalCount={0} pageSize={5} onPageChange={onPageChange} />)
    expect(screen.queryByRole('button', { name: 'Next page' })).not.toBeInTheDocument()
  })
})
