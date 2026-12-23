import { ArrowRight, Clock3, MapPin, Plus, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import Modal from '../../components/Modal.jsx'
import { useDemoData } from '../../context/useDemoData.js'
import { getRestaurant } from '../../data/demoRestaurants.js'
import { formatMoney } from '../../utils/formatters.js'

function RestaurantMenu() {
  const { id } = useParams()
  const restaurant = getRestaurant(id)
  const {
    addCartItem,
    cartItems,
    replaceCartWithItem,
    subtotal,
    deliveryFee,
    total,
  } = useDemoData()
  const [category, setCategory] = useState('Popular')
  const [switchItem, setSwitchItem] = useState(null)
  const categories = ['Popular', ...new Set(restaurant.menu.map((item) => item.category))]
  const filteredItems = useMemo(
    () =>
      category === 'Popular'
        ? restaurant.menu
        : restaurant.menu.filter((item) => item.category === category),
    [category, restaurant.menu],
  )

  function addItem(item) {
    const cartItem = {
      ...item,
      restaurantId: restaurant.id,
      restaurant: restaurant.name,
    }
    const currentRestaurant = cartItems[0]?.restaurantId

    if (currentRestaurant && currentRestaurant !== restaurant.id) {
      setSwitchItem(cartItem)
      return
    }

    addCartItem(cartItem)
  }

  function confirmSwitch() {
    replaceCartWithItem(switchItem)
    setSwitchItem(null)
  }

  const cartRestaurant = cartItems[0]?.restaurant ?? restaurant.name

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8">
        <Card className="grid gap-6 p-4 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:p-5">
          <div
            className={`grid h-32 place-items-center rounded-xl bg-gradient-to-br ${restaurant.accent} text-4xl font-bold text-primary`}
          >
            {restaurant.name.charAt(0)}
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-dark">{restaurant.name}</h1>
            <p className="mt-2 flex items-center gap-2 text-sm text-muted">
              <Star aria-hidden="true" className="fill-amber-400 text-amber-400" size={16} />
              <span className="font-semibold text-dark">{restaurant.rating}</span>
              ({restaurant.reviews} reviews)
            </p>
            <p className="mt-2 text-sm text-muted">
              {restaurant.cuisines.join(', ')} · {restaurant.area}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                Open until {restaurant.openUntil}
              </span>
              <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-primary">
                Pre-booking available
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-orange-100 bg-orange-50 p-4 sm:min-w-56">
            <p className="text-xs text-muted">Next free slot</p>
            <p className="mt-1 text-lg font-bold text-dark">Today, 1:00 PM</p>
            <p className="mt-1 flex items-center gap-1 text-xs text-muted">
              <Clock3 size={14} /> Delivery in {restaurant.deliveryTime}
            </p>
          </div>
        </Card>

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[200px_minmax(480px,1fr)_336px]">
          <Card className="p-3">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-muted">
              Categories
            </p>
            <div className="flex flex-wrap gap-2 xl:flex-col">
              {categories.map((item) => (
                <button
                  className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${category === item ? 'bg-orange-100 text-primary' : 'text-muted hover:bg-surface hover:text-dark'}`}
                  key={item}
                  onClick={() => setCategory(item)}
                  type="button"
                >
                  {item}
                </button>
              ))}
            </div>
            <p className="mt-5 border-t border-border px-3 pt-4 text-xs leading-5 text-muted">
              <MapPin className="mb-1 inline text-primary" size={14} />{' '}
              {restaurant.area}
            </p>
          </Card>

          <section aria-label={`${category} menu items`} className="grid gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-dark">{category}</h2>
              <Chip onClick={() => setCategory('Popular')}>Popular</Chip>
            </div>
            {filteredItems.map((item, index) => (
              <Card className="flex items-center gap-4 p-4 sm:p-5" key={item.id}>
                <div
                  className={`grid size-16 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${restaurant.accent} text-xl font-bold text-primary`}
                >
                  {item.name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-bold text-dark">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted">
                    {item.description}
                  </p>
                  <p className="mt-2 font-semibold text-dark">{formatMoney(item.price)}</p>
                </div>
                <Button
                  aria-label={`Add ${item.name} to cart`}
                  className="min-h-10 shrink-0 px-3"
                  onClick={() => addItem(item)}
                  variant="secondary"
                >
                  <Plus size={16} /> <span className="hidden sm:inline">Add</span>
                </Button>
                {index === 0 && <span className="sr-only">Popular item</span>}
              </Card>
            ))}
          </section>

          <Card className="p-5 xl:sticky xl:top-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-dark">Your pre-booking</h2>
                <p className="mt-1 text-xs text-muted">{cartRestaurant}</p>
              </div>
              <span className="rounded-full bg-orange-50 px-2.5 py-1 text-xs font-semibold text-primary">
                {cartItems.reduce((sum, item) => sum + item.quantity, 0)} items
              </span>
            </div>
            <div className="my-4 grid gap-3 border-y border-border py-4">
              {cartItems.length === 0 ? (
                <p className="py-2 text-sm text-muted">Your cart is empty. Add a dish to begin.</p>
              ) : (
                cartItems.map((item) => (
                  <div className="flex items-start justify-between gap-3 text-sm" key={item.id}>
                    <span className="min-w-0 text-muted">
                      {item.quantity} × {item.name}
                    </span>
                    <span className="shrink-0 font-semibold text-dark">
                      {formatMoney(item.price * item.quantity)}
                    </span>
                  </div>
                ))
              )}
            </div>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{formatMoney(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span>Delivery fee</span>
                <span>{formatMoney(deliveryFee)}</span>
              </div>
              <div className="mt-2 flex justify-between border-t border-border pt-3 font-bold text-dark">
                <span>Total</span>
                <span>{formatMoney(total)}</span>
              </div>
            </div>
            <div className="mt-5 rounded-xl bg-orange-50 px-3 py-3 text-center text-xs font-medium text-primary">
              Choose a date and time slot next
            </div>
            {cartItems.length > 0 ? (
              <Button as={Link} className="mt-4 w-full" to="/customer/cart">
                Select Time Slot <ArrowRight size={17} />
              </Button>
            ) : (
              <Button className="mt-4 w-full" disabled>
                Add an item to continue
              </Button>
            )}
            <p className="mt-3 text-center text-xs text-muted">You can edit items on the next step</p>
          </Card>
        </div>
      </div>

      {switchItem && (
        <Modal onClose={() => setSwitchItem(null)} title="Start a new order?">
          <p className="text-sm leading-6 text-muted">
            Your cart has items from {cartItems[0].restaurant}. Switching to {restaurant.name} will
            replace those items.
          </p>
          <div className="mt-6 flex justify-end gap-3">
            <Button onClick={() => setSwitchItem(null)} variant="secondary">
              Keep current cart
            </Button>
            <Button onClick={confirmSwitch}>Start new order</Button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default RestaurantMenu
