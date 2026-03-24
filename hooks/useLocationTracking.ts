'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import type { Location } from './types/courier-maps'

interface UseLocationTrackingOptions {
  jobId: string
  enabled: boolean
  onLocationUpdate?: (location: Location) => void
}

export function useLocationTracking({ jobId, enabled, onLocationUpdate }: UseLocationTrackingOptions) {
  const [currentLocation, setCurrentLocation] = useState<Location | null>(null)
  const [locationAccuracy, setLocationAccuracy] = useState<number>(0)
  const [isOnline, setIsOnline] = useState(true)
  const [batteryLevel, setBatteryLevel] = useState<number>(100)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  
  const watchIdRef = useRef<number | null>(null)

  const setupNetworkListener = useCallback(() => {
    setIsOnline(navigator.onLine)
    window.addEventListener('online', () => setIsOnline(true))
    window.addEventListener('offline', () => setIsOnline(false))
  }, [])

  const getBatteryLevel = useCallback(async () => {
    if ('getBattery' in navigator) {
      try {
        const battery = await (navigator as any).getBattery()
        setBatteryLevel(battery.level * 100)
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(battery.level * 100)
        })
      } catch (e) {}
    }
  }, [])

  const startTracking = useCallback(() => {
    if (!('geolocation' in navigator)) return

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const newLocation: Location = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          lastUpdate: new Date().toISOString(),
          address: '', // Will be set by caller
          heading: position.coords.heading,
          speed: position.coords.speed
        }
        setCurrentLocation(newLocation)
        setLocationAccuracy(position.coords.accuracy)
        setLastUpdate(new Date())
        onLocationUpdate?.(newLocation)
      },
      (error) => {
        console.error('Location error:', error)
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    )
  }, [onLocationUpdate])

  const stopTracking = useCallback(() => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
  }, [])



  useEffect(() => {
    setupNetworkListener()
    getBatteryLevel()
    
    return () => {
      stopTracking()
    }
  }, [setupNetworkListener, getBatteryLevel, stopTracking])

  useEffect(() => {
    if (enabled) {
      startTracking()
    } else {
      stopTracking()
    }
  }, [enabled, startTracking, stopTracking])

  return {
    currentLocation,
    locationAccuracy,
    isOnline,
    batteryLevel,
    lastUpdate,
    startTracking,
    stopTracking
  }
}
