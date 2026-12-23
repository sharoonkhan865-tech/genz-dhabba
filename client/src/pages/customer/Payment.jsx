import { useState } from 'react'
import { ArrowLeft, CreditCard, ShieldCheck, Wallet } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { useNow } from '../../hooks/useNow.js'
import { formatBookingSlot, formatMoney } from '../../utils/formatters.js'

const paymentMethods = [
  { id: 'card', title: 'Debit / Credit Card', description: 'Visa or Mastercard', icon: CreditCard },
  { id: 'jazzcash', title: 'JazzCash', description: 'Pay with your JazzCash wallet', icon: Wallet },
  { id: 'easypaisa', title: 'Easypaisa', description: 'Pay with your Easypaisa wallet', icon: Wallet },
]

function Payment() {
  const navigate = useNavigate()
  const now = useNow()
  const {
    cartItems,
    selectedSlot,
    address,
    orderNote,
    subtotal,
    deliveryFee,
    discount,
    promoCode,
    total,
    addBooking,
    addPayment,
    setCartItems,
    setOrderNote,
  } = useDemoData()
  const [method, setMethod] = useState('card')

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">No order is ready for payment</h1>
          <p className="mt-2 text-sm text-muted">Add items to your cart to continue.</p>
          <Button as={Link} className="mt-6" to="/customer/home">Browse restaurants</Button>
        </Card>
      </div>
    )
  }

  const slotStart = new Date(`${selectedSlot.date}T${selectedSlot.time}:00`).getTime()
  if (slotStart < now + 2 * 60 * 60_000) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Choose a later delivery slot</h1>
          <p className="mt-2 text-sm text-muted">Pre-bookings must be placed at least 2 hours ahead.</p>
          <Button as={Link} className="mt-6" to="/customer/cart">Change time slot</Button>
        </Card>
      </div>
    )
  }

  const restaurantName = cartItems[0].restaurant
  const itemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  function completePayment(event) {
    event.preventDefault()

    const firstItem = cartItems[0]
    const booking = addBooking({
      restaurantId: firstItem.restaurantId,
      restaurant: firstItem.restaurant,
      items: cartItems.map((item) => `${item.quantity} x ${item.name}`).join(', '),
      startAt: new Date(`${selectedSlot.date}T${selectedSlot.time}:00`).toISOString(),
      total,
      status: 'Pre-booked',
      address,
      note: orderNote,
      paymentMethod: paymentMethods.find((item) => item.id === method)?.title,
    })

    addPayment({
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      bookingId: booking.id,
      restaurant: restaurantName,
      method: paymentMethods.find((item) => item.id === method)?.title,
      amount: total,
      status: 'Paid',
    })
    setCartItems([])
    setOrderNote('')
    navigate(`/customer/booking-confirmation/${booking.id}`, { replace: true })
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-9 sm:px-8">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/customer/checkout">
          <ArrowLeft size={16} /> Back to checkout
        </Link>
        <div className="mx-auto my-6 flex max-w-lg items-center justify-between">
          {['Cart', 'Checkout', 'Payment', 'Done'].map((step, index) => (
            <div className="flex items-center gap-2" key={step}>
              <span className={`grid size-8 place-items-center rounded-full text-xs font-bold ${index <= 2 ? 'bg-primary text-white' : 'bg-white text-muted ring-1 ring-border'}`}>
                {index + 1}
              </span>
              <span className={`hidden text-xs font-semibold sm:block ${index === 2 ? 'text-primary' : 'text-muted'}`}>
                {step}
              </span>
            </div>
          ))}
        </div>

        <form className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(320px,1fr)]" onSubmit={completePayment}>
          <Card className="p-5 sm:p-6">
            <h1 className="text-lg font-bold text-dark">Payment method</h1>
            <div className="mt-5 grid gap-3">
              {paymentMethods.map(({ id, title, description, icon: Icon }) => (
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${method === id ? 'border-primary bg-orange-50 ring-1 ring-primary' : 'border-border hover:border-orange-200'}`}
                  key={id}
                >
                  <input
                    checked={method === id}
                    className="mt-1 accent-orange-500"
                    name="payment-method"
                    onChange={() => setMethod(id)}
                    type="radio"
                  />
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-primary">
                    <Icon aria-hidden="true" size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-dark">{title}</span>
                    <span className="mt-1 block text-sm text-muted">{description}</span>
                  </span>
                  {id === 'card' && (
                    <span className="flex gap-1">
                      <Pill status="accepted">VISA</Pill>
                      <Pill status="pending">MC</Pill>
                    </span>
                  )}
                </label>
              ))}
            </div>

            {method === 'card' ? (
              <div className="mt-5 grid gap-4 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 sm:p-5">
                <label className="grid gap-1.5 text-sm font-medium text-dark sm:col-span-2" htmlFor="card-number">
                  Card number
                  <input
                    autoComplete="cc-number"
                    className="h-11 rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                    id="card-number"
                    inputMode="numeric"
                    maxLength={19}
                    pattern="[0-9 ]{16,19}"
                    placeholder="0000 0000 0000 0000"
                    required
                    defaultValue="4242 4242 4242 4242"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="expiry">
                  Expiry date
                  <input
                    autoComplete="cc-exp"
                    className="h-11 rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                    id="expiry"
                    maxLength={5}
                    pattern="(0[1-9]|1[0-2])\/[0-9]{2}"
                    placeholder="MM / YY"
                    required
                    defaultValue="08/28"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium text-dark" htmlFor="cvv">
                  CVV
                  <input
                    autoComplete="cc-csc"
                    className="h-11 rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                    id="cvv"
                    inputMode="numeric"
                    maxLength={4}
                    pattern="[0-9]{3,4}"
                    placeholder="123"
                    required
                    defaultValue="123"
                  />
                </label>
                <label className="grid gap-1.5 text-sm font-medium text-dark sm:col-span-2" htmlFor="cardholder">
                  Name on card
                  <input
                    autoComplete="cc-name"
                    className="h-11 rounded-xl border border-border bg-white px-3.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                    id="cardholder"
                    placeholder="Enter name"
                    required
                    defaultValue="Demo Customer"
                  />
                </label>
                <p className="text-xs leading-5 text-muted sm:col-span-2">
                  Demo only: sample card fields are not sent or stored.
                </p>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm leading-6 text-blue-800">
                This demo will confirm the booking without contacting a wallet provider.
              </div>
            )}
          </Card>

          <Card className="p-6 xl:sticky xl:top-6">
            <h2 className="text-xl font-bold text-dark">Payment summary</h2>
            <div className="mt-5 grid gap-3 border-b border-border pb-5 text-sm">
              {[
                ['Booking', restaurantName],
                ['Date', new Date(`${selectedSlot.date}T00:00:00`).toLocaleDateString('en-GB')],
                ['Time slot', formatBookingSlot(`${selectedSlot.date}T${selectedSlot.time}:00`).split(', ')[1]],
                ['Items', `${itemCount} items`],
              ].map(([label, value]) => (
                <div className="flex justify-between gap-4" key={label}>
                  <span className="text-muted">{label}</span>
                  <span className="text-right font-medium text-dark">{value}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted">Subtotal</span>
                <span className="text-dark">{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted">Delivery fee</span>
                <span className="text-dark">{formatMoney(deliveryFee)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted">Promo {promoCode}</span>
                  <span className="font-medium text-green-700">−{formatMoney(discount)}</span>
                </div>
              )}
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="font-semibold text-dark">Amount to pay</span>
              <span className="text-2xl font-bold text-dark">{formatMoney(total)}</span>
            </div>
            <div className="mt-5 flex items-start gap-3 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-blue-800">
              <ShieldCheck className="mt-0.5 shrink-0" size={18} />
              Demo payment only. Your card details are never stored.
            </div>
            <Button className="mt-5 w-full" type="submit">
              Pay {formatMoney(total)}
            </Button>
            <p className="mt-3 text-center text-xs text-muted">
              Selected method: {paymentMethods.find((item) => item.id === method)?.title}
            </p>
          </Card>
        </form>
      </div>
    </div>
  )
}

export default Payment
