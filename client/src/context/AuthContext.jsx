import { createContext, useContext, useEffect, useState } from 'react'
import { api, getToken, setToken, clearToken } from '../lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!getToken())

  useEffect(() => {
    if (!getToken()) return
    api('/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => clearToken())
      .finally(() => setLoading(false))
  }, [])

  const login = async (email, password, remember) => {
    const d = await api('/auth/login', { method: 'POST', body: { email, password, remember } })
    setToken(d.token, remember)
    setUser(d.user)
    return d.user
  }

  const register = async (name, email, password) => {
    const d = await api('/auth/register', { method: 'POST', body: { name, email, password } })
    setToken(d.token, false)
    setUser(d.user)
    return d.user
  }

  const logout = () => {
    clearToken()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)