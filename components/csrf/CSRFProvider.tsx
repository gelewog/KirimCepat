'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'

interface CSRFContextType {
  token: string | null
  isLoading: boolean
}

const CSRFContext = createContext<CSRFContextType>({
  token: null,
  isLoading: true,
})

export function useCSRF() {
  return useContext(CSRFContext)
}

interface CSRFProviderProps {
  children: ReactNode
}

export function CSRFProvider({ children }: CSRFProviderProps) {
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function fetchCSRFToken() {
      try {
        // First check if token exists in cookies
        const response = await fetch('/api/csrf', {
          method: 'GET',
          credentials: 'include',
        })
        
        if (response.ok) {
          const data = await response.json()
          setToken(data.token)
        }
      } catch (error) {
        console.error('Failed to fetch CSRF token:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCSRFToken()
  }, [])

  return (
    <CSRFContext.Provider value={{ token, isLoading }}>
      {children}
    </CSRFContext.Provider>
  )
}

// Hook to get CSRF token for form submissions
export function useCSRFToken(): string | null {
  const { token, isLoading } = useCSRF()
  
  // Return token or generate a temporary one if not available
  if (token) return token
  
  // For initial load, we might not have a token yet
  if (isLoading) return null
  
  // Fallback: use a hidden input value if available
  const hiddenInput = document.querySelector('input[name="csrf_token"]') as HTMLInputElement
  return hiddenInput?.value || null
}
