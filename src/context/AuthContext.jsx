/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { api, clearTokens, getAccessToken, getApiErrorMessage, getRefreshToken, publicApi, setTokens } from '../api/axios'
import { useToast } from './ToastContext'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const navigate = useNavigate()
  const toast = useToast()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const isAuthenticated = Boolean(user && getAccessToken())

  const getProfile = useCallback(async () => {
    const response = await api.get('/api/auth/profile/')
    setUser(response.data)
    return response.data
  }, [])

  const register = useCallback(async (payload) => {
    try {
      const response = await publicApi.post('/api/auth/register/', payload)
      return response.data
    } catch (error) {
      throw new Error(getApiErrorMessage(error, 'Registration failed'), { cause: error })
    }
  }, [])

  const login = useCallback(async ({ username, password }) => {
    try {
      const response = await publicApi.post('/api/auth/login/', { username, password })
      setTokens({
        access: response.data.access,
        refresh: response.data.refresh,
      })
      setUser(response.data.user)
      return response.data
    } catch (error) {
      clearTokens()
      setUser(null)
      throw new Error(getApiErrorMessage(error, 'Login failed'), { cause: error })
    }
  }, [])

  const logout = useCallback(async () => {
    const refresh = getRefreshToken()

    try {
      if (refresh && getAccessToken()) {
        await api.post('/api/auth/logout/', { refresh })
      }
    } catch {
      // Token may already be expired or blacklisted. Local logout should still complete.
    } finally {
      clearTokens()
      setUser(null)
      toast.info('Signed out successfully.')
      navigate('/login', { replace: true })
    }
  }, [navigate, toast])

  useEffect(() => {
    const restoreSession = async () => {
      if (!getAccessToken() && !getRefreshToken()) {
        setLoading(false)
        return
      }

      try {
        await getProfile()
      } catch {
        clearTokens()
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    restoreSession()
  }, [getProfile])

  useEffect(() => {
    const handleForcedLogout = () => {
      clearTokens()
      setUser(null)
      toast.error('Your session expired. Please sign in again.')
      navigate('/login', { replace: true })
    }

    window.addEventListener('auth:logout', handleForcedLogout)
    return () => window.removeEventListener('auth:logout', handleForcedLogout)
  }, [navigate, toast])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      login,
      register,
      logout,
      getProfile,
    }),
    [getProfile, isAuthenticated, loading, login, logout, register, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}
