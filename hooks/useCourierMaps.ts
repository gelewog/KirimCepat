'use client'

import { useState, useCallback, useMemo } from 'react'
import type {
  DeliveryData,
  RouteOption,
  RouteInfo,
  WeatherInfo,
  TrafficInfo,
  HighlightedInstruction,
  RouteInstruction,
  Location
} from './types/courier-maps'

// Haversine distance calculation
function calculateDistance(point1: { lat: number; lng: number }, point2: { lat: number; lng: number }): number {
  const R = 6371000 // Earth's radius in meters
  const dLat = (point2.lat - point1.lat) * Math.PI / 180
  const dLng = (point2.lng - point1.lng) * Math.PI / 180
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(point1.lat * Math.PI / 180) * Math.cos(point2.lat * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Calculate distance to next turn
function calculateDistanceToNextTurn(
  currentLocation: Location,
  instructions: RouteInstruction[],
  routeGeometry?: [number, number][] | null
): { distance: number; nextInstruction: RouteInstruction | null; index: number } {
  if (!instructions || instructions.length === 0 || !routeGeometry) {
    return { distance: 0, nextInstruction: null, index: -1 }
  }

  // Find the next instruction that hasn't been passed
  // For simplicity, we'll find the instruction with the smallest distance
  let minDistance = Infinity
  let nextIndex = -1

  for (let i = 0; i < instructions.length; i++) {
    const instruction = instructions[i]
    if (instruction.way_points && instruction.way_points.length > 0 && routeGeometry) {
      // Get the first way point for this instruction
      const pointIndex = instruction.way_points[0]
      if (pointIndex < routeGeometry.length) {
        const point = routeGeometry[pointIndex]
        const distance = calculateDistance(
          currentLocation,
          { lat: point[0], lng: point[1] }
        )
        if (distance < minDistance && distance > 5) { // At least 5m away
          minDistance = distance
          nextIndex = i
        }
      }
    }
  }

  if (nextIndex === -1) {
    return { distance: 0, nextInstruction: null, index: -1 }
  }

  return {
    distance: Math.round(minDistance),
    nextInstruction: instructions[nextIndex],
    index: nextIndex
  }
}

// Calculate dynamic ETA based on current speed
function calculateDynamicETA(
  remainingDistance: number, // in km
  remainingTime: number, // in minutes (base)
  currentSpeed?: number | null // in m/s
): number {
  // If we have valid speed data (> 1 m/s = ~3.6 km/h)
  if (currentSpeed && currentSpeed > 1) {
    const speedKmh = currentSpeed * 3.6
    const etaMinutes = (remainingDistance / speedKmh) * 60
    // Use weighted average: 70% calculated, 30% base
    return Math.round(etaMinutes * 0.7 + remainingTime * 0.3)
  }
  return remainingTime
}

export function useCourierMaps(jobId: string) {
  const [job, setJob] = useState<DeliveryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null)
  const [routeOptions, setRouteOptions] = useState<RouteOption[]>([])
  const [selectedRouteId, setSelectedRouteId] = useState<string>('')
  const [selectedRouteGeometry, setSelectedRouteGeometry] = useState<[number, number][] | null>(null)
  const [loadingRoutes, setLoadingRoutes] = useState(false)
  const [selectedRouteForDetail, setSelectedRouteForDetail] = useState<RouteOption | null>(null)
  const [highlightedInstruction, setHighlightedInstruction] = useState<HighlightedInstruction | null>(null)
  const [remainingDistance, setRemainingDistance] = useState<number>(0)
  const [remainingTime, setRemainingTime] = useState<number>(0)
  const [dynamicETA, setDynamicETA] = useState<number>(0)
  const [distanceToNextTurn, setDistanceToNextTurn] = useState<number>(0)
  const [nextInstruction, setNextInstruction] = useState<RouteInstruction | null>(null)
  const [progress, setProgress] = useState(0)
  const [weather, setWeather] = useState<WeatherInfo | null>(null)
  const [traffic, setTraffic] = useState<TrafficInfo | null>(null)

  const fetchJobDetails = useCallback(async () => {
    try {
      const res = await fetch(`/api/courier/jobs/${jobId}`)
      const data = await res.json()
      if (res.ok) {
        setJob(data)
        setRemainingDistance(data.distance || 0)
        setRemainingTime(data.estimatedTime || 0)
        return data
      } else {
        setError(data.error || 'Job tidak ditemukan')
        return null
      }
    } catch (e) {
      setError('Gagal memuat data pengiriman')
      return null
    } finally {
      setLoading(false)
    }
  }, [jobId])

  const fetchRouteAlternatives = useCallback(async (jobData: DeliveryData) => {
    if (!jobData.senderLatitude || !jobData.senderLongitude || 
        !jobData.receiverLatitude || !jobData.receiverLongitude) {
      generateMockRouteOptions(jobData)
      return
    }

    setLoadingRoutes(true)
    try {
      const url = `/api/deliveries/route?start_lat=${jobData.senderLatitude}&start_lng=${jobData.senderLongitude}&end_lat=${jobData.receiverLatitude}&end_lng=${jobData.receiverLongitude}&mode=alternatives`
      
      const response = await fetch(url)
      const data = await response.json()

      if (data.success && data.routes && data.routes.length > 0) {
        const routes: RouteOption[] = data.routes.map((route: any, index: number) => ({
          id: route.id || `route-${index + 1}`,
          type: route.type || 'car',
          duration: route.duration,
          distance: route.distance,
          description: route.description || `Rute ${index + 1}`,
          tags: route.tags || [],
          warnings: route.profile === 'driving-car' ? ['Rute ini melewati tol'] : undefined,
          polyline: JSON.stringify(route.geometry),
          isRecommended: route.isRecommended || index === 0,
          instructions: route.instructions || []
        }))

        setRouteOptions(routes)
        setSelectedRouteId(routes[0].id)
        
        if (routes[0].polyline) {
          setSelectedRouteGeometry(JSON.parse(routes[0].polyline))
        }
        
        setRemainingDistance(routes[0].distance)
        setRemainingTime(routes[0].duration)
      } else {
        generateMockRouteOptions(jobData)
      }
    } catch (error) {
      console.error('Error fetching route alternatives:', error)
      generateMockRouteOptions(jobData)
    } finally {
      setLoadingRoutes(false)
    }
  }, [])

  const generateMockRouteOptions = useCallback((jobData: DeliveryData) => {
    const baseDistance = jobData.distance || 25
    const baseDuration = jobData.estimatedTime || 45
    
    const routes: RouteOption[] = [
      {
        id: 'route-1',
        type: 'car',
        duration: Math.round(baseDuration * 0.9),
        distance: parseFloat((baseDistance * 1.1).toFixed(1)),
        description: 'lewat Jl. Pantura/Jl. Tol Surabaya - Gempol/Jl. Tol Surabaya - Porong',
        tags: ['Rute tercepat', 'lalu lintas normal'],
        warnings: ['Rute ini melewati tol'],
        isRecommended: true
      },
      {
        id: 'route-2',
        type: 'motorcycle',
        duration: Math.round(baseDuration * 1.1),
        distance: parseFloat((baseDistance * 0.95).toFixed(1)),
        description: 'lewat Jl. Ahmad Yani',
        tags: ['Rute terbaik saat ini sesuai kondisi lalu lintas'],
        isRecommended: false
      },
      {
        id: 'route-3',
        type: 'motorcycle',
        duration: Math.round(baseDuration * 1.15),
        distance: parseFloat((baseDistance * 0.98).toFixed(1)),
        description: 'lewat Jl. Raya Surabaya - Malang dan Jl. Ahmad Yani',
        tags: [],
        isRecommended: false
      }
    ]
    
    setRouteOptions(routes)
    setSelectedRouteId(routes[0].id)
  }, [])

  const handleRouteSelect = useCallback((routeId: string) => {
    setSelectedRouteId(routeId)
    const selected = routeOptions.find(r => r.id === routeId)
    if (selected) {
      setRemainingDistance(selected.distance)
      setRemainingTime(selected.duration)
      setRouteInfo({
        distance: selected.distance * 1000,
        duration: selected.duration * 60,
        polyline: selected.polyline
      })
      
      if (selected.polyline) {
        try {
          const geometry = JSON.parse(selected.polyline)
          setSelectedRouteGeometry(geometry)
        } catch (e) {
          console.error('Error parsing route geometry:', e)
        }
      }
    }
  }, [routeOptions])

  const handleInstructionClick = useCallback((instruction: RouteInstruction, routePolyline?: string, callback?: (lat: number, lng: number) => void) => {
    if (routePolyline && instruction.way_points && instruction.way_points.length > 0) {
      try {
        const geometry = JSON.parse(routePolyline) as [number, number][]
        const pointIndex = instruction.way_points[0]
        if (geometry[pointIndex]) {
          const [lat, lng] = geometry[pointIndex]
          setHighlightedInstruction({
            lat,
            lng,
            instruction: instruction.instruction,
            name: instruction.name,
            distance: instruction.distance
          })
          callback?.(lat, lng)
          return true
        }
      } catch (e) {
        console.error('Error navigating to instruction location:', e)
      }
    }
    return false
  }, [])

  const fetchWeather = useCallback(async (lat: number, lng: number) => {
    try {
      const response = await fetch(`/api/weather?lat=${lat}&lng=${lng}`)
      const data = await response.json()
      
      if (data.success && data.weather) {
        setWeather({
          temperature: data.weather.temperature,
          condition: data.weather.condition,
          windSpeed: data.weather.windSpeed,
          humidity: data.weather.humidity,
          icon: data.weather.icon
        })
      }
    } catch (error) {
      setWeather({
        temperature: 28,
        condition: 'Berawan',
        windSpeed: 10,
        humidity: 70,
        icon: '⛅'
      })
    }
  }, [])

  const checkTraffic = useCallback((lat: number, lng: number) => {
    const congestionLevels: ('low' | 'moderate' | 'heavy')[] = ['low', 'moderate', 'heavy']
    setTraffic({
      congestion: congestionLevels[Math.floor(Math.random() * 3)],
      incidents: Math.random() > 0.7 ? [
        {
          type: 'Kecelakaan',
          description: 'Kecelakaan lalu lintas',
          location: '2 km di depan'
        }
      ] : undefined
    })
  }, [])

  const updateProgress = useCallback((jobDistance?: number, currentRemaining?: number) => {
    if (jobDistance && currentRemaining !== undefined) {
      const traveled = jobDistance - currentRemaining
      const progressPercent = (traveled / jobDistance) * 100
      setProgress(Math.min(100, Math.max(0, progressPercent)))
    }
  }, [])

  const selectedRoute = useMemo(() => 
    routeOptions.find(r => r.id === selectedRouteId) || null
  , [routeOptions, selectedRouteId])

  const openRouteDetail = useCallback((route: RouteOption) => {
    setSelectedRouteForDetail(route)
  }, [])

  const closeRouteDetail = useCallback(() => {
    setSelectedRouteForDetail(null)
  }, [])

  const clearHighlightedInstruction = useCallback(() => {
    setHighlightedInstruction(null)
  }, [])

  // Calculate distance to next turn based on current location
  const calculateDistanceToNext = useCallback((currentLocation: Location) => {
    const selected = routeOptions.find(r => r.id === selectedRouteId)
    if (!selected || !selected.instructions || !selectedRouteGeometry) {
      return { distance: 0, nextInstruction: null }
    }

    const result = calculateDistanceToNextTurn(
      currentLocation,
      selected.instructions,
      selectedRouteGeometry
    )
    
    setDistanceToNextTurn(result.distance)
    setNextInstruction(result.nextInstruction)
    
    // Calculate dynamic ETA
    const newETA = calculateDynamicETA(
      remainingDistance,
      remainingTime,
      currentLocation.speed
    )
    setDynamicETA(newETA)
    
    return result
  }, [routeOptions, selectedRouteId, selectedRouteGeometry, remainingDistance, remainingTime])

  return {
    // State
    job,
    loading,
    error,
    routeInfo,
    routeOptions,
    selectedRouteId,
    selectedRoute,
    selectedRouteGeometry,
    loadingRoutes,
    selectedRouteForDetail,
    highlightedInstruction,
    remainingDistance,
    remainingTime,
    dynamicETA,
    distanceToNextTurn,
    nextInstruction,
    progress,
    weather,
    traffic,
    
    // Actions
    setJob,
    setLoading,
    setError,
    setRouteInfo,
    setRemainingDistance,
    setRemainingTime,
    setSelectedRouteGeometry,
    setSelectedRouteForDetail,
    
    // Methods
    fetchJobDetails,
    fetchRouteAlternatives,
    handleRouteSelect,
    handleInstructionClick,
    fetchWeather,
    checkTraffic,
    updateProgress,
    openRouteDetail,
    closeRouteDetail,
    clearHighlightedInstruction,
    calculateDistanceToNext
  }
}