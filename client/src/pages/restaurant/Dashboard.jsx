import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import StatCard from '../../components/StatCard.jsx'
import Table from '../../components/Table.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatMoney } from '../../utils/formatters.js'

const slotOrders = [
  ['1 PM', 8],
  ['2 PM', 4],
  ['3 PM', 2],
  ['7 PM', 7],
  ['8 PM', 9],
  ['9 PM', 5],
]

function RestaurantDashboard() {
  const { restaurantOrders: orders, updateRestaurantOrder } = useDemoData()

  function updateOrder(orderId, status) {
    updateRestaurantOrder(orderId, { status })
  }

  const columns = [
    { key: 'slot', label: 'Slot' },
    { key: 'id', label: 'Order' },
    { key: 'customer', label: 'Customer' },
    { key: 'total', label: 'Total', render: (total) => formatMoney(total) },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <Pill status={status}>{status}</Pill>,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (_, order) =>
        (
          <div className="flex flex-wrap gap-2">
            {order.status === 'Pending' && (
              <>
            <Button
              className="min-h-9 px-3 text-xs"
              onClick={() => updateOrder(order.id, 'Accepted')}
              variant="subtle"
            >
              Accept
            </Button>
            <Button
              className="min-h-9 border-red-200 px-3 text-xs text-red-600 hover:bg-red-50"
              onClick={() => updateOrder(order.id, 'Rejected')}
              variant="secondary"
            >
              Reject
            </Button>
              </>
            )}
            <Button
              as={Link}
              className="min-h-9 px-3 text-xs"
              to={`/restaurant/orders/${order.id}`}
              variant="secondary"
            >
              Details
            </Button>
          </div>
        ),
    },
  ]

  const pendingCount = orders.filter((order) => order.status === 'Pending').length

  return (
    <section className="mx-auto max-w-[1160px]">
      <div className="mb-6">
        <p className="text-sm font-medium text-muted">Karachi Biryani House · Gulshan</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Dashboard</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Today's orders" value="18" note="4 more than yesterday" />
        <StatCard label="Waiting for you" value={pendingCount} note="Reply within 30 minutes" tone="warning" />
        <StatCard label="Revenue today" value="Rs. 32,400" note="Pre-booked orders" tone="success" />
        <StatCard label="Upcoming slots" value="6" note="Next: 1:00 PM" tone="info" />
      </div>

      <div className="mt-7 grid items-start gap-5 2xl:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="overflow-hidden" id="orders">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 pb-3">
            <div>
              <h2 className="text-lg font-bold text-dark">Upcoming pre-booked orders</h2>
              <p className="mt-1 text-sm text-muted">Review new orders and respond within 30 minutes.</p>
            </div>
            <Button as={Link} className="min-h-9 px-3 text-xs" to="/restaurant/menu" variant="secondary">
              Manage menu
            </Button>
          </div>
          <Table className="rounded-none border-0" columns={columns} rows={orders} />
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-dark">Orders per time slot</h2>
          <div className="mt-5 grid gap-4">
            {slotOrders.map(([slot, count]) => (
              <div className="grid grid-cols-[44px_1fr_20px] items-center gap-2" key={slot}>
                <span className="text-xs text-muted">{slot}</span>
                <div className="h-5 overflow-hidden rounded-full bg-surface">
                  <div
                    className={`h-full rounded-full ${count >= 8 ? 'bg-primary' : 'bg-orange-200'}`}
                    style={{ width: `${count * 10}%` }}
                  />
                </div>
                <span className="text-xs font-semibold text-dark">{count}</span>
              </div>
            ))}
          </div>
          <div className="mt-5 border-t border-border pt-4">
            <p className="text-sm font-semibold text-dark">Need to update your dishes?</p>
            <Link className="mt-2 inline-block text-sm font-semibold text-primary" to="/restaurant/menu">
              Open Menu Management →
            </Link>
          </div>
        </Card>
      </div>

      {pendingCount > 0 && (
        <Card className="mt-5 border-amber-200 bg-amber-50 p-5">
          <h2 className="font-bold text-amber-800">{pendingCount} orders are waiting for your reply</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-amber-800">
            Please accept or reject each pre-booked order within 30 minutes, so the customer is told
            early and a rider can be assigned.
          </p>
          <a
            className="mt-4 inline-flex rounded-lg bg-dark px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            href="#orders"
          >
            Review orders
          </a>
        </Card>
      )}

    </section>
  )
}

export default RestaurantDashboard
