import { useState } from 'react'
import AuthContext from './auth-context.js'

const roles = ['customer', 'restaurant', 'rider', 'admin']

function readStoredAuth() {
  const token = window.localStorage.getItem('gd_token')
  const role = window.localStorage.getItem('gd_role')
  let user = null

  try {
    const storedUser = window.localStorage.getItem('gd_user')
    user = storedUser ? JSON.parse(storedUser) : null
  } catch (error) {
    console.error('Unable to read the saved Genz Dhabba user.', error)
    window.localStorage.removeItem('gd_user')
  }

  if (!token || !roles.includes(role) || !user) {
    window.localStorage.removeItem('gd_user')
    window.localStorage.removeItem('gd_token')
    window.localStorage.removeItem('gd_role')
    return { user: null, token: null, role: null }
  }

  return { user, token, role }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth)

  function persistAuth(nextAuth) {
    window.localStorage.setItem('gd_user', JSON.stringify(nextAuth.user))
    window.localStorage.setItem('gd_token', nextAuth.token)
    window.localStorage.setItem('gd_role', nextAuth.role)
    setAuth(nextAuth)
  }

  function validateCredentials({ email, password, role }) {
    if (!email || !password || !roles.includes(role)) {
      throw new Error('A valid email, password, and role are required.')
    }
  }

  async function login({ email, password, role }) {
    validateCredentials({ email, password, role })

    // TODO: connect real backend. This mock keeps role-based navigation testable.
    persistAuth({
      user: { email, name: email.split('@')[0], role },
      token: `mock-${Date.now()}`,
      role,
    })
  }

  async function register({ name, email, password, phone, role }) {
    validateCredentials({ email, password, role })

    if (!name?.trim()) {
      throw new Error('Your name is required.')
    }
    if (!phone?.trim()) {
      throw new Error('Your phone number is required.')
    }

    // TODO: connect real backend. This mock keeps role-based navigation testable.
    persistAuth({
      user: { name: name.trim(), email, phone: phone.trim(), role },
      token: `mock-${Date.now()}`,
      role,
    })
  }

  function updateUser(changes) {
    if (!auth.user) {
      throw new Error('Sign in before updating your profile.')
    }

    persistAuth({
      ...auth,
      user: { ...auth.user, ...changes },
    })
  }

  function logout() {
    window.localStorage.removeItem('gd_user')
    window.localStorage.removeItem('gd_token')
    window.localStorage.removeItem('gd_role')
    setAuth({ user: null, token: null, role: null })
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth.user,
        token: auth.token,
        role: auth.role,
        login,
        logout,
        register,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

