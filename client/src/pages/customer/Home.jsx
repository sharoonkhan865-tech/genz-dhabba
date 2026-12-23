import { Clock3, MapPin, Search, Star } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import { demoRestaurants, restaurantCategories } from '../../data/demoRestaurants.js'

function CustomerHome() {
  const navigate = useNavigate()
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')

  const restaurants = useMemo(() => {
    const query = search.trim().toLowerCase()

    return demoRestaurants.filter((restaurant) => {
      const matchesCategory =
        category === 'All' ||
        restaurant.cuisines.includes(category) ||
        restaurant.menu.some((item) => item.category === category)
      const matchesSearch =
        !query ||
        restaurant.name.toLowerCase().includes(query) ||
        restaurant.cuisines.some((cuisine) => cuisine.toLowerCase().includes(query)) ||
        restaurant.menu.some((item) => item.name.toLowerCase().includes(query))

      return matchesCategory && matchesSearch
    })
  }, [category, search])

  return (
    <div className="min-h-screen bg-surface">
      <section className="mx-auto max-w-7xl px-5 pt-7 sm:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-primary px-6 py-9 text-white sm:px-10 sm:py-11 lg:px-12">
          <div className="absolute -right-10 -top-20 size-64 rounded-full bg-white/10" />
          <div className="absolute right-64 top-36 size-24 rounded-full bg-white/10" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_320px] lg:items-center">
            <div>
              <h1 className="max-w-2xl text-3xl font-bold leading-tight sm:text-4xl">
                Hungry later? Book it now.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/90 sm:text-base">
                Pre-book meals for any future time slot with guaranteed on-time delivery.
              </p>
              <form
                className="mt-6 flex max-w-[600px] gap-2 rounded-2xl bg-white p-1.5"
                onSubmit={(event) => {
                  event.preventDefault()
                  navigate(`/customer/search?q=${encodeURIComponent(search.trim())}`)
                }}
              >
                <label className="flex min-w-0 flex-1 items-center gap-3 px-3 text-muted">
                  <Search aria-hidden="true" size={19} />
                  <input
                    className="h-10 min-w-0 flex-1 border-0 bg-transparent text-sm text-dark outline-none placeholder:text-muted"
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search restaurants or dishes"
                    type="search"
                    value={search}
                  />
                </label>
                <Button className="min-h-10 rounded-xl bg-dark px-5 hover:bg-slate-800" type="submit">
                  Search
                </Button>
              </form>
            </div>
            <Card className="relative hidden border-0 p-6 text-dark shadow-lg lg:block">
              <p className="text-lg font-bold">Book 24 hours ahead</p>
              <p className="mt-2 text-sm leading-6 text-muted">
                and get an extra 20% off your order.
              </p>
              <Button as={Link} className="mt-4" to="/customer/bookings" variant="subtle">
                View bookings
              </Button>
            </Card>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap gap-2.5">
          {restaurantCategories.map((item) => (
            <Chip
              active={item === category}
              key={item}
              onClick={() => setCategory(item)}
            >
              {item}
            </Chip>
          ))}
        </div>

        <div className="mb-5 mt-10 flex items-center justify-between gap-4" id="restaurants">
          <h2 className="text-2xl font-bold tracking-tight text-dark">Restaurants near you</h2>
          <Button
            className="px-2 text-primary"
            onClick={() => {
              setCategory('All')
              setSearch('')
            }}
            variant="subtle"
          >
            See all
          </Button>
        </div>

        {restaurants.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {restaurants.map((restaurant) => (
              <Link key={restaurant.id} to={`/customer/restaurant/${restaurant.id}`}>
                <Card className="h-full overflow-hidden p-3 transition hover:-translate-y-0.5 hover:shadow-md">
                  <div
                    className={`grid h-36 place-items-center rounded-xl bg-gradient-to-br ${restaurant.accent}`}
                  >
                    <span className="grid size-16 place-items-center rounded-2xl bg-white/80 text-3xl font-bold text-primary shadow-sm">
                      {restaurant.name.charAt(0)}
                    </span>
                  </div>
                  <div className="px-1 pb-1 pt-4">
                    <h3 className="font-bold text-dark">{restaurant.name}</h3>
                    <p className="mt-1 text-sm text-muted">{restaurant.cuisines.join(', ')}</p>
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-semibold text-dark">
                        <Star aria-hidden="true" className="fill-amber-400 text-amber-400" size={15} />
                        {restaurant.rating} ({restaurant.reviews})
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Clock3 aria-hidden="true" size={14} />
                        {restaurant.deliveryTime}
                      </span>
                    </div>
                    <p className="mt-4 flex items-center gap-1.5 border-t border-border pt-3 text-xs font-medium text-green-700">
                      <MapPin aria-hidden="true" size={14} />
                      Pre-booking slots open till {restaurant.openUntil}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <Card className="p-10 text-center text-muted">
            No restaurants match your search. Try another dish or category.
          </Card>
        )}

        <div
          className="my-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-orange-50 px-6 py-5"
          id="offers"
        >
          <p className="font-bold text-dark">Pre-book 24 hours ahead and get an extra 20% off</p>
          <Button as={Link} to="/customer/restaurant/karachi-biryani">
            Pre-book Now
          </Button>
        </div>
      </section>
    </div>
  )
}

export default CustomerHome
