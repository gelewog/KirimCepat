'use client'

import { useState, useCallback, useRef, useEffect } from 'react'
import type { Location } from './types/courier-maps'

interface UseReroutingOptions {
  jobId: string
  enabled: boolean
  routeGeometry?: [number, number][]
  currentLocation?: Location | null
  onRerouteNeeded?: () => void
  onOffRouteDetected?: (distance: number) => void
}

interface ReroutingState {
  isOffRoute: boolean
  distanceFromRoute: number
  offRouteCount: number
  isRecalculating: boolean
  lastRerouteTime: Date | null
}

// Calculate distance from point to line segment
function pointToLineDistance(
  point: [number, number],
  lineStart: [number, number],
  lineEnd: [number, number]
): number {
  const [x, y] = point
  const [x1, y1] = lineStart
  const [x2, y2] = lineEnd

  const A = x - x1
  const B = y - y1
  const C = x2 - x1
  const D = y2 - y1

  const dot = A * C + B * D
  const lenSq = C * C + D * D
  let param = -1

  if (lenSq !== 0) {
    param = dot / lenSq
  }

  let xx, yy

  if (param < 0) {
    xx = x1
    yy = y1
  } else if (param > 1) {
    xx = x2
    yy = y2
  } else {
    xx = x1 + param * C
    yy = y1 + param * D
  }

  const dx = x - xx
  const dy = y - yy

  // Convert to meters (approximate)
  return Math.sqrt(dx * dx + dy * dy) * 111000
}

// Calculate distance from point to entire route polyline
function distanceToRoute(
  point: [number, number],
  routeGeometry: [number, number][]
): number {
  if (!routeGeometry || routeGeometry.length < 2) return Infinity

  let minDistance = Infinity

  for (let i = 0; i < routeGeometry.length - 1; i++) {
    const distance = pointToLineDistance(point, routeGeometry[i], routeGeometry[i + 1])
    if (distance < minDistance) {
      minDistance = distance
    }
  }

  return minDistance
}

// Find closest point on route and return progress
function findClosestPointOnRoute(
  point: [number, number],
  routeGeometry: [number, number][]
): { index: number; distance: number; progress: number } {
  if (!routeGeometry || routeGeometry.length < 2) {
    return { index: 0, distance: Infinity, progress: 0 }
  }

  let minDistance = Infinity
  let closestIndex = 0

  for (let i = 0; i < routeGeometry.length - 1; i++) {
    const distance = pointToLineDistance(point, routeGeometry[i], routeGeometry[i + 1])
    if (distance < minDistance) {
      minDistance = distance
      closestIndex = i
    }
  }

  const progress = (closestIndex / (routeGeometry.length - 1)) * 100

  return { index: closestIndex, distance: minDistance, progress }
}

export function useRerouting({
  jobId,
  enabled,
  routeGeometry,
  currentLocation,
  onRerouteNeeded,
  onOffRouteDetected
}: UseReroutingOptions) {
  const [state, setState] = useState<ReroutingState>({
    isOffRoute: false,
    distanceFromRoute: 0,
    offRouteCount: 0,
    isRecalculating: false,
    lastRerouteTime: null
  })

  const offRouteHistoryRef = useRef<boolean[]>([])
  const lastLocationRef = useRef<Location | null>(null)
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Thresholds for off-route detection
  const OFF_ROUTE_THRESHOLD = 50 // meters
  const OFF_ROUTE_CONFIRM_COUNT = 3 // consecutive checks
  const REROUTE_COOLDOWN = 30000 // 30 seconds between reroutes

  const checkOffRoute = useCallback(() => {
    if (!currentLocation || !routeGeometry || routeGeometry.length < 2) {
      return
    }

    const point: [number, number] = [currentLocation.lat, currentLocation.lng]
    const { distance, progress } = findClosestPointOnRoute(point, routeGeometry)

    // Update off-route history
    const isCurrentlyOffRoute = distance > OFF_ROUTE_THRESHOLD
    offRouteHistoryRef.current.push(isCurrentlyOffRoute)
    
    // Keep only last N checks
    if (offRouteHistoryRef.current.length > OFF_ROUTE_CONFIRM_COUNT) {
      offRouteHistoryRef.current.shift()
    }

    // Check if consistently off-route
    const offRouteCount = offRouteHistoryRef.current.filter(Boolean).length
    const isConfirmedOffRoute = offRouteCount >= OFF_ROUTE_CONFIRM_COUNT && 
                                offRouteHistoryRef.current.length >= OFF_ROUTE_CONFIRM_COUNT

    setState(prev => ({
      ...prev,
      isOffRoute: isConfirmedOffRoute,
      distanceFromRoute: distance
    }))

    if (isCurrentlyOffRoute) {
      onOffRouteDetected?.(distance)
    }

    // Trigger reroute if confirmed off-route and cooldown has passed
    if (isConfirmedOffRoute && !state.isRecalculating) {
      const now = new Date()
      const cooldownPassed = !state.lastRerouteTime || 
        (now.getTime() - state.lastRerouteTime.getTime()) > REROUTE_COOLDOWN

      if (cooldownPassed) {
        setState(prev => ({ ...prev, isRecalculating: true }))
        onRerouteNeeded?.()
      }
    }

    lastLocationRef.current = currentLocation
  }, [currentLocation, routeGeometry, state.isRecalculating, state.lastRerouteTime, onRerouteNeeded, onOffRouteDetected])

  const recalculateRoute = useCallback(async () => {
    if (!currentLocation) return

    setState(prev => ({ ...prev, isRecalculating: true }))

    try {
      // Fetch new route from current position
      const response = await fetch(`/api/deliveries/route?` +
        `start_lat=${currentLocation.lat}&` +
        `start_lng=${currentLocation.lng}&` +
        `job_id=${jobId}&` +
        `recalculate=true`
      )

      const data = await response.json()

      if (data.success && data.routes && data.routes.length > 0) {
        // Reset off-route detection
        offRouteHistoryRef.current = []
        
        setState(prev => ({
          ...prev,
          isOffRoute: false,
          offRouteCount: 0,
          isRecalculating: false,
          lastRerouteTime: new Date()
        }))

        return data.routes[0]
      }
    } catch (error) {
      console.error('Error recalculating route:', error)
    } finally {
      setState(prev => ({ ...prev, isRecalculating: false }))
    }

    return null
  }, [currentLocation, jobId])

  const resetOffRouteDetection = useCallback(() => {
    offRouteHistoryRef.current = []
    setState({
      isOffRoute: false,
      distanceFromRoute: 0,
      offRouteCount: 0,
      isRecalculating: false,
      lastRerouteTime: null
    })
  }, [])

  const acknowledgeOffRoute = useCallback(() => {
    offRouteHistoryRef.current = []
    setState(prev => ({
      ...prev,
      isOffRoute: false,
      offRouteCount: prev.offRouteCount + 1
    }))
  }, [])

  // Check off-route status periodically
  useEffect(() => {
    if (!enabled) {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current)
        checkIntervalRef.current = null
      }
      return
    }

    checkIntervalRef.current = setInterval(checkOffRoute, 3000) // Check every 3 seconds

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current)
      }
    }
  }, [enabled, checkOffRoute])

  // Calculate progress along route
  const routeProgress = useMemo(() => {
    if (!currentLocation || !routeGeometry) return 0
    
    const point: [number, number] = [currentLocation.lat, currentLocation.lng]
    const { progress } = findClosestPointOnRoute(point, routeGeometry)
    return progress
  }, [currentLocation, routeGeometry])

  return {
    ...state,
    routeProgress,
    recalculateRoute,
    resetOffRouteDetection,
    acknowledgeOffRoute
  }
}

// Helper hook for calculating distance to next turn
export function useDistanceToNextTurn(
  currentLocation: Location | null,
  instructions?: Array<{ way_points?: number[] }>,
  routeGeometry?: [number, number][]
) {
  return useMemo(() => {
    if (!currentLocation || !instructions || !routeGeometry || instructions.length === 0) {
      return { distance: 0, nextInstruction: null, index: -1 }
    }

    const point: [number, number] = [currentLocation.lat, currentLocation.lng]
    const { index: currentIndex } = findClosestPointOnRoute(point, routeGeometry)

    // Find next instruction
    let nextInstructionIndex = -1
    for (let i = 0; i < instructions.length; i++) {
      const instruction = instructions[i]
      if (instruction.way_points && instruction.way_points.length > 0) {
        const instructionPoint = instruction.way_points[0]
        if (instructionPoint > currentIndex) {
          nextInstructionIndex = i
          break
        }
      }
    }

    if (nextInstructionIndex === -1) {
      return { distance: 0, nextInstruction: null, index: -1 }
    }

    // Calculate distance to next instruction
    const nextInstruction = instructions[nextInstructionIndex]
    if (!nextInstruction.way_points || nextInstruction.way_points.length === 0) {
      return { distance: 0, nextInstruction, index: nextInstructionIndex }
    }

    const nextPointIndex = nextInstruction.way_points[0]
    if (nextPointIndex >= routeGeometry.length) {
      return { distance: 0, nextInstruction, index: nextInstructionIndex }
    }

    // Calculate cumulative distance along route
    let distance = 0
    for (let i = currentIndex; i < nextPointIndex && i < routeGeometry.length - 1; i++) {
      const [lat1, lng1] = routeGeometry[i]
      const [lat2, lng2] = routeGeometry[i + 1]
      
      // Haversine distance
      const R = 6371000 // Earth's radius in meters
      const dLat = (lat2 - lat1) * Math.PI / 180
      const dLng = (lng2 - lng1) * Math.PI / 180
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                Math.sin(dLng / 2) * Math.sin(dLng / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      distance += R * c
    }

    return { 
      distance: Math.round(distance), 
      nextInstruction, 
      index: nextInstructionIndex 
    }
  }, [currentLocation, instructions, routeGeometry])
}

// Helper hook for dynamic ETA calculation
export function useDynamicETA(
  remainingDistance: number,
  currentSpeed: number | null | undefined,
  baseETA: number // in minutes
) {
  return useMemo(() => {
    // If we have valid speed data (m/s), calculate ETA based on current speed
    if (currentSpeed && currentSpeed > 0.5) { // Minimum 0.5 m/s (~1.8 km/h)
      const speedKmh = currentSpeed * 3.6 // Convert m/s to km/h
      const etaMinutes = (remainingDistance / speedKmh) * 60
      return Math.round(etaMinutes)
    }

    // Fallback to base ETA if no speed data or moving too slow
    return baseETA
  }, [remainingDistance, currentSpeed, baseETA])
}

import { useMemo } from 'react'
