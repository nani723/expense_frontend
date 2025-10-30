import { createContext, useContext, useState, useEffect } from 'react'
import api from '../services/api'

const AuthContext = createContext()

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
    // Check if user is logged in
    const savedUser = localStorage.getItem('user')
    const savedToken = localStorage.getItem('token')
    if (savedUser && savedToken) {
      setUser(JSON.parse(savedUser))
    }
    setLoading(false)
  }, [])

  const signup = async (name, email, password) => {
    const response = await api.signup(name, email, password)
    
    // Store token and user info
    const userData = {
      userId: response.userId,
      name: response.name,
      email: response.email
    }
    
    localStorage.setItem('token', response.token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const login = async (email, password) => {
    const response = await api.login(email, password)
    
    // Store token and user info
    const userData = {
      userId: response.userId,
      name: response.name,
      email: response.email
    }
    
    localStorage.setItem('token', response.token)
    localStorage.setItem('user', JSON.stringify(userData))
    setUser(userData)
  }

  const logout = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    setUser(null)
  }

  const getToken = () => {
    return localStorage.getItem('token')
  }

  const value = {
    user,
    signup,
    login,
    logout,
    loading,
    getToken
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

