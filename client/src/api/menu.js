import api from './axios.js'

export const getMenu = (restaurantId) => api.get(`/restaurants/${restaurantId}/menu`)
export const createMenuItem = (restaurantId, item) =>
  api.post(`/restaurants/${restaurantId}/menu`, item)
