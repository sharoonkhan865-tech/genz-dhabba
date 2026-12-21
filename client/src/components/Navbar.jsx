import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { useDemoData } from '../context/useDemoData.js'
import Button from './Button.jsx'

function Navbar() {
  const { role } = useAuth()
  const { cartItems } = useDemoData()
  const isCustomer = role === 'customer'
  const dashboardPath = isCustomer ? '/customer/home' : `/${role}/dashboard`
  const links = isCustomer
    ? [
        ['Home', '/customer/home'],
        ['Search', '/customer/search'],
        ['My Bookings', '/customer/bookings'],
        ['Offers', '/customer/offers'],
        ['Payments', '/customer/payment-history'],
        ['Profile', '/customer/profile'],
      ]
    : role
      ? [['Dashboard', dashboardPath]]
      : [
        ['Home', '/'],
        ['How it Works', '/#how-it-works'],
        ['Restaurants', '/customer/home#restaurants'],
        ['Offers', '/customer/home#offers'],
      ]

  return (
    <header className="border-b border-border bg-white">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link aria-label="Genz Dhabba home" className="flex items-center gap-3" to="/">
          <span className="grid size-11 place-items-center rounded-xl bg-primary text-xl font-bold text-white">
            G
          </span>
          <span className="text-lg font-bold tracking-tight text-dark">Genz Dhabba</span>
        </Link>
        <div className="hidden items-center gap-8 text-sm font-medium text-muted md:flex">
          {links.map(([label, to]) => (
            <Link
              className={label === 'Home' ? 'text-primary' : undefined}
              key={label}
              to={to}
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-3">
          {role ? (
            <Button as={Link} to={isCustomer ? '/customer/cart' : dashboardPath}>
              {isCustomer ? `Cart (${cartItems.reduce((sum, item) => sum + item.quantity, 0)})` : 'My Dashboard'}
            </Button>
          ) : (
            <>
              <Link className="hidden text-sm font-semibold text-dark sm:block" to="/role">
                Log in
              </Link>
              <Button as={Link} to="/role">
                Sign Up
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
