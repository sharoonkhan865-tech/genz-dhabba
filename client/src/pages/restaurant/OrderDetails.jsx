import { useMemo } from 'react'
import { ArrowLeft, MapPin, Phone } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatBookingSlot, formatMoney } from '../../utils/formatters.js'

const nextOrderStatus = {
  Accepted: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Completed',
}

function RestaurantOrderDetails() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { restaurantOrders, updateRestaurantOrder } = useDemoData()
  const order = useMemo(
    () => restaurantOrders.find((item) => item.id === orderId),
    [orderId, restaurantOrders],
  )

  if (!order) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Order not found</h1>
          <Button as={Link} className="mt-6" to="/restaurant/dashboard">Back to orders</Button>
        </Card>
      </div>
    )
  }

  function updateStatus(status) {
    updateRestaurantOrder(order.id, { status })
  }

  const nextStatus = nextOrderStatus[order.status]

  return (
    <div className="mx-auto max-w-5xl">
      <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/restaurant/dashboard">
        <ArrowLeft size={16} /> Orders
      </Link>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Pre-booked order</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-dark">{order.id}</h1>
        </div>
        <Pill status={order.status}>{order.status}</Pill>
      </div>
      <div className="mt-5 grid items-start gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(300px,0.7fr)]">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Customer</p>
              <h2 className="mt-1 text-lg font-bold text-dark">{order.customer}</h2>
              <a className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-primary" href={`tel:${order.phone.replaceAll(' ', '')}`}>
                <Phone size={15} /> {order.phone}
              </a>
            </div>
            <div className="rounded-xl bg-orange-50 px-4 py-3 text-right">
              <p className="text-xs text-muted">Delivery slot</p>
              <p className="mt-1 font-bold text-dark">{order.slot}</p>
              <p className="mt-1 text-xs text-muted">{formatBookingSlot(order.startAt).split(',')[0]}</p>
            </div>
          </div>
          <h2 className="mt-5 font-bold text-dark">Order items</h2>
          <div className="mt-3 divide-y divide-border">
            {order.items.map((item) => (
              <div className="flex justify-between gap-4 py-3 text-sm" key={item.name}>
                <span className="text-muted">{item.quantity} × {item.name}</span>
                <span className="font-semibold text-dark">{formatMoney(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 grid gap-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between gap-4"><span className="text-muted">Subtotal</span><span className="text-dark">{formatMoney(order.subtotal)}</span></div>
            <div className="flex justify-between gap-4"><span className="text-muted">Promotion</span><span className="text-green-700">−{formatMoney(order.promo)}</span></div>
            <div className="flex justify-between gap-4 pt-2 font-bold"><span className="text-dark">Total paid</span><span className="text-dark">{formatMoney(order.total)}</span></div>
          </div>
        </Card>
        <div className="grid gap-5">
          <Card className="p-5">
            <h2 className="font-bold text-dark">Delivery address</h2>
            <p className="mt-3 flex items-start gap-2 text-sm leading-6 text-muted">
              <MapPin className="mt-1 shrink-0 text-primary" size={16} /> {order.address}
            </p>
            <p className="mt-4 text-xs text-muted">Payment</p>
            <p className="mt-1 text-sm font-semibold text-dark">{order.payment}</p>
            {order.note && (
              <div className="mt-4 rounded-xl bg-amber-50 p-3">
                <p className="text-xs font-semibold text-amber-800">Customer note</p>
                <p className="mt-1 text-sm text-amber-800">{order.note}</p>
              </div>
            )}
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-dark">Update order status</h2>
            <p className="mt-2 text-sm leading-6 text-muted">
              Keep the customer informed as their pre-booked meal is prepared.
            </p>
            {order.status === 'Pending' ? (
              <div className="mt-5 grid gap-3">
                <Button onClick={() => updateStatus('Accepted')}>Accept order</Button>
                <Button className="border-red-200 text-red-600 hover:bg-red-50" onClick={() => updateStatus('Rejected')} variant="secondary">
                  Reject order
                </Button>
              </div>
            ) : nextStatus ? (
              <Button className="mt-5 w-full" onClick={() => updateStatus(nextStatus)}>
                Mark {nextStatus.toLowerCase()}
              </Button>
            ) : (
              <p className="mt-4 text-sm font-medium text-green-700">
                {order.status === 'Rejected' ? 'This order was rejected.' : 'This order is complete.'}
              </p>
            )}
            <Button className="mt-3 w-full" onClick={() => navigate('/restaurant/dashboard')} variant="secondary">
              Back to dashboard
            </Button>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default RestaurantOrderDetails
