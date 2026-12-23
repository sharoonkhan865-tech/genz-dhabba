import { CalendarClock, CalendarPlus, MapPin, Pencil, Route, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import Modal from '../../components/Modal.jsx'
import Pill from '../../components/Pill.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { demoRestaurants } from '../../data/demoRestaurants.js'
import { useNow } from '../../hooks/useNow.js'
import { formatBookingSlot, formatMoney, localDateValue } from '../../utils/formatters.js'

const filters = ['All', 'Upcoming', 'Past', 'Cancelled']
const timeSlots = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '19:00', '19:30', '20:00']

function getDefaultSchedule() {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return { date: localDateValue(tomorrow), time: '13:00' }
}

function scheduleToDate(date, time) {
  return new Date(`${date}T${time}:00`)
}

function formatTimeOption(time) {
  const [hours, minutes] = time.split(':').map(Number)
  const hour = hours % 12 || 12
  const period = hours >= 12 ? 'PM' : 'AM'
  return `${hour}:${String(minutes).padStart(2, '0')} ${period}`
}

function MyBookings() {
  const location = useLocation()
  const { bookings, addBooking, updateBooking } = useDemoData()
  const [filter, setFilter] = useState('All')
  const [dialog, setDialog] = useState(null)
  const [activeBooking, setActiveBooking] = useState(null)
  const [schedule, setSchedule] = useState(getDefaultSchedule)
  const [restaurantId, setRestaurantId] = useState(demoRestaurants[0].id)
  const [errorMessage, setErrorMessage] = useState('')
  const now = useNow()
  const [minimumDate] = useState(() => localDateValue(new Date()))

  const visibleBookings = useMemo(() => {
    return bookings.filter((booking) => {
      const isPast = new Date(booking.startAt).getTime() <= now || booking.status === 'Delivered'
      if (filter === 'Upcoming') {
        return !isPast && booking.status !== 'Cancelled'
      }
      if (filter === 'Past') return isPast
      if (filter === 'Cancelled') return booking.status === 'Cancelled'
      return true
    })
  }, [bookings, filter, now])

  function canEdit(booking) {
    return (
      booking.status !== 'Delivered' &&
      booking.status !== 'Cancelled' &&
      new Date(booking.startAt).getTime() - now >= 2 * 60 * 60_000
    )
  }

  function canCancel(booking) {
    return (
      booking.status !== 'Delivered' &&
      booking.status !== 'Cancelled' &&
      new Date(booking.startAt).getTime() - now >= 60 * 60_000
    )
  }

  function openCreate() {
    setActiveBooking(null)
    setSchedule(getDefaultSchedule())
    setRestaurantId(demoRestaurants[0].id)
    setErrorMessage('')
    setDialog('schedule')
  }

  function openEdit(booking) {
    if (!canEdit(booking)) return
    const startAt = new Date(booking.startAt)
    const hours = String(startAt.getHours()).padStart(2, '0')
    const minutes = String(startAt.getMinutes()).padStart(2, '0')
    setActiveBooking(booking)
    setSchedule({ date: localDateValue(startAt), time: `${hours}:${minutes}` })
    setRestaurantId(booking.restaurantId)
    setErrorMessage('')
    setDialog('schedule')
  }

  function saveSchedule(event) {
    event.preventDefault()
    const newStart = scheduleToDate(schedule.date, schedule.time)
    const originalBooking = activeBooking

    if (newStart.getTime() - now < 2 * 60 * 60_000) {
      setErrorMessage('Choose a time at least 2 hours from now.')
      return
    }

    if (originalBooking && !canEdit(originalBooking)) {
      setErrorMessage('Bookings can only be changed at least 2 hours before their time slot.')
      return
    }

    const restaurant = demoRestaurants.find((item) => item.id === restaurantId)
    if (!restaurant) {
      setErrorMessage('Choose a valid restaurant.')
      return
    }

    if (originalBooking) {
      updateBooking(originalBooking.id, {
        restaurantId: restaurant.id,
        restaurant: restaurant.name,
        startAt: newStart.toISOString(),
      })
    } else {
      const firstDish = restaurant.menu[0]
      addBooking({
        restaurantId: restaurant.id,
        restaurant: restaurant.name,
        items: `1 x ${firstDish.name}`,
        startAt: newStart.toISOString(),
        total: firstDish.price + 150,
        status: 'Pre-booked',
      })
    }

    setDialog(null)
    setErrorMessage('')
  }

  function cancelBooking() {
    if (activeBooking && canCancel(activeBooking)) {
      updateBooking(activeBooking.id, { status: 'Cancelled' })
      setDialog(null)
      setActiveBooking(null)
    }
  }

  function renderBookingActions(booking) {
    const isUpcoming = new Date(booking.startAt).getTime() > now
    if (booking.status === 'Cancelled') {
      return <span className="text-xs text-muted">Booking cancelled</span>
    }
    if (isUpcoming) {
      return (
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <Button
            className="min-h-9 px-3 text-xs"
            onClick={() => {
              setActiveBooking(booking)
              setDialog('track')
            }}
            variant="subtle"
          >
            <Route size={14} /> Track
          </Button>
          <Button
            as={Link}
            className="min-h-9 px-3 text-xs"
            to={`/customer/bookings/${booking.id}/manage`}
            variant="secondary"
          >
            Manage
          </Button>
          <Button
            className="min-h-9 px-3 text-xs"
            disabled={!canEdit(booking)}
            onClick={() => openEdit(booking)}
            title={canEdit(booking) ? 'Change booking details' : 'Changes close 2 hours before the slot'}
            variant="secondary"
          >
            <Pencil size={14} /> Edit
          </Button>
          <Button
            className="min-h-9 border-red-200 px-3 text-xs text-red-600 hover:bg-red-50"
            disabled={!canCancel(booking)}
            onClick={() => {
              setActiveBooking(booking)
              setDialog('cancel')
            }}
            title={canCancel(booking) ? 'Cancel booking' : 'Cancellation closes 1 hour before the slot'}
            variant="secondary"
          >
            <XCircle size={14} /> Cancel
          </Button>
        </div>
      )
    }

    return (
      <div className="flex flex-wrap gap-2 sm:justify-end">
        <Button
          className="min-h-9 px-3 text-xs"
          onClick={() => {
            setActiveBooking(booking)
            setRestaurantId(booking.restaurantId)
            setDialog('rate')
          }}
          variant="secondary"
        >
          Rate & review
        </Button>
        <Button
          as={Link}
          className="min-h-9 px-3 text-xs"
          to={`/customer/bookings/${booking.id}/review`}
          variant="subtle"
        >
          Full review
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface">
      <section className="mx-auto max-w-[1280px] px-5 py-10 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-dark">My Bookings</h1>
            <p className="mt-2 text-sm text-muted">
              Review, update, and track your pre-booked meals.
            </p>
          </div>
          <Button onClick={openCreate}>
            <CalendarPlus size={18} /> Create booking
          </Button>
        </div>

        {location.state?.createdBooking && (
          <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Booking {location.state.createdBooking} confirmed. Your restaurant will prepare your
            order for the selected time slot.
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-2.5">
          {filters.map((item) => (
            <Chip active={filter === item} key={item} onClick={() => setFilter(item)}>
              {item}
              {item === 'All' && <span className="ml-1 text-xs">{bookings.length}</span>}
            </Chip>
          ))}
        </div>

        <div className="my-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800">
          <CalendarClock className="mt-0.5 shrink-0" size={18} />
          <p>
            You can change a booking until <strong>2 hours before</strong> its slot and cancel
            until <strong>1 hour before</strong>. Unavailable actions are disabled on each booking.
          </p>
        </div>

        <div className="grid gap-4">
          {visibleBookings.map((booking) => (
            <Card className="grid gap-4 p-4 sm:grid-cols-[108px_1fr_auto] sm:items-center sm:p-5" key={booking.id}>
              <div className="grid h-24 place-items-center rounded-xl bg-gradient-to-br from-orange-100 to-amber-50 text-3xl font-bold text-primary">
                {booking.restaurant.charAt(0)}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-dark">{booking.restaurant}</h2>
                  <Pill status={booking.status}>{booking.status}</Pill>
                </div>
                <p className="mt-1 text-xs font-medium text-muted">{booking.id}</p>
                <p className="mt-2 text-sm text-muted">{booking.items}</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-medium text-dark">
                  <CalendarClock className="text-primary" size={16} />
                  {formatBookingSlot(booking.startAt)}
                </p>
                <p className="mt-1 flex items-center gap-2 text-xs text-muted">
                  <MapPin size={14} /> Delivery to Gulshan-e-Iqbal, Karachi
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:items-end">
                <div className="sm:text-right">
                  <p className="text-xs text-muted">Total</p>
                  <p className="text-xl font-bold text-dark">{formatMoney(booking.total)}</p>
                </div>
                {renderBookingActions(booking)}
              </div>
            </Card>
          ))}
          {visibleBookings.length === 0 && (
            <Card className="p-12 text-center">
              <p className="font-semibold text-dark">No {filter.toLowerCase()} bookings</p>
              <p className="mt-2 text-sm text-muted">Create a booking to plan your next meal.</p>
            </Card>
          )}
        </div>
      </section>

      {dialog === 'schedule' && (
        <Modal
          onClose={() => setDialog(null)}
          title={activeBooking ? 'Change date and time' : 'Create a new booking'}
        >
          <form className="grid gap-4" onSubmit={saveSchedule}>
            <label className="grid gap-1.5 text-sm font-medium text-dark">
              Restaurant
              <select
                className="min-h-11 rounded-xl border border-border bg-white px-3.5 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                onChange={(event) => setRestaurantId(event.target.value)}
                required
                value={restaurantId}
              >
                {demoRestaurants.map((restaurant) => (
                  <option key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-medium text-dark">
                Date
                <input
                  className="min-h-11 rounded-xl border border-border px-3.5 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                  min={minimumDate}
                  onChange={(event) => setSchedule((current) => ({ ...current, date: event.target.value }))}
                  required
                  type="date"
                  value={schedule.date}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-dark">
                Time slot
                <select
                  className="min-h-11 rounded-xl border border-border px-3.5 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                  onChange={(event) => setSchedule((current) => ({ ...current, time: event.target.value }))}
                  required
                  value={schedule.time}
                >
                  {timeSlots.map((time) => (
                    <option key={time} value={time}>
                      {formatTimeOption(time)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="text-xs text-muted">Bookings must be made or changed at least 2 hours ahead.</p>
            {errorMessage && (
              <p className="text-sm text-red-600" role="alert">
                {errorMessage}
              </p>
            )}
            <div className="mt-2 flex justify-end gap-3">
              <Button onClick={() => setDialog(null)} variant="secondary">
                Back
              </Button>
              <Button type="submit">{activeBooking ? 'Save changes' : 'Create booking'}</Button>
            </div>
          </form>
        </Modal>
      )}

      {dialog === 'cancel' && activeBooking && (
        <Modal onClose={() => setDialog(null)} title="Cancel this booking?">
          <p className="text-sm leading-6 text-muted">
            Cancel {activeBooking.id} at {activeBooking.restaurant}? A refund of{' '}
            <strong className="text-dark">{formatMoney(activeBooking.total)}</strong> will be sent
            to your original payment method.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button onClick={() => setDialog(null)} variant="secondary">
              Keep booking
            </Button>
            <Button
              className="bg-red-600 hover:bg-red-700 focus-visible:outline-red-600"
              onClick={cancelBooking}
            >
              Cancel booking
            </Button>
          </div>
        </Modal>
      )}

      {dialog === 'track' && activeBooking && (
        <Modal onClose={() => setDialog(null)} title={`Order ${activeBooking.id}`}>
          <Pill status={activeBooking.status}>{activeBooking.status}</Pill>
          <p className="mt-4 text-sm leading-6 text-muted">
            {activeBooking.restaurant} is preparing your pre-booked meal for{' '}
            {formatBookingSlot(activeBooking.startAt)}. Your rider assignment will appear here.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button
              as={Link}
              onClick={() => setDialog(null)}
              to={`/customer/tracking/${activeBooking.id}`}
              variant="secondary"
            >
              Full tracking
            </Button>
            <Button onClick={() => setDialog(null)}>Done</Button>
          </div>
        </Modal>
      )}

      {dialog === 'rate' && (
        <Modal onClose={() => setDialog(null)} title="Rate your meal">
          <p className="text-sm text-muted">
            How was your order from {demoRestaurants.find((item) => item.id === restaurantId)?.name}?
          </p>
          <div className="mt-5 flex gap-2">
            {[1, 2, 3, 4, 5].map((rating) => (
              <button
                aria-label={`${rating} stars`}
                className="text-2xl text-amber-400 hover:scale-110"
                key={rating}
                onClick={() => setErrorMessage(`Thanks for rating ${rating} out of 5!`)}
                type="button"
              >
                ★
              </button>
            ))}
          </div>
          {errorMessage && <p className="mt-3 text-sm text-green-700">{errorMessage}</p>}
          <div className="mt-6 flex justify-end gap-3">
            <Button
              as={Link}
              onClick={() => setDialog(null)}
              to={`/customer/bookings/${activeBooking?.id}/review`}
              variant="secondary"
            >
              Full review
            </Button>
            <Button onClick={() => setDialog(null)}>Done</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default MyBookings
