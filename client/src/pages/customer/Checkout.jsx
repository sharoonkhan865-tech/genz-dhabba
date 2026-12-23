import { ArrowLeft, MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { useNow } from '../../hooks/useNow.js'
import { formatBookingSlot, formatMoney } from '../../utils/formatters.js'

const addressOptions = [
  {
    label: 'Home',
    address: 'House 12, Block 5, Gulshan-e-Iqbal, Karachi',
  },
  {
    label: 'Office',
    address: 'Floor 3, Tower B, I.I. Chundrigar Road, Karachi',
  },
]

function Checkout() {
  const now = useNow()
  const {
    address,
    setAddress,
    selectedSlot,
    cartItems,
    subtotal,
    deliveryFee,
    discount,
    promoCode,
    total,
    orderNote,
    setOrderNote,
  } = useDemoData()

  if (cartItems.length === 0) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Nothing to check out yet</h1>
          <p className="mt-2 text-sm text-muted">Add a meal to your cart before checkout.</p>
          <Button as={Link} className="mt-6" to="/customer/home">
            Browse restaurants
          </Button>
        </Card>
      </div>
    )
  }

  const selectedStartAt = new Date(`${selectedSlot.date}T${selectedSlot.time}:00`).getTime()
  if (selectedStartAt < now + 2 * 60 * 60_000) {
    return (
      <div className="min-h-[65vh] bg-surface px-5 py-16">
        <Card className="mx-auto max-w-xl p-10 text-center">
          <h1 className="text-2xl font-bold text-dark">Choose a later delivery slot</h1>
          <p className="mt-2 text-sm text-muted">
            Pre-bookings need to be placed at least 2 hours before the selected time.
          </p>
          <Button as={Link} className="mt-6" to="/customer/cart">
            Choose a time slot
          </Button>
        </Card>
      </div>
    )
  }

  const restaurantName = cartItems[0]?.restaurant

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-9 sm:px-8">
        <Link className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-dark" to="/customer/cart">
          <ArrowLeft size={16} /> Back to cart
        </Link>
        <div className="mx-auto my-6 flex max-w-lg items-center justify-between">
          {['Cart', 'Checkout', 'Payment', 'Done'].map((step, index) => (
            <div className="flex items-center gap-2" key={step}>
              <span
                className={`grid size-8 place-items-center rounded-full text-xs font-bold ${index <= 1 ? 'bg-primary text-white' : 'bg-white text-muted ring-1 ring-border'}`}
              >
                {index + 1}
              </span>
              <span className={`hidden text-xs font-semibold sm:block ${index === 1 ? 'text-primary' : 'text-muted'}`}>
                {step}
              </span>
            </div>
          ))}
        </div>

        <div className="grid items-start gap-6 xl:grid-cols-[800px_440px]">
          <div className="grid gap-5">
            <Card className="p-5 sm:p-6">
              <h1 className="text-lg font-bold text-dark">Delivery address</h1>
              <div className="mt-4 grid gap-3">
                {addressOptions.map((option) => (
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${address === option.address ? 'border-primary bg-orange-50' : 'border-border hover:border-orange-200'}`}
                    key={option.label}
                  >
                    <input
                      checked={address === option.address}
                      className="mt-1 accent-orange-500"
                      name="address"
                      onChange={() => setAddress(option.address)}
                      type="radio"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold text-dark">{option.label}</span>
                      <span className="mt-1 block text-sm text-muted">{option.address}</span>
                    </span>
                    {option.label === 'Home' && (
                      <span className="rounded-full bg-orange-100 px-2.5 py-1 text-xs font-semibold text-primary">
                        Default
                      </span>
                    )}
                  </label>
                ))}
              </div>
              <button
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary"
                onClick={() => setAddress('New address, Karachi')}
                type="button"
              >
                <MapPin size={16} /> Use a demo address
              </button>
            </Card>

            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-bold text-dark">Delivery time</h2>
                <Link className="text-sm font-semibold text-primary" to="/customer/cart">
                  Change
                </Link>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-surface px-4 py-3">
                  <p className="text-xs text-muted">Date</p>
                  <p className="mt-1 text-sm font-semibold text-dark">
                    {new Date(`${selectedSlot.date}T00:00:00`).toLocaleDateString('en-GB', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="rounded-xl bg-surface px-4 py-3">
                  <p className="text-xs text-muted">Time slot</p>
                  <p className="mt-1 text-sm font-semibold text-dark">
                    {formatBookingSlot(
                      new Date(`${selectedSlot.date}T${selectedSlot.time}:00`).toISOString(),
                    ).split(', ')[1]}
                  </p>
                </div>
              </div>
            </Card>

            <Card className="p-5 sm:p-6">
              <label className="grid gap-2 text-sm font-bold text-dark" htmlFor="restaurant-note">
                Note for restaurant (optional)
                <textarea
                  className="min-h-28 resize-y rounded-xl border border-border px-4 py-3 text-sm font-normal text-dark outline-none placeholder:text-muted focus:border-primary focus:ring-4 focus:ring-orange-100"
                  id="restaurant-note"
                  onChange={(event) => setOrderNote(event.target.value)}
                  placeholder="Example: Less spicy, please."
                  value={orderNote}
                />
              </label>
            </Card>
          </div>

          <Card className="p-6 xl:sticky xl:top-6">
            <h2 className="text-xl font-bold text-dark">Order summary</h2>
            <p className="mt-1 text-sm text-muted">{restaurantName}</p>
            <div className="mt-4 grid gap-3 border-y border-border py-4">
              {cartItems.map((item) => (
                <div className="flex justify-between gap-3 text-sm" key={item.id}>
                  <span className="text-muted">
                    {item.quantity} × {item.name}
                  </span>
                  <span className="shrink-0 font-medium text-dark">
                    {formatMoney(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="grid gap-3 border-b border-border py-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery fee</span>
                <span>{formatMoney(deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>{promoCode ? `Promo (${promoCode})` : 'Promo discount'}</span>
                <span className={`font-semibold ${discount > 0 ? 'text-green-700' : 'text-muted'}`}>
                  {discount > 0 ? `- ${formatMoney(discount)}` : formatMoney(0)}
                </span>
              </div>
            </div>
            <div className="flex justify-between py-4 font-bold text-dark">
              <span>Total</span>
              <span className="text-2xl">{formatMoney(total)}</span>
            </div>
            <p className="mb-4 rounded-xl bg-orange-50 px-3 py-3 text-xs font-medium text-primary">
              Delivery to {address} · {formatBookingSlot(`${selectedSlot.date}T${selectedSlot.time}:00`)}
            </p>
            <Button as={Link} className="w-full" to="/customer/payment">
              Proceed to Payment
            </Button>
            <Link
              className="mt-3 block rounded-xl border border-border px-4 py-3 text-center text-sm font-semibold text-dark hover:bg-surface"
              to="/customer/cart"
            >
              Back to Cart
            </Link>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default Checkout
