import React, { createContext, useContext, useEffect, useState } from 'react'
import { jwtDecode } from 'jwt-decode'
import { login as apiLogin, register as apiRegister, logout as apiLogout } from '@/api/auth'
import { useToast } from '@/hooks/useToast'

interface User {
  _id: string
  email: string
  firstName: string
  lastName: string
  companyName: string
  businessType: string
  address: string
  phone?: string
  website?: string
  role: 'customer' | 'admin'
  verified: boolean
}

interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  login: (email: string, password: string) => Promise<void>
  register: (userData: any) => Promise<void>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  console.log('AuthContext: Current user state:', user);
  console.log('AuthContext: User role:', user?.role);
  console.log('AuthContext: isAdmin calculated as:', user?.role === 'admin');
  console.log('AuthContext: User email:', user?.email);

  const isAuthenticated = !!user
  const isAdmin = user?.role === 'admin'

  console.log('AuthContext: Final isAdmin value being provided:', isAdmin);

  const clearTokens = () => {
    console.log('AuthContext: Clearing tokens from localStorage')
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
  }

  const isValidTokenFormat = (token: string): boolean => {
    // Check if token exists and is a string
    if (!token || typeof token !== 'string') {
      return false
    }
    // JWT tokens should have exactly 3 parts separated by dots
    const parts = token.split('.')
    return parts.length === 3 && parts.every(part => part.length > 0)
  }

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    console.log('AuthContext: Checking stored token:', !!token)
    
    if (token) {
      try {
        // First validate token format
        if (!isValidTokenFormat(token)) {
          console.log('AuthContext: Invalid token format, clearing tokens')
          clearTokens()
          setLoading(false)
          return
        }

        const decoded: any = jwtDecode(token)
        console.log('AuthContext: Decoded token:', decoded)
        console.log('AuthContext: Decoded token user object:', decoded.user)
        console.log('AuthContext: Decoded token user role:', decoded.user?.role)

        // Check if token is expired
        if (decoded.exp * 1000 < Date.now()) {
          console.log('AuthContext: Token expired, removing from storage')
          clearTokens()
        } else {
          console.log('AuthContext: Setting user from token')
          console.log('AuthContext: User being set:', decoded.user)
          setUser(decoded.user)
        }
      } catch (error) {
        console.error('AuthContext: Error decoding token:', error)
        console.log('AuthContext: Clearing malformed tokens')
        clearTokens()
      }
    } else {
      console.log('AuthContext: No token found in localStorage')
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      console.log('AuthContext: Attempting login for:', email)
      const response = await apiLogin(email, password)
      console.log('AuthContext: Login response:', response)

      // Extract data from the nested response structure
      const { accessToken, refreshToken, user: userData } = response.data

      console.log('AuthContext: User data from login response:', userData)
      console.log('AuthContext: User role from login response:', userData?.role)

      // Validate token format before storing
      if (!isValidTokenFormat(accessToken)) {
        throw new Error('Invalid token format received from server')
      }

      localStorage.setItem('accessToken', accessToken)
      if (refreshToken && isValidTokenFormat(refreshToken)) {
        localStorage.setItem('refreshToken', refreshToken)
      }

      setUser(userData)
      console.log('AuthContext: User logged in successfully:', userData)
      console.log('AuthContext: User role after login:', userData?.role)

      toast({
        title: "Success",
        description: "Logged in successfully"
      })
    } catch (error: any) {
      console.error('AuthContext: Login error:', error)
      toast({
        title: "Login Failed",
        description: error.message || "Invalid credentials",
        variant: "destructive"
      })
      throw error
    }
  }

  const register = async (userData: any) => {
    try {
      console.log('AuthContext: Attempting registration for:', userData.email)
      const response = await apiRegister(userData)
      console.log('AuthContext: Registration response:', response)

      // Extract data from the nested response structure
      const { accessToken, user: newUser } = response.data

      // Validate token format before storing
      if (!isValidTokenFormat(accessToken)) {
        throw new Error('Invalid token format received from server')
      }

      localStorage.setItem('accessToken', accessToken)
      setUser(newUser)
      console.log('AuthContext: User registered successfully:', newUser)

      toast({
        title: "Success",
        description: "Account created successfully"
      })
    } catch (error: any) {
      console.error('AuthContext: Registration error:', error)
      toast({
        title: "Registration Failed",
        description: error.message || "Failed to create account",
        variant: "destructive"
      })
      throw error
    }
  }

  const logout = () => {
    console.log('AuthContext: Logging out user')
    clearTokens()
    setUser(null)
    apiLogout()

    toast({
      title: "Success",
      description: "Logged out successfully"
    })
  }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isAdmin,
      login,
      register,
      logout,
      loading
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}