import { useEffect, useState } from 'react'
import { ArrowLeft, CalendarClock, CircleAlert } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Modal from '../../components/Modal.jsx'
import Pill from '../../components/Pill.jsx'
import { useNow } from '../../hooks/useNow.js'
import {
  deleteBooking,
  getApiErrorMessage,
  getBooking,
  updateBooking,
} from '../../services/api.js'
import { formatBookingSlot, formatMoney, localDateValue } from '../../utils/formatters.js'

const timeSlots = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '19:00', '19:30', '20:00']

function mapBooking(booking) {
  return {
    ...booking,
    restaurant: booking.restaurant_name,
    items: booking.items_summary,
    startAt: booking.slot_time,
    total: booking.total_amount,
  }
}

function ManageBooking() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const now = useNow()
  const [booking, setBooking] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [showCancel, setShowCancel] = useState(false)

  useEffect(() => {
    let isCurrent = true

    async function loadBooking() {
      setIsLoading(true)
      try {
        const result = await getBooking(bookingId)
        if (isCurrent) {
          const nextBooking = mapBooking(result.booking)
          const start = new Date(nextBooking.startAt)
          setBooking(nextBooking)
          setDate(localDateValue(start))
          setTime(`${String(start.getHours()).padStart(2, '0')}:${String(start.getMinutes()).padStart(2, '0')}`)
          setErrorMessage('')
        }
      } catch (error) {
        if (isCurrent) setErrorMessage(getApiErrorMessage(error, 'Unable to load this booking.'))
      } finally {
        if (isCurrent) setIsLoading(false)
      }
    }

    loadBooking()
    return () => {
      isCurrent = false
    }
  }, [bookingId])

  if (isLoading) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center text-sm text-muted">Loading booking…</Card>
      </div>
    )
  }

  if (!booking) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Booking not found</h1>
          {errorMessage && <p className="mt-2 text-sm text-red-600" role="alert">{errorMessage}</p>}
          <Button as={Link} className="mt-6" to="/customer/bookings">My bookings</Button>
        </Card>
      </div>
    )
  }

  const minutesUntilBooking = new Date(booking.startAt).getTime() - now
  const canEdit = booking.status !== 'Delivered' && booking.status !== 'Cancelled' && minutesUntilBooking >= 2 * 60 * 60_000
  const canCancel = booking.status !== 'Delivered' && booking.status !== 'Cancelled' && minutesUntilBooking >= 60 * 60_000
  const minimumDate = localDateValue(new Date(now))

  async function saveChanges(event) {
    event.preventDefault()
    const newStartAt = new Date(`${date}T${time}:00`)
    if (!canEdit) {
      setErrorMessage('Changes close 2 hours before the selected booking slot.')
      return
    }
    if (newStartAt.getTime() - now < 2 * 60 * 60_000) {
      setErrorMessage('Choose a time at least 2 hours from now.')
      return
    }
    setIsSaving(true)
    try {
      const result = await updateBooking(booking.id, { slot_time: newStartAt.toISOString() })
      setBooking(mapBooking(result.booking))
      setErrorMessage('')
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to update this booking.'))
    } finally {
      setIsSaving(false)
    }
  }

  async function cancelBooking() {
    if (!canCancel) return
    setIsSaving(true)
    try {
      await deleteBooking(booking.id)
      navigate('/customer/bookings')
    } catch (error) {
      setErrorMessage(getApiErrorMessage(error, 'Unable to cancel this booking.'))
      setShowCancel(false)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-4xl px-5 py-9 sm:px-8">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/customer/bookings">
          <ArrowLeft size={16} /> My bookings
        </Link>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-muted">Booking {booking.id}</p>
            <h1 className="mt-1 text-2xl font-bold text-dark">Manage booking</h1>
          </div>
          <Pill status={booking.status}>{booking.status}</Pill>
        </div>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_320px]">
          <Card className="p-5 sm:p-6">
            <div className="flex items-start gap-3 border-b border-border pb-5">
              <span className="grid size-12 place-items-center rounded-xl bg-orange-50 text-lg font-bold text-primary">
                {booking.restaurant.charAt(0)}
              </span>
              <div>
                <h2 className="font-bold text-dark">{booking.restaurant}</h2>
                <p className="mt-1 text-sm text-muted">{booking.items}</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-medium text-dark">
                  <CalendarClock className="text-primary" size={16} />
                  {formatBookingSlot(booking.startAt)}
                </p>
              </div>
            </div>
            <form className="mt-5 grid gap-4 sm:grid-cols-2" onSubmit={saveChanges}>
              <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="booking-date">
                Change date
                <input
                  className="min-h-11 rounded-xl border border-border px-3.5 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100 disabled:bg-surface"
                  disabled={!canEdit}
                  id="booking-date"
                  min={minimumDate}
                  onChange={(event) => setDate(event.target.value)}
                  required
                  type="date"
                  value={date}
                />
              </label>
              <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="booking-time">
                Change time slot
                <select
                  className="min-h-11 rounded-xl border border-border px-3.5 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100 disabled:bg-surface"
                  disabled={!canEdit}
                  id="booking-time"
                  onChange={(event) => setTime(event.target.value)}
                  required
                  value={time}
                >
                  {timeSlots.map((item) => (
                    <option key={item} value={item}>
                      {new Date(`2000-01-01T${item}:00`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </option>
                  ))}
                </select>
              </label>
              {!canEdit && (
                <p className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-5 text-amber-800 sm:col-span-2">
                  <CircleAlert className="mt-0.5 shrink-0" size={16} />
                  Booking changes are unavailable within 2 hours of the scheduled slot.
                </p>
              )}
              {errorMessage && <p className="text-sm text-red-600 sm:col-span-2" role="alert">{errorMessage}</p>}
              <div className="flex flex-wrap gap-3 sm:col-span-2">
                <Button disabled={!canEdit || isSaving} type="submit">
                  {isSaving ? 'Saving…' : 'Save changes'}
                </Button>
                <Button
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  disabled={!canCancel || isSaving}
                  onClick={() => setShowCancel(true)}
                  type="button"
                  variant="secondary"
                >
                  Cancel booking
                </Button>
              </div>
            </form>
          </Card>
          <Card className="h-fit p-5">
            <h2 className="font-bold text-dark">Booking summary</h2>
            <div className="mt-4 flex justify-between gap-4 border-b border-border pb-4 text-sm">
              <span className="text-muted">Total paid</span>
              <span className="font-bold text-dark">{formatMoney(booking.total)}</span>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted">
              Changes are allowed until 2 hours before your slot. You can cancel until 1 hour before.
            </p>
            <Button
              as={Link}
              className="mt-5 w-full"
              to={`/customer/tracking/${booking.id}`}
              variant="secondary"
            >
              Track order
            </Button>
          </Card>
        </div>
      </div>

      {showCancel && (
        <Modal onClose={() => setShowCancel(false)} title="Cancel this booking?">
          <p className="text-sm leading-6 text-muted">
            Your booking at <strong className="text-dark">{booking.restaurant}</strong> will be cancelled.
            Cancellation is available until 1 hour before the slot.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button disabled={isSaving} onClick={() => setShowCancel(false)} variant="secondary">Keep booking</Button>
            <Button className="bg-red-600 hover:bg-red-700" disabled={isSaving} onClick={cancelBooking}>
              {isSaving ? 'Cancelling…' : 'Confirm cancellation'}
            </Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default ManageBooking
