import { DataTable, type DataTableColumn } from '@/components/data/DataTable'
import { TableToolbar } from '@/components/data/TableToolbar'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Pagination } from '@/components/ui/Pagination'
import { useCurrency } from '@/hooks/useCurrency'
import { useTableControls, type TableFilter, type TableSortField } from '@/hooks/useTableControls'
import { formatDate } from '@/lib/utils'
import { useOrdersStore } from '@/store/ordersStore'
import type { FulfillmentStatus, Order, OrderStatus, PaymentStatus } from '@/types'

const orderBadge: Record<OrderStatus, 'success' | 'warning' | 'danger' | 'info'> = {
  completed: 'success', processing: 'warning', cancelled: 'danger', shipped: 'info',
}
const paymentBadge: Record<PaymentStatus, 'success' | 'warning' | 'danger' | 'default'> = {
  paid: 'success', pending: 'warning', refunded: 'danger', unknown: 'default',
}
const fulfillmentBadge: Record<FulfillmentStatus, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
  fulfilled: 'success', processing: 'warning', shipped: 'info', cancelled: 'danger', unknown: 'default',
}
const searchableFields: ((order: Order) => unknown)[] = [
  (order) => order.id, (order) => order.customer, (order) => order.email,
  (order) => order.status, (order) => order.payment, (order) => order.fulfillment,
]
const filters: TableFilter<Order>[] = [
  {
    id: 'status', label: 'Order status',
    options: [
      { value: '', label: 'All statuses' }, { value: 'completed', label: 'Completed' },
      { value: 'processing', label: 'Processing' }, { value: 'shipped', label: 'Shipped' },
      { value: 'cancelled', label: 'Cancelled' },
    ],
    getValue: (order) => order.status,
  },
  {
    id: 'payment', label: 'Payment',
    options: [
      { value: '', label: 'All payments' }, { value: 'paid', label: 'Paid' },
      { value: 'pending', label: 'Pending' }, { value: 'refunded', label: 'Refunded' },
      { value: 'unknown', label: 'Unknown' },
    ],
    getValue: (order) => order.payment,
  },
  {
    id: 'fulfillment', label: 'Fulfillment',
    options: [
      { value: '', label: 'All fulfillment' }, { value: 'processing', label: 'Processing' },
      { value: 'fulfilled', label: 'Fulfilled' }, { value: 'shipped', label: 'Shipped' },
      { value: 'cancelled', label: 'Cancelled' }, { value: 'unknown', label: 'Unknown' },
    ],
    getValue: (order) => order.fulfillment,
  },
]
const sortableFields: TableSortField<Order>[] = [
  { id: 'id', label: 'Order ID', getValue: (order) => order.id },
  { id: 'customer', label: 'Customer', getValue: (order) => order.customer },
  { id: 'total', label: 'Total', getValue: (order) => order.total, type: 'number' },
  { id: 'status', label: 'Status', getValue: (order) => order.status },
  { id: 'date', label: 'Date', getValue: (order) => order.date, type: 'date' },
]
function createColumns(formatCurrency: (amount: number) => string): DataTableColumn<Order>[] {
  return [
  { id: 'id', header: 'Order ID', sortField: sortableFields[0], render: (order) => <span className="whitespace-nowrap font-medium text-slate-900 dark:text-slate-100">{order.id}</span> },
  { id: 'customer', header: 'Customer', sortField: sortableFields[1], render: (order) => <div><div>{order.customer}</div><div className="text-xs text-slate-500">{order.email}</div></div> },
  { id: 'total', header: 'Total', sortField: sortableFields[2], render: (order) => <span className="whitespace-nowrap">{formatCurrency(order.total)}</span> },
  { id: 'status', header: 'Status', sortField: sortableFields[3], render: (order) => <Badge variant={orderBadge[order.status]}>{order.status}</Badge> },
  { id: 'payment', header: 'Payment', render: (order) => <Badge variant={paymentBadge[order.payment]}>{order.payment}</Badge> },
  { id: 'fulfillment', header: 'Fulfillment', render: (order) => <Badge variant={fulfillmentBadge[order.fulfillment]}>{order.fulfillment}</Badge> },
  { id: 'date', header: 'Date', sortField: sortableFields[4], render: (order) => <span className="whitespace-nowrap text-slate-500">{formatDate(order.date)}</span> },
  ]
}

export function OrdersPage() {
  const currency = useCurrency()
  const orders = useOrdersStore((state) => state.records)
  const table = useTableControls({ records: orders, searchableFields, filters, sortableFields })
  const columns = createColumns(currency.format)
  const totalRevenue = orders.filter((order) => order.status !== 'cancelled').reduce((sum, order) => sum + order.total, 0)

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Orders</h1>
        <p className="text-slate-500 dark:text-slate-400">{orders.length} orders · {currency.format(totalRevenue)} total (excl. cancelled)</p>
      </div>
      <Card>
        <CardHeader className="space-y-3">
          <CardTitle>Order History ({table.totalCount})</CardTitle>
          <TableToolbar searchLabel="Search orders" searchValue={table.query} onSearchChange={table.setQuery}
            filters={filters.map((filter) => ({
              id: filter.id, label: filter.label, options: filter.options,
              value: table.filterValues[filter.id] ?? '', onChange: (value) => table.setFilter(filter.id, value),
            }))}
            pageSize={table.pageSize} onPageSizeChange={table.setPageSize} resultCount={table.totalCount} onReset={table.resetFilters} />
        </CardHeader>
        <CardContent className="p-0">
          <DataTable records={table.records} columns={columns} sort={table.sort} onSort={table.toggleSort}
            ariaLabel="Orders" emptyState={orders.length === 0
              ? <EmptyState title="No orders available." description="There are no saved order records in this browser." />
              : <EmptyState title="No orders match these filters." description="Try changing your search or filters." />} />
          <Pagination page={table.page} totalPages={table.totalPages} pageSize={table.pageSize} totalCount={table.totalCount} onPageChange={table.setPage} />
        </CardContent>
      </Card>
    </div>
  )
}
