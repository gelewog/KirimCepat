'use client'

import { useState, useEffect, useCallback } from 'react'

interface OfflineMapBounds {
  minLat: number
  maxLat: number
  minLng: number
  maxLng: number
}

interface OfflineMapOptions {
  onCacheUpdate?: (size: number) => void
}

export function useOfflineMaps({ onCacheUpdate }: OfflineMapOptions = {}) {
  const [isServiceWorkerReady, setIsServiceWorkerReady] = useState(false)
  const [cacheSize, setCacheSize] = useState(0)
  const [isPrecaching, setIsPrecaching] = useState(false)
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null)

  // Register service worker
  useEffect(() => {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
      console.log('[OfflineMaps] Service workers not supported')
      return
    }

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        })
        
        console.log('[OfflineMaps] Service worker registered:', registration.scope)
        setSwRegistration(registration)
        
        // Wait for the service worker to be ready
        const sw = await navigator.serviceWorker.ready
        setIsServiceWorkerReady(true)
        
        // Get initial cache size
        getCacheSize()
        
        // Listen for messages from service worker
        navigator.serviceWorker.addEventListener('message', (event) => {
          if (event.data && event.data.type === 'CACHE_SIZE') {
            setCacheSize(event.data.size)
            onCacheUpdate?.(event.data.size)
          }
        })
        
      } catch (error) {
        console.error('[OfflineMaps] Service worker registration failed:', error)
      }
    }

    registerServiceWorker()
  }, [onCacheUpdate])

  // Get cache size from service worker
  const getCacheSize = useCallback(async () => {
    if (!swRegistration) return 0

    try {
      const response = await swRegistration.active?.postMessage({
        type: 'GET_CACHE_SIZE'
      })
      return cacheSize
    } catch (error) {
      console.error('[OfflineMaps] Error getting cache size:', error)
      return 0
    }
  }, [swRegistration, cacheSize])

  // Precache tiles for an area
  const precacheArea = useCallback(async (
    bounds: OfflineMapBounds,
    zoomLevels: number[] = [10, 11, 12, 13, 14, 15]
  ) => {
    if (!swRegistration || !swRegistration.active) {
      console.log('[OfflineMaps] Service worker not ready')
      return false
    }

    setIsPrecaching(true)

    try {
      swRegistration.active.postMessage({
        type: 'PRECACHE_AREA',
        bounds,
        zoomLevels
      })
      
      // Wait for caching to complete (simplified - in production, use more robust communication)
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      setIsPrecaching(false)
      await getCacheSize()
      
      return true
    } catch (error) {
      console.error('[OfflineMaps] Error precaching area:', error)
      setIsPrecaching(false)
      return false
    }
  }, [swRegistration, getCacheSize])

  // Clear tile cache
  const clearCache = useCallback(async () => {
    if (!swRegistration || !swRegistration.active) {
      return false
    }

    try {
      swRegistration.active.postMessage({
        type: 'CLEAR_TILES'
      })
      
      setCacheSize(0)
      onCacheUpdate?.(0)
      
      return true
    } catch (error) {
      console.error('[OfflineMaps] Error clearing cache:', error)
      return false
    }
  }, [swRegistration, onCacheUpdate])

  // Check if online
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    if (typeof window === 'undefined') return

    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Precache current route area when job is loaded
  const precacheCurrentRoute = useCallback(async (
    pickupLocation: { lat: number; lng: number },
    destinationLocation: { lat: number; lng: number }
  ) => {
    // Calculate bounds from pickup to destination
    const bounds: OfflineMapBounds = {
      minLat: Math.min(pickupLocation.lat, destinationLocation.lat) - 0.05,
      maxLat: Math.max(pickupLocation.lat, destinationLocation.lat) + 0.05,
      minLng: Math.min(pickupLocation.lng, destinationLocation.lng) - 0.05,
      maxLng: Math.max(pickupLocation.lng, destinationLocation.lng) + 0.05
    }

    return precacheArea(bounds)
  }, [precacheArea])

  return {
    // State
    isServiceWorkerReady,
    cacheSize,
    isPrecaching,
    isOnline,
    
    // Methods
    precacheArea,
    precacheCurrentRoute,
    clearCache,
    getCacheSize
  }
}

export default useOfflineMaps
