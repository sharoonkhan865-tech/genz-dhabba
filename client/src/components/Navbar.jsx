import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import { useDemoData } from '../context/useDemoData.js'
import Button from './Button.jsx'

const roleTitles = {
  customer: 'Customer',
  restaurant: 'Restaurant',
  rider: 'Rider',
  admin: 'Admin',
}

function Navbar() {
  const { user, role, logout } = useAuth()
  const { cartItems } = useDemoData()
  const navigate = useNavigate()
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

  function handleLogout() {
    logout()
    navigate(`/auth/${role}`, { replace: true })
  }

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
            <>
              <Button className="hidden sm:inline-flex" as={Link} to={isCustomer ? '/customer/cart' : dashboardPath}>
                {isCustomer ? `Cart (${cartItems.reduce((sum, item) => sum + item.quantity, 0)})` : 'My Dashboard'}
              </Button>
              <div className="max-w-24 text-right sm:max-w-36">
                <p className="truncate text-xs font-semibold text-dark">{user?.name}</p>
                <span className="inline-block rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  {roleTitles[role]}
                </span>
              </div>
              <Button className="min-h-9 px-2.5 text-xs sm:px-3 sm:text-sm" onClick={handleLogout} variant="secondary">
                Logout
              </Button>
              {isCustomer && (
                <Button className="sm:hidden" as={Link} to="/customer/cart">
                  Cart ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
                </Button>
              )}
            </>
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
