'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { refreshSidebarCounts } from '@/hooks/useSidebarRefresh'
import { useToast } from '@/components/toast/ToastProvider'
import { Courier, FilterState, PaginationState, AuditLog } from '../types'

interface UseCouriersReturn {
  // Data
  couriers: Courier[]
  allCouriers: Courier[]
  loading: boolean
  isSorting: boolean
  isLoadingAuditLogs: boolean
  statistics: any
  sidebarData: any
  newCourierIds: Set<number>
  recentlyUpdatedIds: Set<number>
  
  // Pagination
  pagination: PaginationState
  setPage: (page: number) => void
  setItemsPerPage: (value: number) => void
  
  // Filters
  filters: FilterState
  setSearchInput: (value: string) => void
  handleSearchSubmit: () => void
  isSearching: boolean
  setFilterStatus: (value: any) => void
  setFilterVehicle: (value: any) => void
  handleSort: (field: any) => void
  handleClearSearch: () => void
  handleClearStatus: () => void
  handleClearVehicle: () => void
  handleClearAllFilters: () => void
  
  // Selection
  selectedCouriers: number[]
  setSelectedCouriers: (value: number[]) => void
  bulkActionMode: 'selected' | 'all'
  setBulkActionMode: (value: 'selected' | 'all') => void
  
  // Actions
  fetchCouriers: () => Promise<void>
  handleApprove: (courierId: number) => void
  handleReject: (courier: Courier) => void
  handleSuspend: (courierId: number) => void
  handleActivate: (courierId: number) => void
  handleReverify: (courierId: number) => void
  handleBulkApprove: () => void
  handleBulkReject: () => void
  confirmBulkReject: (reason: string) => Promise<void>
  fetchAuditLogs: (courierId: number) => Promise<AuditLog[]>
  
  // Modal states
  modals: {
    reject: boolean
    detail: boolean
    document: boolean
    confirm: boolean
    bulkReject: boolean
    auditLog: boolean
  }
  setModalState: (modal: keyof UseCouriersReturn['modals'], value: boolean) => void
  
  // Selected items
  selectedCourier: Courier | null
  setSelectedCourier: (courier: Courier | null) => void
  selectedDocument: { url: string, type: string } | null
  setSelectedDocument: (doc: { url: string, type: string } | null) => void
  auditLogs: AuditLog[]
  rejectReason: string
  setRejectReason: (value: string) => void
  bulkRejectReason: string
  setBulkRejectReason: (value: string) => void
  confirmModalConfig: any
  setConfirmModalConfig: (config: any) => void
  confirming: boolean
}

export function useCouriers(): UseCouriersReturn {
  const { data: session, status } = useSession()
  const router = useRouter()
  const toast = useToast()
  
  // Data state
  const [couriers, setCouriers] = useState<Courier[]>([])
  const [loading, setLoading] = useState(true)
  const [isSorting, setIsSorting] = useState(false)
  const [isLoadingAuditLogs, setIsLoadingAuditLogs] = useState(false)
  
  // Pagination state
  const [page, setPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [totalPages, setTotalPages] = useState(1)
  const [totalCount, setTotalCount] = useState(0)
  
  // Filter state
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [filterStatus, setFilterStatus] = useState<any>('all')
  const [filterVehicle, setFilterVehicle] = useState<any>('all')
  const [sortBy, setSortBy] = useState<any>('createdAt')
  const [sortDirection, setSortDirection] = useState<any>('desc')
  
  // Selection state
  const [selectedCouriers, setSelectedCouriers] = useState<number[]>([])
  const [bulkActionMode, setBulkActionMode] = useState<'selected' | 'all'>('selected')
  
  // Modal state
  const [modals, setModals] = useState({
    reject: false,
    detail: false,
    document: false,
    confirm: false,
    bulkReject: false,
    auditLog: false,
  })
  
  // Selected items
  const [selectedCourier, setSelectedCourier] = useState<Courier | null>(null)
  const [selectedDocument, setSelectedDocument] = useState<{ url: string, type: string } | null>(null)
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [rejectReason, setRejectReason] = useState('')
  const [bulkRejectReason, setBulkRejectReason] = useState('')
  const [confirmModalConfig, setConfirmModalConfig] = useState<any>(null)
  const [confirming, setConfirming] = useState(false)
  
  // Refs
  const abortControllerRef = useRef<AbortController | null>(null)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  // Fetch sidebar counts - simplified
  const newCourierIds = new Set<number>()
  
  // Statistics state
  const [statistics, setStatistics] = useState({
    total: 0,
    verified: 0,
    pending: 0,
    rejected: 0,
    suspended: 0,
    totalDeliveries: 0,
    averageRating: 0,
    totalEarnings: 0
  })
  
  // Track recently updated courier IDs for highlight
  const [recentlyUpdatedIds, setRecentlyUpdatedIds] = useState<Set<number>>(new Set())
  
  // Debounce effect for search - auto-triggers search after user stops typing
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const searchTerm = searchInput.trim()
      setSearch(searchTerm)
      setPage(1)
    }, 300) // 300ms debounce
    
    return () => clearTimeout(timeoutId)
  }, [searchInput])
  
  // Handle search submit - for manual search button (optional, now mainly for Enter key)
  const handleSearchSubmit = useCallback(() => {
    const searchTerm = searchInput.trim()
    setSearch(searchTerm)
    setPage(1)
  }, [searchInput])

  const handleClearSearch = useCallback(() => {
    setSearchInput('')
    setSearch('')
    setPage(1)
  }, [])
  
  const handleClearStatus = useCallback(() => {
    setFilterStatus('all')
    setPage(1)
  }, [])
  
  const handleClearVehicle = useCallback(() => {
    setFilterVehicle('all')
    setPage(1)
  }, [])
  
  const handleClearAllFilters = useCallback(() => {
    setSearchInput('')
    setSearch('')
    setFilterStatus('all')
    setFilterVehicle('all')
    setPage(1)
  }, [])
  
  // Fetch couriers function
  const fetchCouriers = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    
    abortControllerRef.current = new AbortController()
    
    try {
      setLoading(true)
      const params = new URLSearchParams()
      params.set('includeStats', 'true')
      params.set('includeDocuments', 'true')
      params.set('page', page.toString())
      params.set('limit', itemsPerPage.toString())
      
      if (sortBy) params.set('sortBy', sortBy)
      if (sortDirection) params.set('sortDirection', sortDirection)
      if (search) params.set('search', search)
      if (filterStatus === 'verified') params.set('verified', 'true')
      if (filterStatus === 'pending') {
        params.set('verified', 'false')
        params.set('status', 'ACTIVE')
      }
      if (filterStatus === 'rejected') params.set('status', 'REJECTED')
      if (filterStatus === 'suspended') params.set('status', 'SUSPENDED')
      if (filterVehicle !== 'all') params.set('vehicleType', filterVehicle)
      
      const res = await fetch(`/api/couriers?${params.toString()}`, {
        signal: abortControllerRef.current.signal,
        credentials: 'include', // Include session cookies for authentication
      })
      
      if (!res) return
      
      const data = await res.json()
      if (res.ok) {
        setCouriers(data.couriers)
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages)
          setTotalCount(data.pagination.total)
        }
      }
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        return
      }
      console.error('Error fetching couriers:', error)
      toast.showError('Gagal memuat data kurir. Silakan coba lagi.')
    } finally {
      setLoading(false)
      setIsSorting(false)
    }
  }, [page, session, sortBy, sortDirection, search, filterStatus, filterVehicle, itemsPerPage, toast])
  
  // Fetch statistics from API
  const fetchStatistics = useCallback(async () => {
    // Debug: log session info
    console.log('[Stats] Session:', session?.user?.role, 'status:', status)
    
    // Skip if no session or still loading
    if (!session || status === 'loading') {
      console.log('[Stats] Skipping - no session or still loading')
      return
    }
    
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (filterStatus !== 'all') params.set('filterStatus', filterStatus)
      if (filterVehicle !== 'all') params.set('filterVehicle', filterVehicle)
      
      console.log('[Stats] Fetching with credentials...')
      const res = await fetch(`/api/couriers/stats?${params.toString()}`, {
        credentials: 'include', // Include session cookies for authentication
      })
      
      console.log('[Stats] Response status:', res.status)
      
      if (!res.ok) {
        const errorText = await res.text()
        console.error('Statistics API error:', res.status, res.statusText, errorText)
        return
      }
      
      const data = await res.json()
      if (res.ok) {
        setStatistics(data)
      }
    } catch (error) {
      console.error('Error fetching statistics:', error)
      // Fallback to client-side calculation
    }
  }, [session, status, search, filterStatus, filterVehicle])
  
  // Statistics are now fetched from API via fetchStatistics()
  
  // Handle sort
  const handleSort = (field: any) => {
    setIsSorting(true)
    if (sortBy === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(field)
      setSortDirection('desc')
    }
  }
  
  // Fetch audit logs
  const fetchAuditLogs = useCallback(async (courierId: number): Promise<AuditLog[]> => {
    setIsLoadingAuditLogs(true)
    try {
      const res = await fetch(`/api/couriers/${courierId}/audit-logs`)
      if (res.ok) {
        const data = await res.json()
        setAuditLogs(data.auditLogs || [])
        return data.auditLogs || []
      }
    } catch (error) {
      console.error('Error fetching audit logs:', error)
    } finally {
      setIsLoadingAuditLogs(false)
    }
    return []
  }, [])
  
  // Helper to add highlight and auto-remove after 3 seconds
  const addHighlight = (courierId: number) => {
    setRecentlyUpdatedIds(prev => new Set(prev).add(courierId))
    setTimeout(() => {
      setRecentlyUpdatedIds(prev => {
        const newSet = new Set(prev)
        newSet.delete(courierId)
        return newSet
      })
    }, 3000)
  }
  
  // Action handlers - show confirmation first, then update
  const handleApprove = (courierId: number) => {
    const courier = couriers.find(c => c.id === courierId)
    if (!courier) return
    
    // Show confirmation modal first - NO optimistic update here
    setConfirmModalConfig({
      title: 'Verifikasi Kurir',
      message: 'Pastikan data kurir sudah benar sebelum memverifikasi.',
      type: 'approve' as const,
      courier,
      onConfirm: async () => {
        // Optimistic update - only after confirmation
        const previousCouriers = [...couriers]
        setCouriers(prev => prev.map(c => 
          c.id === courierId ? { ...c, isVerified: true, user: { ...c.user, status: 'ACTIVE' } } : c
        ))
        
        // Add highlight
        addHighlight(courierId)
        
        // Remove from selection if selected
        setSelectedCouriers(prev => prev.filter(id => id !== courierId))
        
        setConfirming(true)
        try {
          const res = await fetch('/api/couriers/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courierId, action: 'approve' }),
          })
          
          if (res.ok) {
            fetchCouriers()
            refreshSidebarCounts()
            toast.showSuccess('Kurir berhasil diverifikasi')
          } else {
            // Rollback on error
            setCouriers(previousCouriers)
            const data = await res.json()
            toast.showError(data.error || 'Terjadi kesalahan')
          }
        } catch (error) {
          // Rollback on error
          setCouriers(previousCouriers)
          console.error('Error approving courier:', error)
          toast.showError('Terjadi kesalahan saat memverifikasi kurir')
        } finally {
          setConfirming(false)
          setModals(prev => ({ ...prev, confirm: false }))
        }
      }
    })
    setModals(prev => ({ ...prev, confirm: true }))
  }
  
  const handleReject = (courier: Courier) => {
    setSelectedCourier(courier)
    setModals(prev => ({ ...prev, reject: true }))
  }
  
  const handleSuspend = (courierId: number) => {
    const courier = couriers.find(c => c.id === courierId)
    if (!courier) return
    
    // Show confirmation modal first - NO optimistic update here
    setConfirmModalConfig({
      title: 'Tangguhkan Kurir',
      message: `Apakah Anda yakin ingin menangguhkan ${courier.user.name}?`,
      type: 'suspend' as const,
      courier,
      onConfirm: async () => {
        // Optimistic update - only after confirmation
        const previousCouriers = [...couriers]
        setCouriers(prev => prev.map(c => 
          c.id === courierId ? { ...c, user: { ...c.user, status: 'SUSPENDED' } } : c
        ))
        
        // Add highlight
        addHighlight(courierId)
        
        // Remove from selection
        setSelectedCouriers(prev => prev.filter(id => id !== courierId))
        
        setConfirming(true)
        try {
          const res = await fetch('/api/couriers/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courierId, action: 'suspend' }),
          })
          
          if (res.ok) {
            fetchCouriers()
            refreshSidebarCounts()
            toast.showSuccess('Kurir berhasil ditangguhkan')
          } else {
            // Rollback
            setCouriers(previousCouriers)
            const data = await res.json()
            toast.showError(data.error || 'Terjadi kesalahan')
          }
        } catch (error) {
          // Rollback
          setCouriers(previousCouriers)
          console.error('Error suspending courier:', error)
          toast.showError('Terjadi kesalahan')
        } finally {
          setConfirming(false)
          setModals(prev => ({ ...prev, confirm: false }))
        }
      }
    })
    setModals(prev => ({ ...prev, confirm: true }))
  }
  
  const handleActivate = (courierId: number) => {
    const courier = couriers.find(c => c.id === courierId)
    if (!courier) return
    
    // Show confirmation modal first - NO optimistic update here
    setConfirmModalConfig({
      title: 'Aktifkan Kurir',
      message: `Apakah Anda yakin ingin mengaktifkan kembali ${courier.user.name}?`,
      type: 'activate' as const,
      courier,
      onConfirm: async () => {
        // Optimistic update - only after confirmation
        const previousCouriers = [...couriers]
        setCouriers(prev => prev.map(c => 
          c.id === courierId ? { ...c, isVerified: true, user: { ...c.user, status: 'ACTIVE' } } : c
        ))
        
        // Add highlight
        addHighlight(courierId)
        
        // Remove from selection
        setSelectedCouriers(prev => prev.filter(id => id !== courierId))
        
        setConfirming(true)
        try {
          const res = await fetch('/api/couriers/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courierId, action: 'activate' }),
          })
          
          if (res.ok) {
            fetchCouriers()
            refreshSidebarCounts()
            toast.showSuccess('Kurir berhasil diaktifkan kembali')
          } else {
            // Rollback
            setCouriers(previousCouriers)
            const data = await res.json()
            toast.showError(data.error || 'Terjadi kesalahan')
          }
        } catch (error) {
          // Rollback
          setCouriers(previousCouriers)
          console.error('Error activating courier:', error)
          toast.showError('Terjadi kesalahan')
        } finally {
          setConfirming(false)
          setModals(prev => ({ ...prev, confirm: false }))
        }
      }
    })
    setModals(prev => ({ ...prev, confirm: true }))
  }
  
  const handleReverify = (courierId: number) => {
    const courier = couriers.find(c => c.id === courierId)
    if (!courier) return
    
    setConfirmModalConfig({
      title: 'Verifikasi Ulang Kurir',
      message: `Apakah Anda ingin memverifikasi ulang ${courier.user.name}?`,
      type: 'approve' as const,
      courier,
      onConfirm: async () => {
        setConfirming(true)
        try {
          const res = await fetch('/api/couriers/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courierId, action: 'approve' }),
          })
          
          if (res.ok) {
            fetchCouriers()
            refreshSidebarCounts()
            toast.showSuccess('Kurir berhasil diverifikasi ulang')
          } else {
            const data = await res.json()
            toast.showError(data.error || 'Terjadi kesalahan')
          }
        } catch (error) {
          console.error('Error reverifying courier:', error)
          toast.showError('Terjadi kesalahan')
        } finally {
          setConfirming(false)
          setModals(prev => ({ ...prev, confirm: false }))
        }
      }
    })
    setModals(prev => ({ ...prev, confirm: true }))
  }
  
  const handleBulkApprove = () => {
    if (selectedCouriers.length === 0) {
      toast.showWarning('Pilih setidaknya satu kurir untuk diverifikasi')
      return
    }
    
    // Optimistic update
    const previousCouriers = [...couriers]
    setCouriers(prev => prev.map(c => 
      selectedCouriers.includes(c.id) 
        ? { ...c, isVerified: true, user: { ...c.user, status: 'ACTIVE' } } 
        : c
    ))
    
    const selectedCount = selectedCouriers.length
    setSelectedCouriers([])
    
    setConfirmModalConfig({
      title: 'Verifikasi Massal',
      message: `Apakah Anda yakin ingin memverifikasi ${selectedCount} kurir sekaligus?`,
      type: 'approve' as const,
      onConfirm: async () => {
        setConfirming(true)
        try {
          const res = await fetch('/api/couriers/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ courierIds: selectedCouriers, action: 'approve' }),
          })
          
          if (res.ok) {
            fetchCouriers()
            refreshSidebarCounts()
            toast.showSuccess(`${selectedCount} kurir berhasil diverifikasi`)
          } else {
            // Rollback
            setCouriers(previousCouriers)
            const data = await res.json()
            toast.showError(data.error || 'Terjadi kesalahan')
          }
        } catch (error) {
          // Rollback
          setCouriers(previousCouriers)
          console.error('Error bulk approving couriers:', error)
          toast.showError('Terjadi kesalahan saat verifikasi massal')
        } finally {
          setConfirming(false)
          setModals(prev => ({ ...prev, confirm: false }))
        }
      }
    })
    setModals(prev => ({ ...prev, confirm: true }))
  }
  
  const handleBulkReject = () => {
    if (selectedCouriers.length === 0) {
      toast.showWarning('Pilih setidaknya satu kurir untuk ditolak')
      return
    }
    setModals(prev => ({ ...prev, bulkReject: true }))
  }
  
  const confirmBulkReject = async (reason: string) => {
    if (!reason.trim()) {
      toast.showWarning('Alasan penolakan wajib diisi')
      return
    }
    
    setConfirming(true)
    try {
      const res = await fetch('/api/couriers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courierIds: selectedCouriers, action: 'reject', reason }),
      })
      
      const data = await res.json()
      
      if (res.ok) {
        setSelectedCouriers([])
        setBulkRejectReason('')
        setModals(prev => ({ ...prev, bulkReject: false }))
        fetchCouriers()
        refreshSidebarCounts()
        toast.showSuccess(`${selectedCouriers.length} kurir berhasil ditolak`)
      } else {
        toast.showError(data.error || 'Terjadi kesalahan')
      }
    } catch (error) {
      console.error('Error bulk rejecting:', error)
      toast.showError('Terjadi kesalahan')
    } finally {
      setConfirming(false)
    }
  }
  
  // Effects
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])
  
  useEffect(() => {
    if (session) {
      fetchCouriers()
    }
  }, [session])
  
  // Note: Search is now triggered manually via handleSearchSubmit (Enter key or button click)
  // Auto-search on typing was removed for better UX
  
  useEffect(() => {
    setPage(1)
  }, [filterStatus, filterVehicle])
  
  // Main effect - triggers fetch when any filter/sort/pagination changes
  useEffect(() => {
    if (session) {
      fetchCouriers()
    }
  }, [page, session, sortBy, sortDirection, search, filterStatus, filterVehicle])
  
  useEffect(() => {
    if (session) {
      fetchStatistics()
    }
  }, [session, filterStatus, filterVehicle, search, fetchStatistics])
  
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])
  
  const setModalState = (modal: keyof typeof modals, value: boolean) => {
    setModals(prev => ({ ...prev, [modal]: value }))
  }
  
  return {
    // Data
    couriers,
    allCouriers: [], // Deprecated - using statistics API instead
    loading,
    isSorting,
    isLoadingAuditLogs,
    statistics,
    sidebarData: null, // Deprecated
    newCourierIds,
    recentlyUpdatedIds,
    
    // Pagination
    pagination: { page, itemsPerPage, totalPages, totalCount },
    setPage,
    setItemsPerPage,
    
    // Filters
    filters: { search, searchInput, filterStatus, filterVehicle, sortBy, sortDirection },
    setSearchInput,
    handleSearchSubmit,
    isSearching,
    setFilterStatus,
    setFilterVehicle,
    handleSort,
    handleClearSearch,
    handleClearStatus,
    handleClearVehicle,
    handleClearAllFilters,
    
    // Selection
    selectedCouriers,
    setSelectedCouriers,
    bulkActionMode,
    setBulkActionMode,
    
    // Actions
    fetchCouriers,
    handleApprove,
    handleReject,
    handleSuspend,
    handleActivate,
    handleReverify,
    handleBulkApprove,
    handleBulkReject,
    confirmBulkReject,
    fetchAuditLogs,
    
    // Modal states
    modals,
    setModalState,
    
    // Selected items
    selectedCourier,
    setSelectedCourier,
    selectedDocument,
    setSelectedDocument,
    auditLogs,
    rejectReason,
    setRejectReason,
    bulkRejectReason,
    setBulkRejectReason,
    confirmModalConfig,
    setConfirmModalConfig,
    confirming,
  }
}
