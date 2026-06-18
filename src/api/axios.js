import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export const TOKEN_STORAGE_KEYS = {
  access: 'accessToken',
  refresh: 'refreshToken',
}

export const getAccessToken = () => localStorage.getItem(TOKEN_STORAGE_KEYS.access)
export const getRefreshToken = () => localStorage.getItem(TOKEN_STORAGE_KEYS.refresh)

export const setTokens = ({ access, refresh }) => {
  if (access) {
    localStorage.setItem(TOKEN_STORAGE_KEYS.access, access)
  }
  if (refresh) {
    localStorage.setItem(TOKEN_STORAGE_KEYS.refresh, refresh)
  }
}

export const clearTokens = () => {
  localStorage.removeItem(TOKEN_STORAGE_KEYS.access)
  localStorage.removeItem(TOKEN_STORAGE_KEYS.refresh)
}

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const publicApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

let refreshPromise = null

const refreshAccessToken = async () => {
  const refresh = getRefreshToken()

  if (!refresh) {
    throw new Error('No refresh token available')
  }

  const response = await publicApi.post('/api/token/refresh/', { refresh })
  const tokens = {
    access: response.data.access,
    refresh: response.data.refresh,
  }
  setTokens(tokens)
  return tokens.access
}

api.interceptors.request.use((config) => {
  const token = getAccessToken()

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/api/auth/login') &&
      !originalRequest.url?.includes('/api/auth/register')
    ) {
      originalRequest._retry = true

      try {
        refreshPromise = refreshPromise || refreshAccessToken()
        const access = await refreshPromise
        refreshPromise = null
        originalRequest.headers.Authorization = `Bearer ${access}`
        return api(originalRequest)
      } catch (refreshError) {
        refreshPromise = null
        clearTokens()
        window.dispatchEvent(new Event('auth:logout'))
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

export const getApiErrorMessage = (error, fallback = 'Something went wrong') => {
  const data = error?.response?.data

  if (!data) {
    return error?.message || fallback
  }

  if (typeof data === 'string') {
    return data
  }

  if (data.error) {
    return Array.isArray(data.error) ? data.error[0] : data.error
  }

  if (data.detail) {
    return Array.isArray(data.detail) ? data.detail[0] : data.detail
  }

  const firstKey = Object.keys(data)[0]
  const firstValue = data[firstKey]

  if (Array.isArray(firstValue)) {
    return firstValue[0]
  }

  if (typeof firstValue === 'string') {
    return firstValue
  }

  return fallback
}
