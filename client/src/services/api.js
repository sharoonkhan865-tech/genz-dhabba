import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
})

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem('gd_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

async function getData(request) {
  const response = await request
  return response.data
}

export function getApiErrorMessage(error, fallback = 'Unable to complete the request. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.message === 'Network Error') return 'Cannot connect to the server. Check that the backend is running.'
  return error?.message || fallback
}

export const registerUser = (details) => getData(api.post('/auth/register', details))
export const loginUser = (credentials) => getData(api.post('/auth/login', credentials))
export const getCurrentUser = () => getData(api.get('/auth/me'))
export const sendEmailOtp = (email) => getData(api.post('/auth/send-otp', { email }))
export const verifyEmailOtp = (credentials) => getData(api.post('/auth/verify-otp', credentials))
export const requestPasswordReset = (email) => getData(api.post('/auth/forgot-password', { email }))
export const resetPassword = (credentials) => getData(api.post('/auth/reset-password', credentials))

export const getBookings = () => getData(api.get('/bookings'))
export const getBooking = (bookingId) => getData(api.get(`/bookings/${bookingId}`))
export const createBooking = (booking) => getData(api.post('/bookings', booking))
export const updateBooking = (bookingId, changes) =>
  getData(api.patch(`/bookings/${bookingId}`, changes))
export const deleteBooking = (bookingId) => getData(api.delete(`/bookings/${bookingId}`))

export function getMenuItems(filters = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  }
  const query = params.toString()
  return getData(api.get(`/menu${query ? `?${query}` : ''}`))
}

export const createMenuItem = (item) => getData(api.post('/menu', item))
export const updateMenuItem = (itemId, changes) => getData(api.put(`/menu/${itemId}`, changes))
export const deleteMenuItem = (itemId) => getData(api.delete(`/menu/${itemId}`))
