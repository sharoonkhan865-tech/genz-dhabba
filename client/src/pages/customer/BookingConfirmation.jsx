import { useMemo } from 'react'
import { BadgeCheck } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { formatBookingSlot, formatMoney } from '../../utils/formatters.js'

function BookingConfirmation() {
  const { bookingId } = useParams()
  const { bookings } = useDemoData()
  const booking = useMemo(
    () => bookings.find((item) => item.id === bookingId),
    [bookingId, bookings],
  )

  if (!booking) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Booking details aren&apos;t available</h1>
          <p className="mt-2 text-sm text-muted">Return to your bookings to choose an order.</p>
          <Button as={Link} className="mt-6" to="/customer/bookings">My bookings</Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100vh-76px)] bg-surface px-5 py-10 sm:px-8">
      <Card className="mx-auto max-w-3xl p-6 text-center shadow-lg sm:p-10">
        <div className="mx-auto grid size-24 place-items-center rounded-full bg-green-50">
          <span className="grid size-16 place-items-center rounded-full bg-green-600 text-white">
            <BadgeCheck aria-label="Booking confirmed" size={36} />
          </span>
        </div>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-dark">Booking confirmed!</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-muted">
          Your meal is pre-booked. A rider will be assigned before your slot.
        </p>
        <span className="mt-5 inline-flex rounded-full bg-orange-100 px-4 py-2 text-sm font-semibold text-primary">
          Booking ID: {booking.id}
        </span>

        <div className="mt-7 rounded-2xl bg-surface p-5 text-left sm:p-7">
          {[
            ['Restaurant', booking.restaurant],
            ['Date and time', formatBookingSlot(booking.startAt)],
            ['Delivery address', booking.address ?? 'House 12, Block 5, Gulshan-e-Iqbal, Karachi'],
            ['Paid', `${formatMoney(booking.total)} (${booking.paymentMethod ?? 'Demo payment'})`],
          ].map(([label, value], index) => (
            <div
              className={`flex flex-col justify-between gap-1 py-3 text-sm sm:flex-row sm:gap-6 ${index < 3 ? 'border-b border-border' : ''}`}
              key={label}
            >
              <span className="text-muted">{label}</span>
              <span className="font-semibold text-dark sm:text-right">{value}</span>
            </div>
          ))}
        </div>

        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <Button as={Link} to={`/customer/tracking/${booking.id}`}>
            Track Order
          </Button>
          <Button as={Link} to="/customer/home" variant="secondary">
            Back to Home
          </Button>
        </div>
        <p className="mt-6 text-xs text-muted">We will remind you 1 hour before your slot.</p>
      </Card>
    </div>
  )
}

export default BookingConfirmation
