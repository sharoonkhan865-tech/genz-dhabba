import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth.js'

function ProtectedRoute({ allowedRoles }) {
  const { role, token } = useAuth()

  if (!token || !role) {
    return <Navigate replace to="/role" />
  }

  if (!allowedRoles.includes(role)) {
    const homePath = role === 'customer' ? '/customer/home' : `/${role}/dashboard`
    return <Navigate replace to={homePath} />
  }

  return <Outlet />
}

export default ProtectedRoute
