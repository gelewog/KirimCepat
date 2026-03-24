/**
 * Mock Location Provider - Untuk Testing
 * 
 * Cara penggunaan:
 * 1. Import komponen ini di halaman yang ingin ditest
 * 2. Aktifkan dengan menambahkan ?mockLocation=true di URL
 * 3. Kurir akan bergerak otomatis mengikuti rute
 * 
 * Untuk menghapus: Hapus import dan usage dari halaman
 */

'use client'

import { useState, useEffect, useCallback, useRef } from 'react'

export interface MockLocationConfig {
  // Route coordinates (array of [lat, lng])
  route: [number, number][]
  // Speed in km/h
  speed?: number
  // Update interval in ms
  updateInterval?: number
  // Add some random deviation to simulate real GPS
  addDeviation?: boolean
  // Deviation range in meters
  deviationRange?: number
}

export interface MockLocationState {
  isPlaying: boolean
  currentIndex: number
  totalPoints: number
  progress: number
  currentLocation: {
    lat: number
    lng: number
    accuracy: number
    heading: number
    speed: number
  } | null
}

// Default demo route - Jakarta to nearby areas
export const DEFAULT_ROUTE: [number, number][] = [
  [-6.2088, 106.8456], // Jakarta
  [-6.2095, 106.8470],
  [-6.2105, 106.8485],
  [-6.2120, 106.8500],
  [-6.2140, 106.8515],
  [-6.2160, 106.8530],
  [-6.2180, 106.8545],
  [-6.2200, 106.8560],
  [-6.2220, 106.8575],
  [-6.2240, 106.8590],
  [-6.2260, 106.8605],
  [-6.2280, 106.8620],
  [-6.2300, 106.8635],
  [-6.2320, 106.8650],
  [-6.2340, 106.8665],
  [-6.2360, 106.8680],
]

// Generate intermediate points between route coordinates
function interpolateRoute(route: [number, number][], pointsPerSegment: number = 10): [number, number][] {
  const result: [number, number][] = []
  
  for (let i = 0; i < route.length - 1; i++) {
    const start = route[i]
    const end = route[i + 1]
    
    for (let j = 0; j < pointsPerSegment; j++) {
      const t = j / pointsPerSegment
      const lat = start[0] + (end[0] - start[0]) * t
      const lng = start[1] + (end[1] - start[1]) * t
      result.push([lat, lng])
    }
  }
  
  // Add final point
  result.push(route[route.length - 1])
  
  return result
}

// Calculate heading between two points
function calculateHeading(from: [number, number], to: [number, number]): number {
  const dLng = (to[1] - from[1]) * Math.PI / 180
  const lat1 = from[0] * Math.PI / 180
  const lat2 = to[0] * Math.PI / 180
  
  const y = Math.sin(dLng) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng)
  
  let heading = Math.atan2(y, x) * 180 / Math.PI
  heading = (heading + 360) % 360
  
  return heading
}

// Add random GPS deviation
function addDeviation(lat: number, lng: number, rangeMeters: number): [number, number] {
  // 1 degree ≈ 111km at equator
  const latChange = (Math.random() - 0.5) * 2 * (rangeMeters / 111000)
  const lngChange = (Math.random() - 0.5) * 2 * (rangeMeters / 111000)
  
  return [lat + latChange, lng + lngChange]
}

export function useMockLocation(config: MockLocationConfig) {
  const {
    route,
    speed = 30, // 30 km/h default
    updateInterval = 1000, // 1 second default
    addDeviation: shouldAddDeviation = true,
    deviationRange = 10 // 10 meters
  } = config
  
  const [state, setState] = useState<MockLocationState>({
    isPlaying: false,
    currentIndex: 0,
    totalPoints: 0,
    progress: 0,
    currentLocation: null
  })
  
  const [fullRoute, setFullRoute] = useState<[number, number][]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const isClientRef = useRef(false)
  
  // Initialize route interpolation
  useEffect(() => {
    isClientRef.current = true
    if (!route || route.length === 0) return
    
    const interpolated = interpolateRoute(route)
    setFullRoute(interpolated)
    setState(prev => ({
      ...prev,
      totalPoints: interpolated.length
    }))
  }, [route]) // Only re-run when route reference changes
  
  // Calculate distance between points
  const calculateDistance = useCallback((from: [number, number], to: [number, number]): number => {
    const R = 6371000 // Earth radius in meters
    const dLat = (to[0] - from[0]) * Math.PI / 180
    const dLng = (to[1] - from[1]) * Math.PI / 180
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(from[0] * Math.PI / 180) * Math.cos(to[0] * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }, [])
  
  // Start simulation
  const play = useCallback(() => {
    if (intervalRef.current) return
    
    setState(prev => ({ ...prev, isPlaying: true }))
    
    intervalRef.current = setInterval(() => {
      setState(prev => {
        if (prev.currentIndex >= fullRoute.length - 1) {
          // Loop back to start
          return { ...prev, currentIndex: 0, progress: 0 }
        }
        
        const nextIndex = prev.currentIndex + 1
        const currentPoint = fullRoute[prev.currentIndex]
        const nextPoint = fullRoute[nextIndex]
        
        if (!currentPoint || !nextPoint) return prev
        
        // Calculate current values
        let lat = nextPoint[0]
        let lng = nextPoint[1]
        
        // Add GPS deviation if enabled
        if (shouldAddDeviation) {
          const withDeviation = addDeviation(lat, lng, deviationRange)
          lat = withDeviation[0]
          lng = withDeviation[1]
        }
        
        // Calculate heading
        const heading = calculateHeading(currentPoint, nextPoint)
        
        // Calculate speed (add some variation)
        const speedVariation = speed + (Math.random() - 0.5) * 10
        
        // Calculate accuracy (better when moving slower)
        const accuracy = 5 + Math.random() * 15
        
        return {
          ...prev,
          currentIndex: nextIndex,
          progress: (nextIndex / fullRoute.length) * 100,
          currentLocation: {
            lat,
            lng,
            accuracy,
            heading,
            speed: speedVariation / 3.6 // Convert km/h to m/s
          }
        }
      })
    }, updateInterval)
  }, [fullRoute, speed, updateInterval, addDeviation, deviationRange])
  
  // Pause simulation
  const pause = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    setState(prev => ({ ...prev, isPlaying: false }))
  }, [])
  
  // Stop and reset
  const stop = useCallback(() => {
    pause()
    setState(prev => ({
      ...prev,
      currentIndex: 0,
      progress: 0,
      currentLocation: null
    }))
  }, [pause])
  
  // Jump to specific index
  const jumpTo = useCallback((index: number) => {
    if (index < 0 || index >= fullRoute.length) return
    
    const point = fullRoute[index]
    if (!point) return
    
    let lat = point[0]
    let lng = point[1]
    
    if (shouldAddDeviation) {
      const withDeviation = addDeviation(lat, lng, deviationRange)
      lat = withDeviation[0]
      lng = withDeviation[1]
    }
    
    // Calculate heading from previous point
    let heading = 0
    if (index > 0) {
      const prevPoint = fullRoute[index - 1]
      if (prevPoint) {
        heading = calculateHeading(prevPoint, point)
      }
    }
    
    setState(prev => ({
      ...prev,
      currentIndex: index,
      progress: (index / fullRoute.length) * 100,
      currentLocation: {
        lat,
        lng,
        accuracy: 10,
        heading,
        speed: speed / 3.6
      }
    }))
  }, [fullRoute, addDeviation, deviationRange, speed])
  
  // Set speed
  const setSpeed = useCallback((newSpeed: number) => {
    // Restart with new speed if currently playing
    const wasPlaying = state.isPlaying
    if (wasPlaying) {
      pause()
    }
    
    // Speed change will take effect on next interval
    // For immediate effect, we need to restart
    if (wasPlaying) {
      setTimeout(play, 0)
    }
  }, [state.isPlaying, pause, play])
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [])
  
  return {
    ...state,
    play,
    pause,
    stop,
    jumpTo,
    setSpeed,
    // Utils
    fullRoute,
    calculateDistance
  }
}

// Check if mock location should be enabled via URL
export function isMockLocationEnabled(): boolean {
  if (typeof window === 'undefined') return false
  return new URLSearchParams(window.location.search).get('mockLocation') === 'true'
}

// Get config from URL params
export function getMockLocationConfigFromURL(): Partial<MockLocationConfig> | null {
  if (typeof window === 'undefined') return null
  
  const params = new URLSearchParams(window.location.search)
  const enabled = params.get('mockLocation')
  
  if (enabled !== 'true') return null
  
  const config: Partial<MockLocationConfig> = {}
  
  const speed = params.get('speed')
  if (speed) config.speed = parseFloat(speed)
  
  const interval = params.get('interval')
  if (interval) config.updateInterval = parseInt(interval)
  
  const deviation = params.get('deviation')
  if (deviation !== null) config.addDeviation = deviation !== 'false'
  
  const range = params.get('range')
  if (range) config.deviationRange = parseFloat(range)
  
  return config
}

export default useMockLocation
