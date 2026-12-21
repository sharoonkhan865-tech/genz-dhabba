import { ArrowRight, CalendarClock, Clock3, Percent, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Pill from '../../components/Pill.jsx'

const benefits = [
  {
    icon: CalendarClock,
    title: 'Book ahead',
    description: 'Choose a future time slot that works for your day.',
  },
  {
    icon: Clock3,
    title: 'Eat on time',
    description: 'Restaurants prepare your meal before your selected slot.',
  },
  {
    icon: Percent,
    title: 'Save more',
    description: 'Get special discounts when you pre-book your food.',
  },
]

function Landing() {
  return (
    <div className="overflow-hidden">
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[1fr_0.95fr] lg:py-28">
        <div>
          <Pill className="normal-case" status="default">
            Smart pre-booking food delivery
          </Pill>
          <h1 className="mt-7 max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight text-dark sm:text-6xl">
            Pre-book your meal.
            <br />
            <span className="text-primary">Eat on time.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            Plan your lunch or dinner ahead for any future time slot, with guaranteed on-time
            delivery and extra discounts.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button as={Link} className="min-h-14 px-6 text-base" to="/role">
              Pre-book Now <ArrowRight aria-hidden="true" size={18} />
            </Button>
            <Button
              as="a"
              className="min-h-14 px-6 text-base"
              href="#how-it-works"
              variant="secondary"
            >
              How it Works
            </Button>
          </div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-4 border-t border-border pt-7">
            <div>
              <p className="text-2xl font-bold text-dark">95%</p>
              <p className="mt-1 text-sm text-muted">On-time delivery</p>
            </div>
            <div className="border-l border-border pl-8">
              <p className="text-2xl font-bold text-dark">50+</p>
              <p className="mt-1 text-sm text-muted">Partner restaurants</p>
            </div>
            <div className="border-l border-border pl-8">
              <p className="text-2xl font-bold text-dark">20%</p>
              <p className="mt-1 text-sm text-muted">Extra discounts</p>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl rounded-[2rem] bg-orange-50 p-5 sm:p-10">
          <div className="absolute -right-4 -top-5 grid size-20 place-items-center rounded-full bg-primary text-center text-sm font-bold text-white shadow-lg sm:-right-5 sm:size-24">
            <span>
              20%
              <br />
              OFF
            </span>
          </div>
          <Card className="relative p-6 shadow-lg sm:p-8">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-5">
              <h2 className="text-lg font-bold text-dark">Your Pre-booking</h2>
              <Pill status="confirmed">Pre-booked</Pill>
            </div>
            <div className="flex items-center gap-4 py-6">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-xl font-bold text-primary">
                K
              </span>
              <div>
                <h3 className="font-semibold text-dark">Karachi Biryani House</h3>
                <p className="mt-1 text-sm text-muted">2 items · Chicken Biryani, Raita</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 border-b border-border pb-6">
              <div className="rounded-xl bg-surface p-3.5">
                <p className="text-xs text-muted">Date</p>
                <p className="mt-1 text-sm font-semibold">Sat, 21 Nov</p>
              </div>
              <div className="rounded-xl bg-surface p-3.5">
                <p className="text-xs text-muted">Time slot</p>
                <p className="mt-1 text-sm font-semibold">1:00 PM - 1:30 PM</p>
              </div>
            </div>
            <div className="flex items-center justify-between pt-5">
              <div>
                <p className="text-sm text-muted">Total</p>
                <p className="mt-1 text-2xl font-bold text-dark">Rs. 1,450</p>
              </div>
              <div className="flex size-11 items-center justify-center rounded-full bg-green-50 text-green-600">
                <ShieldCheck aria-label="Booking confirmed" size={22} />
              </div>
            </div>
          </Card>
          <div className="absolute -bottom-5 left-2 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-lg sm:-left-10">
            <span className="grid size-11 place-items-center rounded-full bg-primary text-sm font-bold text-white">
              R
            </span>
            <div>
              <p className="text-sm font-semibold">Rider assigned</p>
              <p className="mt-0.5 text-xs text-muted">Delivery at 1:00 PM sharp</p>
            </div>
            <span className="ml-3 size-3 rounded-full bg-green-500" />
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface" id="how-it-works">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Made for your schedule
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-dark sm:text-4xl">
              Great food, right on time
            </h2>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }) => (
              <Card className="p-6" key={title}>
                <span className="grid size-12 place-items-center rounded-xl bg-orange-50 text-primary">
                  <Icon aria-hidden="true" size={22} />
                </span>
                <h3 className="mt-5 text-lg font-bold text-dark">{title}</h3>
                <p className="mt-2 leading-6 text-muted">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-5 py-8 text-sm text-muted sm:px-8">
        Meals are confirmed with restaurants in advance, so your food is ready when you are.
      </div>
    </div>
  )
}

export default Landing
