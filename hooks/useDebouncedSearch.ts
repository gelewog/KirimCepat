'use client'

import { useState, useEffect, useCallback } from 'react'

/**
 * Hook untuk debounced search
 * Menunda update nilai sampai setelah delay tertentu
 * Mengurangi jumlah API calls / filtering yang tidak perlu
 */
export function useDebouncedSearch(
  initialValue: string = '',
  delay: number = 500
) {
  const [searchTerm, setSearchTerm] = useState(initialValue)
  const [debouncedValue, setDebouncedValue] = useState(initialValue)

  // Update debounced value after delay
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(searchTerm)
    }, delay)

    // Cleanup timeout if value changes before delay completes
    return () => {
      clearTimeout(handler)
    }
  }, [searchTerm, delay])

  // Reset search term and debounced value
  const clearSearch = useCallback(() => {
    setSearchTerm('')
    setDebouncedValue('')
  }, [])

  return {
    searchTerm,
    debouncedValue,
    setSearchTerm,
    clearSearch,
    isSearching: searchTerm !== debouncedValue,
  }
}

/**
 * Hook untuk server-side search dengan debounce
 * Cocok untuk search yang memerlukan API call
 */
export function useServerSearch<T>(
  fetchData: (query: string) => Promise<T[]>,
  initialData: T[] = [],
  delay: number = 500
) {
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedValue, setDebouncedValue] = useState('')
  const [results, setResults] = useState<T[]>(initialData)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Update debounced value after delay
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(searchTerm)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [searchTerm, delay])

  // Fetch data when debounced value changes
  useEffect(() => {
    const fetchResults = async () => {
      if (!debouncedValue) {
        setResults(initialData)
        return
      }

      setIsLoading(true)
      setError(null)

      try {
        const data = await fetchData(debouncedValue)
        setResults(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
      } finally {
        setIsLoading(false)
      }
    }

    fetchResults()
  }, [debouncedValue, fetchData, initialData])

  const clearSearch = useCallback(() => {
    setSearchTerm('')
    setDebouncedValue('')
    setResults(initialData)
  }, [initialData])

  return {
    searchTerm,
    setSearchTerm,
    results,
    isLoading,
    error,
    clearSearch,
    isSearching: searchTerm !== debouncedValue,
  }
}

/**
 * Hook untuk local search/filter dengan debounce
 * Cocok untuk filtering array di client-side
 */
export function useLocalSearch<T>(
  data: T[],
  searchFields: (keyof T)[],
  delay: number = 300
) {
  const [searchTerm, setSearchTerm] = useState('')
  const [debouncedValue, setDebouncedValue] = useState('')

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(searchTerm)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [searchTerm, delay])

  // Filter data based on debounced value
  const filteredData = debouncedValue
    ? data.filter((item) =>
        searchFields.some((field) => {
          const value = item[field]
          if (typeof value === 'string') {
            return value.toLowerCase().includes(debouncedValue.toLowerCase())
          }
          if (typeof value === 'number') {
            return value.toString().includes(debouncedValue)
          }
          return false
        })
      )
    : data

  const clearSearch = useCallback(() => {
    setSearchTerm('')
    setDebouncedValue('')
  }, [])

  return {
    searchTerm,
    setSearchTerm,
    filteredData,
    clearSearch,
    isSearching: searchTerm !== debouncedValue,
    resultCount: filteredData.length,
    totalCount: data.length,
  }
}
