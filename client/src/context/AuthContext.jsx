import { useState } from 'react'
import AuthContext from './auth-context.js'
import {
  getApiErrorMessage,
  loginUser,
  registerUser,
  verifyEmailOtp as verifyEmailOtpRequest,
} from '../services/api.js'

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

  if (!token || token.startsWith('mock-') || !roles.includes(role) || !user) {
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

    try {
      const result = await loginUser({ email, password })
      if (result.user.role !== role) {
        throw new Error(`This is a ${result.user.role} account. Choose that account type to log in.`)
      }
      persistAuth({ user: result.user, token: result.token, role: result.user.role })
      return result.user
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to log in. Please try again.'))
    }
  }

  async function register({ name, email, password, phone, role }) {
    validateCredentials({ email, password, role })

    if (!name?.trim()) {
      throw new Error('Your name is required.')
    }
    if (!phone?.trim()) {
      throw new Error('Your phone number is required.')
    }

    try {
      const result = await registerUser({ name: name.trim(), email, password, role })
      return result
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to create your account. Please try again.'))
    }
  }

  async function verifyEmail({ email, otp }) {
    try {
      const result = await verifyEmailOtpRequest({ email, otp })
      persistAuth({ user: result.user, token: result.token, role: result.user.role })
      return result
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Unable to verify your email. Please try again.'))
    }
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
        verifyEmail,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

