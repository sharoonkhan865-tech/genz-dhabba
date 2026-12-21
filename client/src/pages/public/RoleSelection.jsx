import { ArrowRight, Bike, ChefHat, ShieldCheck, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import Card from '../../components/Card.jsx'

const roleOptions = [
  {
    role: 'customer',
    title: 'Continue as Customer',
    description: 'Pre-book meals and track your orders',
    icon: UserRound,
  },
  {
    role: 'restaurant',
    title: 'Continue as Restaurant',
    description: 'Manage menus, orders and bookings',
    icon: ChefHat,
  },
  {
    role: 'rider',
    title: 'Continue as Rider',
    description: 'Accept assignments and deliver meals',
    icon: Bike,
  },
  {
    role: 'admin',
    title: 'Continue as Admin',
    description: 'Oversee operations and approvals',
    icon: ShieldCheck,
  },
]

function RoleSelection() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-14 sm:px-8 sm:py-20">
      <div className="mb-9">
        <div className="grid size-12 place-items-center rounded-2xl bg-primary text-xl font-bold text-white">
          G
        </div>
        <h1 className="mt-8 text-3xl font-bold tracking-tight text-dark sm:text-4xl">
          Continue to Genz Dhabba
        </h1>
        <p className="mt-3 text-muted">Choose how you want to sign in or sign up</p>
      </div>
      <div className="grid gap-3">
        {roleOptions.map(({ role, title, description, icon: Icon }) => (
          <Link key={role} to={`/auth/${role}`}>
            <Card className="flex items-center gap-4 p-5 transition hover:border-orange-200 hover:shadow-md sm:gap-6 sm:px-6">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-100 text-primary">
                <Icon aria-hidden="true" size={24} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-dark">{title}</span>
                <span className="mt-1 block text-sm text-muted">{description}</span>
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary text-white">
                <ArrowRight aria-hidden="true" size={18} />
              </span>
            </Card>
          </Link>
        ))}
      </div>
      <Link className="mt-7 inline-block text-sm font-semibold text-muted hover:text-dark" to="/">
        ← Back to Home
      </Link>
    </section>
  )
}

export default RoleSelection
