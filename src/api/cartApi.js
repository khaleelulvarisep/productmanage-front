import { api } from './axios'

export const getCart = async () => {
  const response = await api.get('/api/cart/')
  return response.data
}

export const addToCart = async ({ product_id, quantity = 1 }) => {
  const response = await api.post('/api/cart/add/', { product_id, quantity })
  return response.data
}

export const updateCart = async ({ product_id, quantity }) => {
  const response = await api.post('/api/cart/update/', { product_id, quantity })
  return response.data
}

export const removeFromCart = async ({ product_id }) => {
  const response = await api.post('/api/cart/remove/', { product_id })
  return response.data
}
