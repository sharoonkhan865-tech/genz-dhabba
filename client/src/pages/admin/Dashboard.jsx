import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import StatCard from '../../components/StatCard.jsx'
import Table from '../../components/Table.jsx'
import { formatMoney } from '../../utils/formatters.js'

const revenueByDay = [
  ['Mon', 110],
  ['Tue', 140],
  ['Wed', 100],
  ['Thu', 160],
  ['Fri', 190],
  ['Sat', 200],
  ['Sun', 170],
]

const orderStatuses = [
  { label: 'Pre-booked', count: 420, progress: 70, status: 'Pre-booked' },
  { label: 'Preparing', count: 180, progress: 32, status: 'Preparing' },
  { label: 'On the way', count: 95, progress: 18, status: 'On the way' },
  { label: 'Delivered', count: 580, progress: 95, status: 'Delivered' },
]

const recentOrders = [
  {
    id: 'GD-20481',
    customer: 'Ali Raza',
    restaurant: 'Karachi Biryani House',
    slot: '21 Nov, 1:00 PM',
    amount: 1430,
    status: 'Pre-booked',
  },
  {
    id: 'GD-20484',
    customer: 'Sara Khan',
    restaurant: 'Karachi Biryani House',
    slot: '21 Nov, 1:00 PM',
    amount: 2100,
    status: 'Preparing',
  },
  {
    id: 'GD-20470',
    customer: 'Usman Ali',
    restaurant: 'Pizza Corner',
    slot: '21 Nov, 12:30 PM',
    amount: 1850,
    status: 'On the way',
  },
  {
    id: 'GD-20455',
    customer: 'Hina Malik',
    restaurant: 'Lahore Tikka Point',
    slot: '20 Nov, 8:00 PM',
    amount: 2240,
    status: 'Delivered',
  },
  {
    id: 'GD-20431',
    customer: 'Zain Ahmed',
    restaurant: 'Zaiqa Dhaba',
    slot: '19 Nov, 1:30 PM',
    amount: 1120,
    status: 'Late',
  },
]

function AdminDashboard() {
  const columns = [
    { key: 'id', label: 'Order' },
    { key: 'customer', label: 'Customer' },
    { key: 'restaurant', label: 'Restaurant' },
    { key: 'slot', label: 'Time slot' },
    { key: 'amount', label: 'Amount', render: (amount) => formatMoney(amount) },
    { key: 'status', label: 'Status', render: (status) => <Pill status={status}>{status}</Pill> },
  ]

  return (
    <section className="mx-auto max-w-[1160px]">
      <div className="mb-6">
        <p className="text-sm font-medium text-muted">Overview of Genz Dhabba</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">Admin Dashboard</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatCard label="Total orders" value="1,284" note="+12% this week" />
        <StatCard label="Revenue" value="Rs. 1.9M" note="This month" tone="success" />
        <StatCard label="Active users" value="3,462" note="287 new this week" tone="info" />
        <StatCard label="Late orders" value="9" note="Needs attention" tone="danger" />
      </div>

      <div className="mt-6 grid gap-5 2xl:grid-cols-[1.4fr_0.9fr]">
        <Card className="p-5 sm:p-6">
          <h2 className="font-bold text-dark">Revenue (last 7 days)</h2>
          <div className="mt-6 flex h-56 items-end justify-around gap-3 border-b border-border px-1">
            {revenueByDay.map(([day, value]) => (
              <div className="flex h-full flex-1 flex-col items-center justify-end gap-2" key={day}>
                <div
                  aria-label={`${day}: Rs. ${value},000`}
                  className={`w-full max-w-12 rounded-t-lg ${day === 'Sat' ? 'bg-primary' : 'bg-orange-100'}`}
                  style={{ height: `${value / 2.2}%` }}
                  title={`${day}: Rs. ${value},000`}
                />
                <span className="text-xs text-muted">{day}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5 sm:p-6">
          <h2 className="font-bold text-dark">Orders by status</h2>
          <div className="mt-5 grid gap-5">
            {orderStatuses.map((status) => (
              <div key={status.label}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <Pill status={status.status}>{status.label}</Pill>
                  <span className="font-bold text-dark">{status.count}</span>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-surface">
                  <div
                    className={`h-full rounded-full ${status.status === 'Delivered' ? 'bg-green-500' : status.status === 'Preparing' ? 'bg-blue-500' : status.status === 'On the way' ? 'bg-amber-500' : 'bg-primary'}`}
                    style={{ width: `${status.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-6 overflow-hidden" id="orders">
        <div className="p-5 pb-3">
          <h2 className="text-lg font-bold text-dark">Recent orders</h2>
        </div>
        <Table className="rounded-none border-0" columns={columns} rows={recentOrders} />
      </Card>
    </section>
  )
}

export default AdminDashboard
