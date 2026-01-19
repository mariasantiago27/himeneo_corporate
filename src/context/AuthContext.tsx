import React, { createContext, useContext, useState, useEffect } from 'react'
import { User as FirebaseUser } from 'firebase/auth'
import { getCurrentUser, loginUser, logoutUser, onAuthStateChange } from '../services/firebase/auth'
import { getUserData } from '../services/firebase/users'
import { User } from '../types'

interface AuthContextType {
  currentUser: FirebaseUser | null
  userData: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null)
  const [userData, setUserData] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  // Cargar usuario al iniciar
  useEffect(() => {
    const loadUser = async () => {
      try {
        const user = await getCurrentUser()
        setCurrentUser(user)
        if (user) {
          const data = await getUserData(user.uid)
          setUserData(data)
        }
      } catch (error) {
        console.error('Error al cargar usuario:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUser()

    // Suscribirse a cambios en el estado de autenticación
    const unsubscribe = onAuthStateChange(async (user) => {
      setCurrentUser(user)
      if (user) {
        try {
          const data = await getUserData(user.uid)
          setUserData(data)
        } catch (error) {
          console.error('Error al cargar datos del usuario:', error)
          setUserData(null)
        }
      } else {
        setUserData(null)
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const login = async (email: string, password: string) => {
    try {
      const user = await loginUser(email, password)
      setCurrentUser(user)
      const data = await getUserData(user.uid)
      setUserData(data)
    } catch (error) {
      console.error('Error en login:', error)
      throw error
    }
  }

  const logout = async () => {
    try {
      await logoutUser()
      setCurrentUser(null)
      setUserData(null)
    } catch (error) {
      console.error('Error en logout:', error)
      throw error
    }
  }

  const value: AuthContextType = {
    currentUser,
    userData,
    loading,
    login,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider')
  }
  return context
}
