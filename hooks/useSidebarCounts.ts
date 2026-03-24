/**
 * useSidebarCounts Hook
 * 
 * Custom hook untuk mengambil dan mengelola badge count pada sidebar.
 * 
 * UX PRINCIPLES:
 * - Badge TIDAK akan hilang hanya karena user klik menu
 * - Badge hanya berubah jika ada perubahan data dari backend
 * - Polling otomatis untuk mendeteksi perubahan status
 * 
 * JENIS BADGE:
 * 1. Status Badge (Pending Jobs) - Hanya berubah jika status data berubah
 * 2. Alert Badge (Issues) - Hanya berubah jika issue resolved
 * 3. Info Badge (Stats) - Tidak berubah kecuali ada update dari backend
 */

'use client'

import useSWR from 'swr'

// Tipe data untuk response API
export interface SidebarCounts {
  deliveries: number  // Pending deliveries
  customers: number   // Total customers
  couriers: number   // Total couriers
  issues: number     // Open issues
}

// Default fallback values
const DEFAULT_COUNTS: SidebarCounts = {
  deliveries: 0,
  customers: 0,
  couriers: 0,
  issues: 0
}

// Fetcher function
const fetcher = (url: string) => fetch(url).then((res) => {
  if (!res.ok) throw new Error('Failed to fetch')
  return res.json()
})

interface UseSidebarCountsOptions {
  /** Interval polling dalam milidetik (default: 30000 = 30 detik) */
  refreshInterval?: number
  /** Apakah melakukan revalidate saat window focus */
  revalidateOnFocus?: boolean
  /** Interval deduplikasi request dalam milidetik */
  dedupingInterval?: number
}

/**
 * Hook untuk mengambil sidebar counts dengan prinsip UX yang benar
 * 
 * @example
 * ```tsx
 * const { counts, isLoading, error, refresh } = useSidebarCounts()
 * 
 * // Di component:
 * // - counts.deliveries = jumlah pending deliveries
 * // - counts.issues = jumlah open issues
 * // - Badge TIDAK akan hilang saat navigasi
 * ```
 */
export function useSidebarCounts(options: UseSidebarCountsOptions = {}) {
  const {
    refreshInterval = 30000,
    revalidateOnFocus = true,
    dedupingInterval = 5000
  } = options

  const { 
    data, 
    error, 
    isLoading, 
    mutate 
  } = useSWR<SidebarCounts>(
    '/api/admin/sidebar/counts',
    fetcher,
    {
      refreshInterval,
      revalidateOnFocus,
      dedupingInterval,
      // Fallback ke default jika error
      fallbackData: DEFAULT_COUNTS,
      // Retry configuration
      revalidateOnReconnect: true,
      // Tidak langsung revalidate setelah mount (opsional)
      revalidateOnMount: true,
      onError: (err) => {
        console.error('Sidebar counts error:', err)
      }
    }
  )

  /**
   * Manual refresh function
   * Dipanggil saat user ingin force refresh badge counts
   */
  const refresh = useCallback(() => {
    mutate()
  }, [mutate])

  /**
   * Optimistic update untuk badge tertentu
   * HANYA digunakan saat ada aksi user yang jelas
   * 
   * @example
   * ```tsx
   * // Saat user menyelesaikan delivery
   * handleComplete = async () => {
   *   await completeDelivery(id)
   *   // Refresh untuk update badge
   *   refresh()
   * }
   * ```
   */
  const updateOptimistic = useCallback((updates: Partial<SidebarCounts>) => {
    if (!data) return
    
    mutate(
      (current) => ({
        ...current!,
        ...updates
      }),
      false // Tidak revalidate langsung
    ).then(() => {
      // Setelah optimistic update, revalidate dari server
      mutate()
    })
  }, [data, mutate])

  return {
    /** Data counts dari API */
    counts: data ?? DEFAULT_COUNTS,
    /** Status loading */
    isLoading,
    /** Error state */
    isError: !!error,
    /** Error message */
    error,
    /** Function untuk manual refresh */
    refresh,
    /** Function untuk optimistic update */
    updateOptimistic,
    /** Mutate function dari SWR */
    mutate
  }
}

/**
 * Hook untuk mendapatkan badge count spesifik
 * dengan type-safety
 * 
 * @example
 * ```tsx
 * const pendingJobs = useBadgeCount('deliveries')
 * const openIssues = useBadgeCount('issues')
 * ```
 */
export function useBadgeCount(type: keyof SidebarCounts): number {
  const { counts } = useSidebarCounts()
  return counts[type]
}

export default useSidebarCounts
