import { useMemo } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { TableToolbar } from '@/components/data/TableToolbar'
import { useCurrency } from '@/hooks/useCurrency'
import { useTableControls, type TableFilter, type TableSortField } from '@/hooks/useTableControls'
import { useProductsStore } from '@/store/productsStore'
import type { Product, ProductStatus } from '@/types'

const statusVariant: Record<ProductStatus, 'success' | 'warning' | 'danger'> = {
  in_stock: 'success', low_stock: 'warning', out_of_stock: 'danger',
}
const statusLabel: Record<ProductStatus, string> = {
  in_stock: 'In stock', low_stock: 'Low stock', out_of_stock: 'Out of stock',
}
const searchableFields: ((product: Product) => unknown)[] = [
  (product) => product.id, (product) => product.name, (product) => product.category, (product) => product.status,
]
const sortableFields: TableSortField<Product>[] = [
  { id: 'name', label: 'Name', getValue: (product) => product.name },
  { id: 'category', label: 'Category', getValue: (product) => product.category },
  { id: 'price', label: 'Price', getValue: (product) => product.price, type: 'number' },
  { id: 'stock', label: 'Stock', getValue: (product) => product.stock, type: 'number' },
  { id: 'status', label: 'Status', getValue: (product) => statusLabel[product.status] },
]

export function ProductsPage() {
  const currency = useCurrency()
  const products = useProductsStore((state) => state.records)
  const filters = useMemo<TableFilter<Product>[]>(() => {
    const categories = [...new Set(products.map((product) => product.category))].sort()
    return [
      {
        id: 'category', label: 'Category',
        options: [{ value: '', label: 'All categories' }, ...categories.map((category) => ({ value: category, label: category }))],
        getValue: (product) => product.category,
      },
      {
        id: 'status', label: 'Status',
        options: [
          { value: '', label: 'All statuses' },
          { value: 'in_stock', label: 'In stock' },
          { value: 'low_stock', label: 'Low stock' },
          { value: 'out_of_stock', label: 'Out of stock' },
        ],
        getValue: (product) => product.status,
      },
    ]
  }, [products])
  const table = useTableControls({ records: products, searchableFields, filters, sortableFields })
  const sortValue = table.sort ? `${table.sort.id}:${table.sort.direction}` : ''

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Products</h1>
        <p className="text-slate-500 dark:text-slate-400">Inventory and catalog management</p>
      </div>
      <Card>
        <TableToolbar searchLabel="Search products" searchValue={table.query} onSearchChange={table.setQuery}
          filters={filters.map((filter) => ({
            id: filter.id, label: filter.label, options: filter.options,
            value: table.filterValues[filter.id] ?? '', onChange: (value) => table.setFilter(filter.id, value),
          }))}
          sortValue={sortValue}
          sortOptions={sortableFields.flatMap((field) => [
            { value: `${field.id}:asc`, label: `${field.label} ascending` },
            { value: `${field.id}:desc`, label: `${field.label} descending` },
          ])}
          onSortChange={(value) => {
            if (!value) table.clearSort()
            else {
              const [id, direction] = value.split(':')
              if (direction === 'asc' || direction === 'desc') table.setSortOrder(id, direction)
            }
          }}
          pageSize={table.pageSize} onPageSizeChange={table.setPageSize} resultCount={table.totalCount} onReset={table.resetFilters} />
      </Card>

      {table.totalCount === 0 ? (
        <EmptyState title={products.length === 0 ? 'No products available.' : 'No products match these filters.'}
          description={products.length === 0 ? 'There are no saved product records in this browser.' : 'Try changing your search or filters.'} />
      ) : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {table.records.map((product) => (
          <Card key={product.id} className="overflow-hidden transition-shadow hover:shadow-md">
            <CardContent className="space-y-4">
              <div className="flex items-start justify-between">
                <span className="text-4xl" role="img" aria-label={product.name}>{product.image}</span>
                <Badge variant={statusVariant[product.status]}>{statusLabel[product.status]}</Badge>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-slate-100">{product.name}</h3>
                <p className="text-sm text-slate-500">{product.category}</p>
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                <span className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{currency.format(product.price)}</span>
                <span className="text-sm text-slate-500">{product.stock} in stock</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>}
      <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.totalCount} onPageChange={table.setPage} />
    </div>
  )
}
