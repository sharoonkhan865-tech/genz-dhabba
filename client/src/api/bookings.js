import api from './axios.js'

export const getBookings = () => api.get('/bookings')
export const getBooking = (bookingId) => api.get(`/bookings/${bookingId}`)
export const createBooking = (booking) => api.post('/bookings', booking)
