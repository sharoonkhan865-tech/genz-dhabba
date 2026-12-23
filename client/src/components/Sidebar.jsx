import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'
import Button from './Button.jsx'

const roleLabels = {
  restaurant: 'Restaurant',
  rider: 'Rider',
  admin: 'Admin',
}

const roleLinks = {
  restaurant: [
    { label: 'Dashboard', to: '/restaurant/dashboard' },
    { label: 'Orders', to: '/restaurant/dashboard#orders' },
    { label: 'Menu Management', to: '/restaurant/menu' },
  ],
  rider: [
    { label: 'Dashboard', to: '/rider/dashboard' },
    { label: 'Assignments', to: '/rider/dashboard#assignments' },
    { label: 'Delivery History', to: '/rider/history' },
  ],
  admin: [
    { label: 'Dashboard', to: '/admin/dashboard' },
    { label: 'Users & Approvals', to: '/admin/users' },
    { label: 'Promo Codes', to: '/admin/promo-codes' },
  ],
}

function Sidebar() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate(`/auth/${role}`, { replace: true })
  }

  return (
    <aside className="flex min-h-screen w-full flex-col bg-dark px-5 py-6 text-white md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0">
      <Link className="mb-10 flex items-center gap-3" to="/">
        <span className="grid size-10 place-items-center rounded-xl bg-primary text-lg font-bold">
          G
        </span>
        <span className="font-bold">Genz Dhabba</span>
      </Link>
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        {roleLabels[role]} workspace
      </p>
      <nav className="grid gap-1">
        {roleLinks[role].map((item) => (
          <NavLink
            className={({ isActive }) =>
              `rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`
            }
            key={item.to}
            to={item.to}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto border-t border-white/10 pt-5">
        <div className="flex items-center justify-between gap-2 px-3">
          <p className="truncate text-sm font-semibold">{user?.name ?? roleLabels[role]}</p>
          <span className="shrink-0 rounded-full bg-white/10 px-2 py-1 text-[10px] font-semibold text-slate-200">
            {roleLabels[role]}
          </span>
        </div>
        <p className="truncate px-3 pt-1 text-xs text-slate-400">{user?.email}</p>
        <Button
          className="mt-4 w-full border-white/20 bg-transparent text-white hover:bg-white/10"
          onClick={handleLogout}
          variant="secondary"
        >
          Logout
        </Button>
      </div>
    </aside>
  )
}

export default Sidebar
