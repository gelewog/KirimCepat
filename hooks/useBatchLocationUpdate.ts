'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import type { Location } from './types/courier-maps'

const LOCATION_QUEUE_KEY = 'kirim_cepat_location_queue'
const MAX_QUEUE_SIZE = 100 // Maximum location updates to queue
const BATCH_SIZE = 10 // Number of locations to send in each batch

interface QueuedLocation {
  id: string
  location: Location
  timestamp: string
  jobId: string
}

interface BatchLocationOptions {
  jobId: string
  enabled: boolean
  onBatchSync?: (locations: QueuedLocation[]) => Promise<void>
  onOnline?: () => void
  onOffline?: () => void
}

export function useBatchLocationUpdate({
  jobId,
  enabled,
  onBatchSync,
  onOnline,
  onOffline
}: BatchLocationOptions) {
  const [isOnline, setIsOnline] = useState(true)
  const [isSyncing, setIsSyncing] = useState(false)
  const [queueSize, setQueueSize] = useState(0)
  const queueRef = useRef<QueuedLocation[]>([])
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  // Load queue from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    // Check initial online status
    setIsOnline(navigator.onLine)

    // Load queued locations
    try {
      const stored = localStorage.getItem(LOCATION_QUEUE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored) as QueuedLocation[]
        queueRef.current = parsed
        setQueueSize(parsed.length)
      }
    } catch (e) {
      console.error('Error loading location queue:', e)
    }

    // Listen for online/offline events
    const handleOnline = () => {
      setIsOnline(true)
      onOnline?.()
      // Try to sync when coming back online
      syncQueue()
    }

    const handleOffline = () => {
      setIsOnline(false)
      onOffline?.()
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [onOnline, onOffline])

  // Save queue to localStorage
  const saveQueue = useCallback(() => {
    if (typeof window === 'undefined') return
    
    try {
      localStorage.setItem(LOCATION_QUEUE_KEY, JSON.stringify(queueRef.current))
      setQueueSize(queueRef.current.length)
    } catch (e) {
      console.error('Error saving location queue:', e)
    }
  }, [])

  // Add location to queue
  const addToQueue = useCallback((location: Location) => {
    if (!enabled) return

    const queuedLocation: QueuedLocation = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      location,
      timestamp: new Date().toISOString(),
      jobId
    }

    // Add to queue
    queueRef.current.push(queuedLocation)

    // Limit queue size
    if (queueRef.current.length > MAX_QUEUE_SIZE) {
      queueRef.current = queueRef.current.slice(-MAX_QUEUE_SIZE)
    }

    saveQueue()

    // If online, try to sync immediately
    if (isOnline) {
      // Debounce sync
      if (syncTimeoutRef.current) {
        clearTimeout(syncTimeoutRef.current)
      }
      syncTimeoutRef.current = setTimeout(() => {
        syncQueue()
      }, 2000) // Wait 2 seconds before syncing
    }
  }, [enabled, jobId, isOnline, saveQueue])

  // Sync queued locations to server
  const syncQueue = useCallback(async () => {
    if (!isOnline || queueRef.current.length === 0 || isSyncing) return

    setIsSyncing(true)

    try {
      // Get locations to sync
      const locationsToSync = queueRef.current.slice(0, BATCH_SIZE)
      
      if (onBatchSync) {
        // Use custom sync handler if provided
        await onBatchSync(locationsToSync)
      } else {
        // Default sync to API
        const response = await fetch('/api/courier/location/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobId,
            locations: locationsToSync
          })
        })

        if (!response.ok) {
          throw new Error('Failed to sync locations')
        }
      }

      // Remove synced locations from queue
      queueRef.current = queueRef.current.slice(BATCH_SIZE)
      saveQueue()

      // If more locations in queue, continue syncing
      if (queueRef.current.length > 0) {
        setTimeout(() => syncQueue(), 1000)
      }
    } catch (e) {
      console.error('Error syncing location queue:', e)
      // Don't remove from queue on error - will retry next time
    } finally {
      setIsSyncing(false)
    }
  }, [isOnline, isSyncing, jobId, onBatchSync, saveQueue])

  // Clear the queue
  const clearQueue = useCallback(() => {
    queueRef.current = []
    saveQueue()
  }, [saveQueue])

  // Force sync now
  const forceSyncNow = useCallback(() => {
    if (syncTimeoutRef.current) {
      clearTimeout(syncTimeoutRef.current)
    }
    syncQueue()
  }, [syncQueue])

  // Get current queue size
  const getQueueSize = useCallback(() => {
    return queueRef.current.length
  }, [])

  // Get queued locations (for debugging)
  const getQueuedLocations = useCallback((): QueuedLocation[] => {
    return [...queueRef.current]
  }, [])

  return {
    // State
    isOnline,
    isSyncing,
    queueSize,
    
    // Methods
    addToQueue,
    syncQueue,
    clearQueue,
    forceSyncNow,
    getQueueSize,
    getQueuedLocations
  }
}

export default useBatchLocationUpdate
