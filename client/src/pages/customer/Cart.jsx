import { ArrowLeft, ArrowRight, CalendarClock, Minus, Plus, Tag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { useNow } from '../../hooks/useNow.js'
import { formatMoney, localDateValue } from '../../utils/formatters.js'

const timeSlots = [
  '12:00',
  '12:30',
  '1:00 PM',
  '1:30 PM',
  '2:00 PM',
  '2:30 PM',
  '3:00 PM',
  '3:30 PM',
  '7:00 PM',
  '7:30 PM',
  '8:00 PM',
  '8:30 PM',
]

function getNextDates() {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date()
    date.setDate(date.getDate() + index)
    return date
  })
}

function getTimeValue(slot) {
  if (slot.includes('M')) {
    const [time, period] = slot.split(' ')
    let [hours, minutes] = time.split(':').map(Number)
    if (period === 'PM' && hours !== 12) hours += 12
    if (period === 'AM' && hours === 12) hours = 0
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`
  }
  return slot
}

function Cart() {
  const {
    cartItems,
    changeCartQuantity,
    selectedSlot,
    setSelectedSlot,
    promoCode,
    setPromoCode,
    subtotal,
    discount,
    deliveryFee,
    total,
  } = useDemoData()
  const [promoInput, setPromoInput] = useState(promoCode)
  const [promoMessage, setPromoMessage] = useState('')
  const dateOptions = getNextDates()
  const now = useNow()

  function isSlotAvailable(slot, index, date = selectedSlot.date) {
    const slotDate = new Date(`${date}T${getTimeValue(slot)}:00`)
    return slotDate.getTime() >= now + 2 * 60 * 60_000 && ![5, 9].includes(index)
  }

  function selectTime(slot, index) {
    if (!isSlotAvailable(slot, index)) return
    setSelectedSlot((current) => ({ ...current, time: getTimeValue(slot) }))
  }

  function selectDate(date) {
    const existingSlot = timeSlots.find(
      (slot, index) =>
        getTimeValue(slot) === selectedSlot.time && isSlotAvailable(slot, index, date),
    )
    const firstAvailableSlot = timeSlots.find((slot, index) => isSlotAvailable(slot, index, date))

    setSelectedSlot({
      date,
      time: getTimeValue(existingSlot ?? firstAvailableSlot ?? ''),
    })
  }

  function applyPromo() {
    if (promoInput.trim().toUpperCase() === 'GENZ20') {
      setPromoCode('GENZ20')
      setPromoMessage('GENZ20 applied: 20% off')
    } else {
      setPromoCode('')
      setPromoMessage('That promo code is not valid.')
    }
  }

  function formatTimeLabel(slot) {
    const time = getTimeValue(slot)
    return new Date(`2000-01-01T${time}:00`).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const selectedSlotAvailable = timeSlots.some(
    (slot, index) =>
      getTimeValue(slot) === selectedSlot.time && isSlotAvailable(slot, index),
  )

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-9 sm:px-8">
        <div className="mb-7">
          <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/customer/home">
            <ArrowLeft size={16} /> Continue browsing
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-dark">Your cart and time slot</h1>
        </div>
        {cartItems.length === 0 ? (
          <Card className="px-6 py-16 text-center">
            <h2 className="text-xl font-bold text-dark">Your cart is empty</h2>
            <p className="mt-2 text-sm text-muted">Add a meal from a restaurant to continue.</p>
            <Button as={Link} className="mt-6" to="/customer/home">
              Explore restaurants
            </Button>
          </Card>
        ) : (
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,780px)_460px]">
            <div className="grid gap-5">
              <Card className="p-5 sm:p-6">
                <h2 className="mb-4 font-bold text-dark">Cart items</h2>
                <div className="divide-y divide-border">
                  {cartItems.map((item) => (
                    <div className="flex items-center gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4" key={item.id}>
                      <div className="grid size-12 shrink-0 place-items-center rounded-xl bg-orange-50 font-bold text-primary">
                        {item.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-dark">{item.name}</h3>
                        <p className="mt-1 text-xs text-muted">{formatMoney(item.price)} each</p>
                      </div>
                      <div className="flex items-center gap-1 rounded-xl border border-border p-1">
                        <button
                          aria-label={`Decrease ${item.name} quantity`}
                          className="grid size-7 place-items-center rounded-lg text-muted hover:bg-surface"
                          onClick={() => changeCartQuantity(item.id, item.quantity - 1)}
                          type="button"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                        <button
                          aria-label={`Increase ${item.name} quantity`}
                          className="grid size-7 place-items-center rounded-lg text-primary hover:bg-orange-50"
                          onClick={() => changeCartQuantity(item.id, item.quantity + 1)}
                          type="button"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="w-20 text-right text-sm font-semibold text-dark">
                        {formatMoney(item.price * item.quantity)}
                      </span>
                      <button
                        aria-label={`Remove ${item.name}`}
                        className="grid size-8 place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600"
                        onClick={() => changeCartQuantity(item.id, 0)}
                        type="button"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5 sm:p-6">
                <h2 className="mb-4 font-bold text-dark">Choose date</h2>
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {dateOptions.map((date) => {
                    const value = localDateValue(date)
                    const isSelected = selectedSlot.date === value
                    return (
                      <button
                        aria-pressed={isSelected}
                        className={`rounded-xl border px-2 py-3 text-center transition ${isSelected ? 'border-primary bg-primary text-white' : 'border-border bg-white text-dark hover:border-orange-200'}`}
                        key={value}
                        onClick={() => selectDate(value)}
                        type="button"
                      >
                        <span className={`block text-xs ${isSelected ? 'text-white/80' : 'text-muted'}`}>
                          {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </span>
                        <span className="mt-1 block text-lg font-bold">{date.getDate()}</span>
                      </button>
                    )
                  })}
                </div>
              </Card>

              <Card className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-bold text-dark">Choose time slot</h2>
                    <p className="mt-1 text-xs text-muted">Slots must be booked at least 2 hours ahead.</p>
                  </div>
                  <span className="text-xs text-muted">Greyed slots are full or too soon.</span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {timeSlots.map((slot, index) => {
                    const value = getTimeValue(slot)
                    const disabled = !isSlotAvailable(slot, index)
                    const isSelected = selectedSlot.time === value
                    return (
                      <button
                        aria-pressed={isSelected}
                        className={`min-h-11 rounded-xl border px-2 text-sm font-medium transition ${disabled ? 'cursor-not-allowed border-border bg-surface text-slate-300' : isSelected ? 'border-primary bg-orange-50 text-primary' : 'border-border bg-white text-dark hover:border-orange-300'}`}
                        disabled={disabled}
                        key={`${selectedSlot.date}-${slot}`}
                        onClick={() => selectTime(slot, index)}
                        title={disabled ? 'This slot is full or less than 2 hours away' : undefined}
                        type="button"
                      >
                        {formatTimeLabel(slot)}
                      </button>
                    )
                  })}
                </div>
              </Card>
            </div>

            <Card className="p-6 xl:sticky xl:top-6">
              <h2 className="text-xl font-bold text-dark">Order summary</h2>
              <div className="mt-5 grid gap-3 border-b border-border pb-5 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>{formatMoney(subtotal)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Delivery fee</span>
                  <span>{formatMoney(deliveryFee)}</span>
                </div>
                <div className="flex justify-between text-muted">
                  <span>Promo discount</span>
                  <span className="font-semibold text-green-700">
                    {discount > 0 ? `- ${formatMoney(discount)}` : formatMoney(0)}
                  </span>
                </div>
                <div className="mt-2 flex justify-between border-t border-border pt-4 text-base font-bold text-dark">
                  <span>Total</span>
                  <span className="text-xl">{formatMoney(total)}</span>
                </div>
              </div>
              <div className="mt-5 flex gap-2">
                <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border px-3">
                  <Tag aria-hidden="true" className="shrink-0 text-muted" size={16} />
                  <input
                    className="h-11 min-w-0 w-full text-sm outline-none"
                    onChange={(event) => setPromoInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault()
                        applyPromo()
                      }
                    }}
                    placeholder="Promo code"
                    value={promoInput}
                  />
                </label>
                <Button onClick={applyPromo} variant="secondary">
                  Apply
                </Button>
              </div>
              {promoMessage && (
                <p className={`mt-2 text-xs ${promoCode ? 'text-green-700' : 'text-red-600'}`}>
                  {promoMessage}
                </p>
              )}
              {promoCode && (
                <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
                  GENZ20 applied: 20% off
                </p>
              )}
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-orange-100 bg-orange-50 px-4 py-3">
                <CalendarClock className="text-primary" size={19} />
                <div>
                  <p className="text-xs text-muted">Your slot</p>
                  <p className="mt-1 text-sm font-semibold text-dark">
                    {new Date(`${selectedSlot.date}T00:00:00`).toLocaleDateString('en-GB', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                    })}{' '}
                    · {formatTimeLabel(selectedSlot.time)}
                  </p>
                </div>
              </div>
              {selectedSlotAvailable ? (
                <Button as={Link} className="mt-5 w-full" to="/customer/checkout">
                  Continue to Checkout <ArrowRight size={17} />
                </Button>
              ) : (
                <Button className="mt-5 w-full" disabled>
                  No available time slot
                </Button>
              )}
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}

export default Cart
