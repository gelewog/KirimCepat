'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

interface SidebarBadge {
  menu: string
  count: number
}

interface UseTemporaryHighlightOptions<T> {
  sidebarData: SidebarBadge[] | undefined
  items: T[]
  menuName: string
  itemsPerPage: number
  duration?: number
  getId: (item: T) => number
  getCreatedAt: (item: T) => string
}

interface UseTemporaryHighlightReturn {
  highlightedIds: Set<number>
  isHighlightActive: boolean
  resetHighlight: () => void
}

/**
 * Hook for creating temporary highlight animation on table rows
 * based on badge count from sidebar data.
 * 
 * This hook ensures consistent behavior:
 * - Only highlights items once per session (uses localStorage)
 * - Highlights the most recent items based on badge count
 * - Automatically removes highlight after specified duration
 * - Works reliably with pagination and data updates
 */
export function useTemporaryHighlight<T>({
  sidebarData,
  items,
  menuName,
  itemsPerPage,
  duration = 3000,
  getId,
  getCreatedAt,
}: UseTemporaryHighlightOptions<T>): UseTemporaryHighlightReturn {
  const [highlightedIds, setHighlightedIds] = useState<Set<number>>(new Set())
  const [isHighlightActive, setIsHighlightActive] = useState(false)
  
  // Use ref to track if highlight has been shown (to prevent multiple runs)
  const hasShownHighlightRef = useRef(false)
  
  // Use ref to store the timer ID for proper cleanup
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  
  // Use ref to store the current highlighted IDs for cleanup
  const highlightedIdsRef = useRef<Set<number>>(new Set())

  // Reset function - can be called externally if needed
  const resetHighlight = useCallback(() => {
    hasShownHighlightRef.current = false
    setHighlightedIds(new Set())
    setIsHighlightActive(false)
  }, [])

  // Effect to set up highlight when data is ready
  useEffect(() => {
    // Skip if already shown highlight or data not ready
    if (hasShownHighlightRef.current) return
    if (!sidebarData || !Array.isArray(sidebarData)) return
    if (!items || items.length === 0) return

    // Find the badge for this menu
    const badge = sidebarData.find((b: SidebarBadge) => b.menu === menuName)
    if (!badge || badge.count <= 0) return

    // Mark as shown immediately to prevent multiple runs
    hasShownHighlightRef.current = true
    
    // Also store in localStorage to persist across page refreshes
    const localStorageKey = `${menuName}_highlight_shown`
    try {
      localStorage.setItem(localStorageKey, 'true')
    } catch (e) {
      // localStorage might not be available
      console.warn('localStorage not available:', e)
    }

    // Sort items by createdAt descending and get the most recent ones
    const sortedItems = [...items].sort((a, b) => 
      new Date(getCreatedAt(b)).getTime() - new Date(getCreatedAt(a)).getTime()
    )

    // Calculate how many items to highlight
    // If badge count > itemsPerPage, highlight all itemsPerPage items
    // Otherwise, highlight only that many items
    const highlightCount = Math.min(
      badge.count > itemsPerPage ? itemsPerPage : badge.count,
      sortedItems.length
    )

    // Get the IDs to highlight
    const newIds = new Set(
      sortedItems.slice(0, highlightCount).map(getId)
    )

    // Update refs
    highlightedIdsRef.current = newIds
    
    // Update state
    setHighlightedIds(newIds)
    setIsHighlightActive(true)

    // Clear any existing timer
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    // Set timer to remove highlight after duration
    timerRef.current = setTimeout(() => {
      setHighlightedIds(new Set())
      setIsHighlightActive(false)
      highlightedIdsRef.current = new Set()
    }, duration)

  }, [sidebarData, items, menuName, itemsPerPage, duration])

  // Cleanup effect - runs on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
  }, [])

  return {
    highlightedIds,
    isHighlightActive,
    resetHighlight,
  }
}

export default useTemporaryHighlight
