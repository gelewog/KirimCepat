'use client'

import { useState, useCallback, useEffect } from 'react'

export interface CachedRoute {
  id: string
  jobId: string
  geometry: [number, number][]
  instructions: any[]
  distance: number
  duration: number
  polyline: string
  cachedAt: string
  expiresAt: string
}

const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
const ROUTE_CACHE_KEY = 'kirim_cepat_route_cache'

interface RouteCache {
  [jobId: string]: CachedRoute
}

export function useRouteCache() {
  const [cache, setCache] = useState<RouteCache>({})
  const [isLoaded, setIsLoaded] = useState(false)

  // Load cache from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    try {
      const stored = localStorage.getItem(ROUTE_CACHE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as RouteCache
        // Filter out expired routes
        const now = new Date().getTime()
        const valid: RouteCache = {}
        
        Object.entries(parsed).forEach(([key, value]) => {
          if (new Date(value.expiresAt).getTime() > now) {
            valid[key] = value
          }
        })
        
        setCache(valid)
        
        // Clean up expired entries
        if (Object.keys(valid).length !== Object.keys(parsed).length) {
          localStorage.setItem(ROUTE_CACHE_KEY, JSON.stringify(valid))
        }
      }
    } catch (e) {
      console.error('Error loading route cache:', e)
    }
    
    setIsLoaded(true)
  }, [])

  // Save to localStorage whenever cache changes
  const saveToStorage = useCallback((newCache: RouteCache) => {
    if (typeof window === 'undefined') return
    
    try {
      localStorage.setItem(ROUTE_CACHE_KEY, JSON.stringify(newCache))
    } catch (e) {
      console.error('Error saving route cache:', e)
    }
  }, [])

  // Get cached route for a job
  const getCachedRoute = useCallback((jobId: string): CachedRoute | null => {
    const route = cache[jobId]
    if (!route) return null
    
    // Check if expired
    if (new Date(route.expiresAt).getTime() < new Date().getTime()) {
      // Remove expired route
      const newCache = { ...cache }
      delete newCache[jobId]
      setCache(newCache)
      saveToStorage(newCache)
      return null
    }
    
    return route
  }, [cache, saveToStorage])

  // Save route to cache
  const saveRoute = useCallback((
    jobId: string,
    routeData: {
      id: string
      geometry: [number, number][]
      instructions: any[]
      distance: number
      duration: number
      polyline: string
    }
  ) => {
    const now = new Date()
    const expiresAt = new Date(now.getTime() + CACHE_DURATION)
    
    const cachedRoute: CachedRoute = {
      ...routeData,
      jobId,
      cachedAt: now.toISOString(),
      expiresAt: expiresAt.toISOString()
    }
    
    const newCache = { ...cache, [jobId]: cachedRoute }
    setCache(newCache)
    saveToStorage(newCache)
    
    return cachedRoute
  }, [cache, saveToStorage])

  // Clear specific route from cache
  const clearRoute = useCallback((jobId: string) => {
    const newCache = { ...cache }
    delete newCache[jobId]
    setCache(newCache)
    saveToStorage(newCache)
  }, [cache, saveToStorage])

  // Clear all cached routes
  const clearAllRoutes = useCallback(() => {
    setCache({})
    if (typeof window !== 'undefined') {
      localStorage.removeItem(ROUTE_CACHE_KEY)
    }
  }, [])

  // Get all cached job IDs
  const getCachedJobIds = useCallback((): string[] => {
    return Object.keys(cache)
  }, [cache])

  // Get cache size (number of cached routes)
  const getCacheSize = useCallback((): number => {
    return Object.keys(cache).length
  }, [cache])

  return {
    // State
    cache,
    isLoaded,
    
    // Methods
    getCachedRoute,
    saveRoute,
    clearRoute,
    clearAllRoutes,
    getCachedJobIds,
    getCacheSize
  }
}

export default useRouteCache
