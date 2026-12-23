import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Clock3, Search, Star } from 'lucide-react'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import Pill from '../../components/Pill.jsx'
import { demoRestaurants } from '../../data/demoRestaurants.js'

const cuisineOptions = ['Biryani', 'Desi', 'BBQ', 'Fast Food']
const priceOptions = ['Any', 'Rs', 'Rs Rs', 'Rs Rs Rs']
const ratingOptions = ['Any', '4.0+', '4.5+']
const slotOptions = ['Any', 'Lunch', 'Dinner', 'Late']

function SearchFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('q') ?? 'biryani')
  const [cuisines, setCuisines] = useState(['Biryani', 'Desi'])
  const [priceRange, setPriceRange] = useState('Rs Rs')
  const [rating, setRating] = useState('4.0+')
  const [slot, setSlot] = useState('Lunch')
  const [date, setDate] = useState('')
  const [applied, setApplied] = useState({
    query: searchParams.get('q') ?? 'biryani',
    cuisines: ['Biryani', 'Desi'],
    priceRange: 'Rs Rs',
    rating: '4.0+',
    slot: 'Lunch',
    date: '',
  })
  const [sort, setSort] = useState('rating')

  const results = useMemo(() => {
    const filtered = demoRestaurants.filter((restaurant) => {
      const menuText = restaurant.menu.map((item) => item.name).join(' ').toLowerCase()
      const matchesQuery =
        !applied.query ||
        restaurant.name.toLowerCase().includes(applied.query.toLowerCase()) ||
        restaurant.cuisines.some((item) => item.toLowerCase().includes(applied.query.toLowerCase())) ||
        menuText.includes(applied.query.toLowerCase())
      const matchesCuisine =
        applied.cuisines.length === 0 ||
        applied.cuisines.some((item) => restaurant.cuisines.includes(item))
      const averagePrice =
        restaurant.menu.reduce((sum, item) => sum + item.price, 0) / restaurant.menu.length
      const matchesPrice =
        applied.priceRange === 'Any' ||
        (applied.priceRange === 'Rs' && averagePrice < 500) ||
        (applied.priceRange === 'Rs Rs' && averagePrice >= 300 && averagePrice <= 800) ||
        (applied.priceRange === 'Rs Rs Rs' && averagePrice > 800)
      const matchesRating =
        applied.rating === 'Any' || Number(restaurant.rating) >= Number(applied.rating.slice(0, -1))
      const hasSlot =
        applied.slot !== 'Late' || ['12 AM', '1 AM'].includes(restaurant.openUntil)

      return matchesQuery && matchesCuisine && matchesPrice && matchesRating && hasSlot
    })

    return filtered.sort((first, second) =>
      sort === 'delivery'
        ? first.deliveryTime.localeCompare(second.deliveryTime)
        : Number(second.rating) - Number(first.rating),
    )
  }, [applied, sort])

  function toggleCuisine(cuisine) {
    setCuisines((current) =>
      current.includes(cuisine)
        ? current.filter((item) => item !== cuisine)
        : [...current, cuisine],
    )
  }

  function applyFilters(event) {
    event.preventDefault()
    setApplied({ query: query.trim(), cuisines, priceRange, rating, slot, date })
    setSearchParams(query.trim() ? { q: query.trim() } : {})
  }

  function clearFilters() {
    setQuery('')
    setCuisines([])
    setPriceRange('Any')
    setRating('Any')
    setSlot('Any')
    setDate('')
    setApplied({ query: '', cuisines: [], priceRange: 'Any', rating: 'Any', slot: 'Any', date: '' })
    setSearchParams({})
  }

  return (
    <div className="min-h-screen bg-surface">
      <div className="mx-auto max-w-[1280px] px-5 py-7 sm:px-8">
        <form className="flex gap-2 rounded-xl border-2 border-primary bg-white p-1.5" onSubmit={applyFilters}>
          <label className="flex min-w-0 flex-1 items-center gap-3 px-3 text-muted">
            <Search size={18} />
            <span className="sr-only">Search restaurants and dishes</span>
            <input
              className="h-10 min-w-0 flex-1 text-sm text-dark outline-none"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search restaurants or dishes"
              value={query}
            />
          </label>
          <Button className="min-h-10 rounded-lg px-5">Search</Button>
        </form>

        <div className="mt-6 grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)]">
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h1 className="text-lg font-bold text-dark">Filters</h1>
              <button
                className="text-xs font-semibold text-primary"
                onClick={clearFilters}
                type="button"
              >
                Clear all
              </button>
            </div>
            <form className="mt-5 grid gap-6" onSubmit={applyFilters}>
              <fieldset>
                <legend className="text-sm font-semibold text-dark">Cuisine</legend>
                <div className="mt-3 grid gap-3">
                  {cuisineOptions.map((cuisine) => (
                    <label className="flex items-center gap-2.5 text-sm text-muted" key={cuisine}>
                      <input
                        checked={cuisines.includes(cuisine)}
                        className="size-4 accent-orange-500"
                        onChange={() => toggleCuisine(cuisine)}
                        type="checkbox"
                      />
                      {cuisine}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold text-dark">Price range</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {priceOptions.map((item) => (
                    <Chip active={priceRange === item} key={item} onClick={() => setPriceRange(item)}>
                      {item}
                    </Chip>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold text-dark">Rating</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {ratingOptions.map((item) => (
                    <Chip active={rating === item} key={item} onClick={() => setRating(item)}>
                      {item}
                    </Chip>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold text-dark">Time slot</legend>
                <div className="mt-3 flex flex-wrap gap-2">
                  {slotOptions.map((item) => (
                    <Chip active={slot === item} key={item} onClick={() => setSlot(item)}>
                      {item}
                    </Chip>
                  ))}
                </div>
              </fieldset>
              <label className="grid gap-2 text-sm font-semibold text-dark" htmlFor="available-date">
                Available on
                <input
                  className="h-11 rounded-xl border border-border px-3 text-sm font-normal outline-none focus:border-primary focus:ring-4 focus:ring-orange-100"
                  id="available-date"
                  onChange={(event) => setDate(event.target.value)}
                  type="date"
                  value={date}
                />
              </label>
              <Button className="w-full" type="submit">Apply Filters</Button>
            </form>
          </Card>

          <section>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-dark">
                {results.length} results{applied.query ? ` for "${applied.query}"` : ''}
                {applied.date && (
                  <span className="block pt-1 text-sm font-medium text-muted">
                    Available on {new Date(`${applied.date}T00:00:00`).toLocaleDateString('en-GB')}
                  </span>
                )}
              </h2>
              <label className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 text-sm text-muted">
                Sort:
                <select
                  className="h-10 bg-transparent font-medium text-dark outline-none"
                  onChange={(event) => setSort(event.target.value)}
                  value={sort}
                >
                  <option value="rating">Top rated</option>
                  <option value="delivery">Fastest delivery</option>
                </select>
              </label>
            </div>
            <div className="grid gap-3">
              {results.map((restaurant) => (
                <Card className="grid gap-4 p-3 sm:grid-cols-[150px_1fr_auto] sm:items-center sm:p-4" key={restaurant.id}>
                  <div className={`grid h-28 place-items-center rounded-xl bg-gradient-to-br ${restaurant.accent} text-3xl font-bold text-primary`}>
                    {restaurant.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-dark">{restaurant.name}</h3>
                    <p className="mt-1 text-sm text-muted">
                      {restaurant.cuisines.join(', ')} · {restaurant.area.split(',')[0]}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
                      <span className="inline-flex items-center gap-1 font-semibold text-dark">
                        <Star className="fill-amber-400 text-amber-400" size={15} />
                        {restaurant.rating}
                      </span>
                      <span className="inline-flex items-center gap-1 text-muted">
                        <Clock3 size={15} /> {restaurant.deliveryTime}
                      </span>
                    </div>
                    <Pill className="mt-3" status="confirmed">Slots open</Pill>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                    <div className="sm:text-right">
                      <p className="text-xs text-muted">Menu from</p>
                      <p className="text-xl font-bold text-dark">
                        Rs. {Math.min(...restaurant.menu.map((item) => item.price))}
                      </p>
                    </div>
                    <Button as={Link} className="min-h-10 px-4" to={`/customer/restaurant/${restaurant.id}`}>
                      View Menu
                    </Button>
                  </div>
                </Card>
              ))}
              {results.length === 0 && (
                <Card className="p-10 text-center text-sm text-muted">
                  No restaurants match these filters. Try clearing or adjusting them.
                </Card>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

export default SearchFilters
