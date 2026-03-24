'use client'

import { useCallback } from 'react'
import useSWR, { mutate } from 'swr'

// Fetcher function for SWR
const fetcher = (url: string) => fetch(url).then((res) => res.json())

/**
 * Hook to refresh sidebar badge counts
 * This can be used by admin pages to trigger a refresh after making changes
 * that affect badge counts (e.g., verifying a courier, resolving an issue, etc.)
 */
export function useSidebarRefresh() {
  const { mutate: localMutate } = useSWR('/api/admin/sidebar/counts', fetcher, {
    dedupingInterval: 0, // Don't dedupe - we want immediate refresh
    revalidate: false, // Don't automatically revalidate
  })

  /**
   * Refresh the sidebar badge counts
   * Call this after making changes that affect badge counts
   */
  const refreshSidebarCounts = useCallback(() => {
    // Trigger global SWR mutation to refresh all instances
    mutate('/api/admin/sidebar/counts')
  }, [])

  return { refreshSidebarCounts }
}

// Export a simple function that can be called to refresh counts
// This uses the global mutate function from SWR
export async function refreshSidebarCounts() {
  try {
    // Trigger SWR revalidation globally using the global cache key
    mutate('/api/admin/sidebar/counts')
  } catch (error) {
    console.error('Error refreshing sidebar counts:', error)
  }
}
