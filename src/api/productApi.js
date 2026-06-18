import { api } from './axios'

export const getProducts = async ({ search } = {}) => {
  const response = await api.get('/api/products/', {
    params: search ? { search } : {},
  })
  return response.data
}

export const getProduct = async (id) => {
  const response = await api.get(`/api/products/${id}/`)
  return response.data
}

const multipartConfig = (onUploadProgress) => ({
  headers: {
    'Content-Type': 'multipart/form-data',
  },
  onUploadProgress,
})

export const createProduct = async ({ product, onUploadProgress } = {}) => {
  const response = await api.post('/api/products/', product, multipartConfig(onUploadProgress))
  return response.data
}

export const updateProduct = async ({ id, product, onUploadProgress }) => {
  const response = await api.patch(
    `/api/products/${id}/`,
    product,
    multipartConfig(onUploadProgress),
  )
  return response.data
}

export const deleteProduct = async (id) => {
  await api.delete(`/api/products/${id}/`)
  return id
}
