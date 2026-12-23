import { useMemo } from 'react'
import { Check, Clock3, MapPin, Phone } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatBookingSlot, formatMoney } from '../../utils/formatters.js'

const trackingSteps = [
  { title: 'Booking confirmed', description: 'Your payment has been received.' },
  { title: 'Restaurant accepted', description: 'The restaurant is preparing your order.' },
  { title: 'Preparing your order', description: 'Freshly prepared for your selected slot.' },
  { title: 'Rider on the way', description: 'Your rider is bringing your order to you.' },
  { title: 'Delivered', description: 'Enjoy your meal!' },
]

function OrderTracking() {
  const { bookingId } = useParams()
  const { bookings, assignments } = useDemoData()
  const booking = useMemo(
    () => bookings.find((item) => item.id === bookingId),
    [bookingId, bookings],
  )
  const assignment = assignments.find((item) => item.id === bookingId)

  if (!booking) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Order not found</h1>
          <p className="mt-2 text-sm text-muted">Check your bookings for an active order.</p>
          <Button as={Link} className="mt-6" to="/customer/bookings">My bookings</Button>
        </Card>
      </div>
    )
  }

  const activeStep = {
    'Pre-booked': 0,
    Accepted: 1,
    Preparing: 2,
    Ready: 2,
    'On the way': 3,
    Delivered: 4,
  }[booking.status] ?? 0
  const isComplete = booking.status === 'Delivered'

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto grid max-w-[1160px] gap-5 px-5 py-9 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)] sm:px-8">
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted">Order {booking.id}</p>
              <h1 className="mt-1 text-2xl font-bold text-dark">Order tracking</h1>
            </div>
            <Pill status={booking.status}>{booking.status}</Pill>
          </div>
          {booking.status === 'Cancelled' ? (
            <Card className="border-red-100 p-6 text-sm text-red-700">
              This booking has been cancelled. You can browse restaurants to place a new order.
            </Card>
          ) : (
            <Card className="p-6 sm:p-8">
              <ol className="relative grid gap-0">
                {trackingSteps.map((step, index) => {
                  const done = isComplete || index < activeStep
                  const active = !isComplete && index === activeStep

                  return (
                    <li className="relative flex min-h-24 gap-4 last:min-h-0" key={step.title}>
                      {index < trackingSteps.length - 1 && (
                        <span className={`absolute left-[17px] top-9 h-full w-px ${done ? 'bg-green-500' : 'bg-border'}`} />
                      )}
                      <span className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full ${done ? 'bg-green-600 text-white' : active ? 'bg-primary text-white ring-4 ring-orange-100' : 'bg-surface text-muted ring-1 ring-border'}`}>
                        {done ? <Check size={17} /> : <span className="text-xs font-bold">{index + 1}</span>}
                      </span>
                      <span className="pb-6">
                        <span className={`block text-sm font-semibold ${done || active ? 'text-dark' : 'text-muted'}`}>
                          {step.title}
                          {active && <span className="ml-2 text-xs font-medium text-primary">Current</span>}
                        </span>
                        <span className="mt-1 block text-sm text-muted">{step.description}</span>
                      </span>
                    </li>
                  )
                })}
              </ol>
            </Card>
          )}
          {assignment && booking.status !== 'Delivered' && booking.status !== 'Cancelled' && (
            <Card className="mt-5 flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">Your rider</p>
                <p className="mt-1 font-bold text-dark">Bilal Ahmed</p>
                <p className="mt-1 text-sm text-muted">Delivery partner · {assignment.distance} away</p>
              </div>
              <a className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-white px-4 text-sm font-semibold text-dark hover:bg-surface" href="tel:+923001234567">
                <Phone size={16} /> Call rider
              </a>
            </Card>
          )}
        </div>

        <Card className="h-fit p-6">
          <h2 className="text-lg font-bold text-dark">{booking.restaurant}</h2>
          <div className="mt-4 flex items-start gap-3 border-b border-border pb-4 text-sm">
            <Clock3 className="mt-0.5 shrink-0 text-primary" size={17} />
            <div>
              <p className="font-semibold text-dark">Delivery slot</p>
              <p className="mt-1 text-muted">{formatBookingSlot(booking.startAt)}</p>
            </div>
          </div>
          <div className="mt-4 flex items-start gap-3 border-b border-border pb-4 text-sm">
            <MapPin className="mt-0.5 shrink-0 text-primary" size={17} />
            <div>
              <p className="font-semibold text-dark">Delivery address</p>
              <p className="mt-1 text-muted">{booking.address ?? 'House 12, Block 5, Gulshan-e-Iqbal, Karachi'}</p>
            </div>
          </div>
          <div className="mt-4 flex justify-between gap-4 text-sm">
            <span className="text-muted">Order total</span>
            <span className="font-bold text-dark">{formatMoney(booking.total)}</span>
          </div>
          <div className="mt-6 grid gap-2">
            <Button as={Link} to={`/customer/bookings/${booking.id}/manage`} variant="secondary">
              Manage booking
            </Button>
            <Button as={Link} to="/customer/bookings" variant="subtle">
              Back to bookings
            </Button>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default OrderTracking
