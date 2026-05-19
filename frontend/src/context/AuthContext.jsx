import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = authService.getCurrentUser()
    if (currentUser && authService.isAuthenticated()) {
      setUser(currentUser)
    }
    setLoading(false)
  }, [])

  const login = async (username, password) => {
    const data = await authService.login(username, password)
    authService.setSession(data)
    const userData = { username: data.username, rol: data.rol }
    setUser(userData)
    return userData
  }

  const register = async (userData) => {
    const data = await authService.register(userData)
    authService.setSession(data)
    const userInfo = { username: data.username, rol: data.rol }
    setUser(userInfo)
    return userInfo
  }

  const logout = () => {
    authService.logout()
    setUser(null)
  }

  const isAdmin = () => user?.rol === 'ADMIN'
  const isCliente = () => user?.rol === 'CLIENTE'

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin,
    isCliente,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
