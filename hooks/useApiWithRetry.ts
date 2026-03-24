'use client'

import { useState, useCallback } from 'react'

interface RetryOptions {
  maxRetries?: number
  retryDelay?: number
  retryCondition?: (error: any) => boolean
  onRetry?: (attempt: number, error: any) => void
}

interface UseApiOptions<T> extends RetryOptions {
  onSuccess?: (data: T) => void
  onError?: (error: any) => void
}

interface UseApiState<T> {
  data: T | null
  error: any | null
  isLoading: boolean
  isRetrying: boolean
  retryCount: number
}

// Default retry condition - retry on network errors or 5xx errors
const defaultRetryCondition = (error: any): boolean => {
  if (!error) return false
  // Network errors (no response)
  if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
    return true
  }
  // Server errors (5xx)
  if (error.status >= 500 && error.status < 600) {
    return true
  }
  // Rate limiting (429)
  if (error.status === 429) {
    return true
  }
  return false
}

// Exponential backoff delay
const getRetryDelay = (attempt: number, baseDelay: number): number => {
  return Math.min(baseDelay * Math.pow(2, attempt), 30000) // Max 30 seconds
}

/**
 * Custom hook for API calls with retry mechanism
 * 
 * @example
 * ```tsx
 * const { data, error, isLoading, execute } = useApiWithRetry({
 *   maxRetries: 3,
 *   retryDelay: 1000,
 *   onSuccess: (data) => console.log('Success:', data),
 *   onError: (error) => console.error('Error:', error)
 * })
 * 
 * // Call API
 * await execute(() => fetch('/api/data'))
 * ```
 */
export function useApiWithRetry<T>(options: UseApiOptions<T> = {}) {
  const {
    maxRetries = 3,
    retryDelay = 1000,
    retryCondition = defaultRetryCondition,
    onRetry,
    onSuccess,
    onError,
  } = options

  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    error: null,
    isLoading: false,
    isRetrying: false,
    retryCount: 0,
  })

  const execute = useCallback(
    async (fetchFn: () => Promise<Response>): Promise<T | null> => {
      let lastError: any = null
      let attempt = 0

      setState((prev) => ({
        ...prev,
        isLoading: true,
        error: null,
        retryCount: 0,
      }))

      while (attempt <= maxRetries) {
        try {
          const response = await fetchFn()
          
          // If response is not OK and should retry
          if (!response.ok && retryCondition({ status: response.status })) {
            lastError = { status: response.status, message: await response.text() }
            
            // If we have retries left
            if (attempt < maxRetries) {
              attempt++
              const delay = getRetryDelay(attempt - 1, retryDelay)
              
              setState((prev) => ({
                ...prev,
                isRetrying: true,
                retryCount: attempt,
              }))

              if (onRetry) {
                onRetry(attempt, lastError)
              }

              // Wait before retrying
              await new Promise((resolve) => setTimeout(resolve, delay))
              continue
            }
          }

          // If response is OK
          if (response.ok) {
            const data = await response.json()
            
            setState({
              data,
              error: null,
              isLoading: false,
              isRetrying: false,
              retryCount: 0,
            })

            if (onSuccess) {
              onSuccess(data)
            }

            return data
          }

          // Response not OK but shouldn't retry
          lastError = { status: response.status, message: await response.text() }
          break
        } catch (error: any) {
          lastError = error
          
          // Check if should retry
          if (retryCondition(error) && attempt < maxRetries) {
            attempt++
            const delay = getRetryDelay(attempt - 1, retryDelay)
            
            setState((prev) => ({
              ...prev,
              isRetrying: true,
              retryCount: attempt,
            }))

            if (onRetry) {
              onRetry(attempt, error)
            }

            await new Promise((resolve) => setTimeout(resolve, delay))
            continue
          }

          break
        }
      }

      // All retries failed or non-retryable error
      setState({
        data: null,
        error: lastError,
        isLoading: false,
        isRetrying: false,
        retryCount: attempt,
      })

      if (onError) {
        onError(lastError)
      }

      return null
    },
    [maxRetries, retryDelay, retryCondition, onRetry, onSuccess, onError]
  )

  const reset = useCallback(() => {
    setState({
      data: null,
      error: null,
      isLoading: false,
      isRetrying: false,
      retryCount: 0,
    })
  }, [])

  return {
    ...state,
    execute,
    reset,
  }
}

/**
 * Simplified version for simple fetch calls
 * 
 * @example
 * ```tsx
 * const { data, error, loading, retry } = useFetchWithRetry<T>('/api/data')
 * ```
 */
export function useFetchWithRetry<T>(url: string, options: RequestInit & UseApiOptions<T> = {}) {
  const fetchFn = useCallback(
    () => fetch(url, options),
    [url, options]
  )

  return useApiWithRetry<T>({
    ...options,
    maxRetries: options.maxRetries ?? 3,
  })
}

export default useApiWithRetry
