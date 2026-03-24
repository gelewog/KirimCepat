'use client'

import { useState, useCallback, useRef, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { RefreshCw } from 'lucide-react'

interface PullToRefreshProps {
  children: ReactNode
  onRefresh: () => Promise<void>
  pullThreshold?: number
  resistance?: number
  className?: string
}

export function PullToRefresh({
  children,
  onRefresh,
  pullThreshold = 80,
  resistance = 2.5,
  className = ''
}: PullToRefreshProps) {
  const [isPulling, setIsPulling] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [pullDistance, setPullDistance] = useState(0)
  const startY = useRef(0)
  const currentY = useRef(0)

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    // Only enable pull-to-refresh when at the top of the page
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY
      setIsPulling(true)
    }
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling) return
    
    currentY.current = e.touches[0].clientY
    const distance = currentY.current - startY.current
    
    // Only allow pulling down (positive distance)
    if (distance > 0) {
      // Apply resistance to make it feel like pulling against something
      const resistedDistance = distance / resistance
      setPullDistance(Math.min(resistedDistance, pullThreshold * 1.5))
    }
  }, [isPulling, pullThreshold, resistance])

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling) return
    
    setIsPulling(false)
    
    // If pulled past threshold, trigger refresh
    if (pullDistance >= pullThreshold) {
      setIsRefreshing(true)
      setPullDistance(0)
      
      try {
        await onRefresh()
      } finally {
        setIsRefreshing(false)
      }
    } else {
      // Reset if not pulled far enough
      setPullDistance(0)
    }
  }, [isPulling, pullDistance, pullThreshold, onRefresh])

  return (
    <div
      className={`relative ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Refresh Indicator */}
      <AnimatePresence>
        {(isPulling || isRefreshing) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ 
              opacity: 1, 
              height: pullDistance > 20 ? 'auto' : 0 
            }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="flex flex-col items-center justify-center py-3 bg-gradient-to-b from-blue-500/10 to-transparent">
              <motion.div
                animate={{ 
                  rotate: isRefreshing ? 360 : 0,
                  scale: pullDistance / pullThreshold
                }}
                transition={{
                  rotate: isRefreshing 
                    ? { repeat: Infinity, duration: 1, ease: 'linear' }
                    : { duration: 0.3 }
                }}
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  pullDistance >= pullThreshold 
                    ? 'bg-blue-500 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                }`}
              >
                <RefreshCw className="w-5 h-5" />
              </motion.div>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                {isRefreshing 
                  ? 'Memuat ulang...' 
                  : pullDistance >= pullThreshold 
                    ? 'Lepaskan untuk memuat ulang' 
                    : 'Tarik ke bawah untuk memuat ulang'}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <div style={{ 
        transform: isPulling ? `translateY(${pullDistance}px)` : 'translateY(0)',
        transition: isPulling ? 'none' : 'transform 0.3s ease-out'
      }}>
        {children}
      </div>
    </div>
  )
}

// Simplified hook for manual refresh control
interface UsePullToRefreshReturn {
  isRefreshing: boolean
  isPulling: boolean
  pullDistance: number
  triggerRefresh: () => Promise<void>
}

export function usePullToRefresh(
  onRefresh: () => Promise<void>
): UsePullToRefreshReturn {
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isPulling, setIsPulling] = useState(false)
  const [pullDistance, setPullDistance] = useState(0)
  const startY = useRef(0)

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY
      setIsPulling(true)
    }
  }, [])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling) return
    
    const distance = e.touches[0].clientY - startY.current
    if (distance > 0) {
      setPullDistance(Math.min(distance / 2.5, 80))
    }
  }, [isPulling])

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling) return
    
    setIsPulling(false)
    
    if (pullDistance >= 80) {
      setIsRefreshing(true)
      setPullDistance(0)
      
      try {
        await onRefresh()
      } finally {
        setIsRefreshing(false)
      }
    } else {
      setPullDistance(0)
    }
  }, [isPulling, pullDistance, onRefresh])

  const triggerRefresh = useCallback(async () => {
    setIsRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setIsRefreshing(false)
    }
  }, [onRefresh])

  return {
    isRefreshing,
    isPulling,
    pullDistance,
    triggerRefresh,
    // For manual attachment to element
    handlers: {
      onTouchStart: handleTouchStart,
      onTouchMove: handleTouchMove,
      onTouchEnd: handleTouchEnd,
    }
  }
}

export default PullToRefresh
