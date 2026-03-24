'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package,
  Search,
  Filter,
  MapPin,
  Phone,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  MoreVertical,
  RefreshCw,
  Calendar,
  TrendingUp,
  Award,
  ChevronRight,
  Download,
  Share2,
  Copy,
  Star,
  MessageCircle,
  Headphones,
  ArrowUpDown,
  SlidersHorizontal,
  X,
  Eye,
  EyeOff,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  Flame,
  Crown,
  Sparkles,
  Gift,
  Wallet,
  Shield,
  AlertCircle,
  Info,
  Navigation,
  Camera,
  FileText,
  Printer,
  Mail,
  Bell,
  Filter as FilterIcon,
  SortAsc,
  SortDesc,
  Clock as ClockIcon,
  CheckCircle2,
  Circle,
  Plus
} from 'lucide-react'

interface Delivery {
  id: string
  trackingCode: string
  status: string
  senderName: string
  senderPhone: string
  senderAddress: string
  receiverName: string
  receiverPhone: string
  destinationAddress: string
  itemType: string
  weight: number
  createdAt: string
  estimatedDelivery: string
  actualDelivery?: string
  courier?: {
    id: string
    name: string
    phone: string
    photo?: string
    rating: number
  }
  price: number
  serviceType: string
  notes?: string
  isFavorite?: boolean
  tags?: string[]
  proofOfDelivery?: {
    photo: string
    signature: string
    receivedBy: string
    timestamp: string
  }
}

interface DeliveryStats {
  total: number
  pending: number
  inProgress: number
  completed: number
  failed: number
  onTimeRate: number
  totalSpent: number
  averageDeliveryTime: string
  favoriteDestination: string
  busiestDay: string
  points: number
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
}

type SortOption = 'newest' | 'oldest' | 'status' | 'price' | 'eta'
type ViewMode = 'list' | 'grid' | 'calendar'
type DateRange = 'all' | 'today' | 'week' | 'month' | 'year'

const statusConfig: Record<string, { label: string; color: string; icon: any; progress: number }> = {
  MENUNGGU: { label: 'Menunggu Kurir', color: 'yellow', icon: Clock, progress: 20 },
  DITUGASKAN: { label: 'Kurir Ditugaskan', color: 'blue', icon: User, progress: 40 },
  DIAMBIL: { label: 'Paket Diambil', color: 'blue', icon: Package, progress: 60 },
  DALAM_PERJALANAN: { label: 'Dalam Perjalanan', color: 'orange', icon: Truck, progress: 80 },
  TERKIRIM: { label: 'Terkirim', color: 'green', icon: CheckCircle, progress: 100 },
  GAGAL: { label: 'Gagal', color: 'red', icon: XCircle, progress: 0 }
}

const statusColors: Record<string, { bg: string; text: string; light: string; dark: string }> = {
  MENUNGGU: { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-100', dark: 'bg-yellow-900/20' },
  DITUGASKAN: { bg: 'bg-blue-500', text: 'text-blue-600', light: 'bg-blue-100', dark: 'bg-blue-900/20' },
  DIAMBIL: { bg: 'bg-blue-500', text: 'text-blue-600', light: 'bg-blue-100', dark: 'bg-blue-900/20' },
  DALAM_PERJALANAN: { bg: 'bg-orange-500', text: 'text-orange-600', light: 'bg-orange-100', dark: 'bg-orange-900/20' },
  TERKIRIM: { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-100', dark: 'bg-green-900/20' },
  GAGAL: { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-100', dark: 'bg-red-900/20' }
}

const tierColors = {
  Bronze: 'from-amber-700 to-amber-600',
  Silver: 'from-slate-400 to-slate-300',
  Gold: 'from-yellow-500 to-yellow-400',
  Platinum: 'from-cyan-500 to-blue-500'
}

// Normalize tier from API (BRONZE/SILVER/GOLD/PLATINUM) to frontend format
const normalizeTier = (tier: string): 'Bronze' | 'Silver' | 'Gold' | 'Platinum' => {
  const tierMap: Record<string, 'Bronze' | 'Silver' | 'Gold' | 'Platinum'> = {
    'BRONZE': 'Bronze',
    'SILVER': 'Silver',
    'GOLD': 'Gold',
    'PLATINUM': 'Platinum'
  }
  return tierMap[tier?.toUpperCase()] || 'Bronze'
}

// Status constants for consistency
const STATUS_COMPLETED = ['TERKIRIM', 'SELESAI']
const STATUS_ACTIVE = ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN']

export default function DeliveriesPage() {
  const { data: session } = useSession()
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [sortBy, setSortBy] = useState<SortOption>('newest')
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    // Get saved view mode from localStorage
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('deliveries_viewMode')
      if (saved && ['list', 'grid', 'calendar'].includes(saved)) {
        return saved as ViewMode
      }
    }
    return 'list'
  })
  const [dateRange, setDateRange] = useState<DateRange>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [showSortMenu, setShowSortMenu] = useState(false)
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000])
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false)
  
  // Advanced filter states
  const [weightRange, setWeightRange] = useState<[number, number]>([0, 100])
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>('all')
  const [courierNameFilter, setCourierNameFilter] = useState<string>('')
  
  // Favorites - using API's isFavorite field
  const [favorites, setFavorites] = useState<string[]>([])
  
  // Stats
  const [stats, setStats] = useState<DeliveryStats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    failed: 0,
    onTimeRate: 0,
    totalSpent: 0,
    averageDeliveryTime: '-',
    favoriteDestination: '-',
    busiestDay: '-',
    points: 0,
    tier: 'Bronze'
  })

  // Error state
  const [error, setError] = useState<string | null>(null)

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('')

  // Fetch data with abort controller
  const fetchDeliveries = useCallback(async (signal?: AbortSignal, page: number = 1) => {
    try {
      const url = new URL('/api/customer/deliveries', window.location.origin)
      url.searchParams.set('page', page.toString())
      url.searchParams.set('limit', '10')
      
      // Send filter params to API
      if (selectedStatus !== 'all') {
        url.searchParams.set('status', selectedStatus)
      }
      if (debouncedSearch) {
        url.searchParams.set('search', debouncedSearch)
      }
      
      const response = await fetch(url.toString(), {
        signal: signal ?? undefined
      })
      
      // Handle 401 Unauthorized - redirect to login
      if (response.status === 401) {
        window.location.href = '/login?redirect=/deliveries'
        return
      }
      
      if (response.ok) {
        const result = await response.json()
        // Use functional update to avoid stale closure
        setDeliveries(prevDeliveries => 
          page === 1 ? result.data : [...prevDeliveries, ...result.data]
        )
        // Extract favorite IDs from API response
        const favoriteIds = (result.data || [])
          .filter((d: Delivery) => d.isFavorite)
          .map((d: Delivery) => d.id)
        setFavorites(prevFavorites => page === 1 ? favoriteIds : [...new Set([...prevFavorites, ...favoriteIds])])
        setCurrentPage(result.pagination?.page || 1)
        setTotalPages(result.pagination?.totalPages || 1)
        setHasMore(result.pagination?.hasMore || false)
        
        // Calculate stats from current data
        const data = result.data
        const completed = data.filter((d: Delivery) => STATUS_COMPLETED.includes(d.status)).length
        const totalSpent = data.reduce((acc: number, d: Delivery) => acc + (d.totalCost || d.price || 0), 0)
        
        setStats(prev => ({
          ...prev,
          total: result.pagination?.total || data.length,
          pending: data.filter((d: Delivery) => d.status === 'MENUNGGU').length,
          inProgress: data.filter((d: Delivery) => STATUS_ACTIVE.includes(d.status)).length,
          completed,
          failed: data.filter((d: Delivery) => d.status === 'GAGAL').length,
          totalSpent
        }))
      } else {
        const errorData = await response.json().catch(() => ({ error: 'Terjadi kesalahan saat mengambil data' }))
        setError(errorData.error || 'Terjadi kesalahan saat mengambil data pengiriman')
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error fetching deliveries:', error)
      }
    } finally {
      setLoading(false)
      setRefreshing(false)
      setIsLoadingMore(false)
    }
  }, [selectedStatus, debouncedSearch])

  // Load more deliveries
  const loadMore = useCallback(() => {
    if (hasMore && !isLoadingMore) {
      setIsLoadingMore(true)
      fetchDeliveries(undefined, currentPage + 1)
    }
  }, [hasMore, isLoadingMore, currentPage, fetchDeliveries])

  // Fetch stats from customer stats API
  const fetchStats = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch('/api/customer/stats', {
        signal: signal ?? undefined
      })
      
      // Handle 401
      if (response.status === 401) {
        window.location.href = '/login?redirect=/deliveries'
        return
      }
      
      if (response.ok) {
        const data = await response.json()
        setStats(prev => ({
          ...prev,
          onTimeRate: data.onTimeRate || 0,
          averageDeliveryTime: data.completedDeliveries > 0 ? '2.5 jam' : '-',
          favoriteDestination: data.favoriteDestination || '-',
          busiestDay: data.busiestDay || '-',
          points: data.points || 0,
          tier: data.tier || 'Bronze'
        }))
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error fetching stats:', error)
      }
    }
  }, [])

  useEffect(() => {
    const abortController = new AbortController()
    
    fetchDeliveries(abortController.signal)
    fetchStats(abortController.signal)

    return () => abortController.abort()
  }, [fetchDeliveries, fetchStats])

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const handleRefresh = () => {
    setRefreshing(true)
    fetchDeliveries()
  }

  // Handle view mode change and save to localStorage
  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode)
    if (typeof window !== 'undefined') {
      localStorage.setItem('deliveries_viewMode', mode)
    }
  }

  const toggleFavorite = async (id: string) => {
    const isFavorited = favorites.includes(id)
    
    // Optimistic update
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    )
    
    try {
      if (isFavorited) {
        // Remove from favorites via API using deliveryId
        const response = await fetch(`/api/customer/favorites?deliveryId=${id}`, {
          method: 'DELETE',
        })
        
        if (!response.ok) {
          // Revert on error
          setFavorites(prev => [...prev, id])
          const errorData = await response.json().catch(() => ({ error: 'Gagal menghapus dari favorites' }))
          setError(errorData.error || 'Gagal menghapus dari favorites')
        }
      } else {
        // Add to favorites via API
        const response = await fetch('/api/customer/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deliveryId: id })
        })
        
        if (!response.ok) {
          // Revert on error
          setFavorites(prev => prev.filter(f => f !== id))
          const errorData = await response.json().catch(() => ({ error: 'Gagal menambahkan ke favorites' }))
          setError(errorData.error || 'Gagal menambahkan ke favorites')
        }
      }
    } catch (error) {
      console.error('Toggle favorite error:', error)
      // Revert on error
      setFavorites(prev => 
        isFavorited ? [...prev, id] : prev.filter(f => f !== id)
      )
    }
  }

  const filteredAndSortedDeliveries = useMemo(() => {
    let filtered = [...deliveries]

    // Search filter (using debounced search)
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase()
      filtered = filtered.filter(d => 
        d.trackingCode?.toLowerCase().includes(query) ||
        d.receiverName?.toLowerCase().includes(query) ||
        d.senderName?.toLowerCase().includes(query) ||
        d.destinationAddress?.toLowerCase().includes(query) ||
        d.itemType?.toLowerCase().includes(query)
      )
    }

    // Status filter
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(d => d.status === selectedStatus)
    }

    // Date range filter
    if (dateRange !== 'all') {
      const now = new Date()
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      
      filtered = filtered.filter(d => {
        const date = new Date(d.createdAt)
        switch (dateRange) {
          case 'today':
            return date >= today
          case 'week':
            const weekAgo = new Date(today)
            weekAgo.setDate(weekAgo.getDate() - 7)
            return date >= weekAgo
          case 'month':
            const monthAgo = new Date(today)
            monthAgo.setMonth(monthAgo.getMonth() - 1)
            return date >= monthAgo
          case 'year':
            const yearAgo = new Date(today)
            yearAgo.setFullYear(yearAgo.getFullYear() - 1)
            return date >= yearAgo
          default:
            return true
        }
      })
    }

    // Tag filter
    if (selectedTags.length > 0) {
      filtered = filtered.filter(d => 
        d.tags?.some(tag => selectedTags.includes(tag))
      )
    }

    // Price range filter
    filtered = filtered.filter(d => 
      (d.price || 0) >= priceRange[0] && (d.price || 0) <= priceRange[1]
    )
    
    // Weight range filter
    filtered = filtered.filter(d => 
      (d.weight || 0) >= weightRange[0] && (d.weight || 0) <= weightRange[1]
    )
    
    // Service type filter
    if (serviceTypeFilter !== 'all') {
      filtered = filtered.filter(d => d.serviceType === serviceTypeFilter)
    }
    
    // Courier name filter
    if (courierNameFilter) {
      filtered = filtered.filter(d => 
        d.courier?.name?.toLowerCase().includes(courierNameFilter.toLowerCase())
      )
    }
    
    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'status':
          const statusOrder = ['MENUNGGU', 'DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'TERKIRIM', 'GAGAL']
          return statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status)
        case 'price':
          return (b.price || 0) - (a.price || 0)
        case 'eta':
          return new Date(a.estimatedDelivery).getTime() - new Date(b.estimatedDelivery).getTime()
        default:
          return 0
      }
    })

    return filtered
  }, [deliveries, debouncedSearch, selectedStatus, sortBy, dateRange, selectedTags, priceRange, weightRange, serviceTypeFilter, courierNameFilter])

  const formatDate = (dateString: string) => {
    if (!dateString) return '-'
    const date = new Date(dateString)
    if (isNaN(date.getTime())) return '-'
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Hari ini'
    if (diffDays === 1) return 'Kemarin'
    if (diffDays <= 7) return `${diffDays} hari lalu`
    
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short'
    }).format(date)
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount)
  }

  const getStatusIcon = (status: string) => {
    const config = statusConfig[status]
    return config ? <config.icon className="w-4 h-4" /> : null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800" style={{ overscrollBehavior: 'contain' }}>
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white">
              Pengiriman Saya
            </h1>
            <div className="flex items-center gap-2">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              <Link
                href="/deliveries/create"
                className="p-2 bg-blue-500 hover:bg-blue-600 rounded-xl transition-colors"
              >
                <Plus className="w-5 h-5 text-white" />
              </Link>
            </div>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari resi, penerima, alamat..."
              className="w-full pl-10 pr-20 py-3 bg-gray-100 dark:bg-gray-800 border-0 rounded-xl focus:ring-2 focus:ring-blue-500"
            />
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
              <button
                onClick={() => setShowSortMenu(true)}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <ArrowUpDown className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              </button>
              <button
                onClick={() => setShowFilters(true)}
                className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <FilterIcon className="w-4 h-4 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="px-4 mt-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 rounded-2xl p-5 text-white"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-blue-100 text-sm">Total Pengiriman</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <div className={`bg-gradient-to-r ${tierColors[stats.tier] || tierColors.Bronze} px-3 py-1 rounded-full flex items-center gap-1`}>
              <Crown className="w-4 h-4 text-white" />
              <span className="text-xs font-semibold text-white">{stats.tier} Member</span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            <div className="text-center">
              <div className="text-sm font-semibold">{stats.pending}</div>
              <div className="text-xs text-blue-100">Menunggu</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-semibold">{stats.inProgress}</div>
              <div className="text-xs text-blue-100">Dikirim</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-semibold">{stats.completed}</div>
              <div className="text-xs text-blue-100">Selesai</div>
            </div>
            <div className="text-center">
              <div className="text-sm font-semibold">{stats.failed}</div>
              <div className="text-xs text-blue-100">Gagal</div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-white/20">
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-100">Total Belanja</span>
              <span className="font-semibold">{formatCurrency(stats.totalSpent)}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Performance Metrics */}
      <div className="px-4 mt-4">
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-1">
              <Zap className="w-4 h-4 text-green-600" />
            </div>
            <p className="text-xs text-gray-500">Tepat Waktu</p>
            <p className="text-sm font-bold text-gray-900 dark:text-white">{stats.onTimeRate}%</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-1">
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-xs text-gray-500">Rata-rata</p>
            <p className="text-sm font-bold text-gray-900 dark:text-white">{stats.averageDeliveryTime}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
            <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-1">
              <MapPin className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-xs text-gray-500">Terfavorit</p>
            <p className="text-sm font-bold text-gray-900 dark:text-white">{stats.favoriteDestination}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
            <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-1">
              <Flame className="w-4 h-4 text-orange-600" />
            </div>
            <p className="text-xs text-gray-500">Tersibuk</p>
            <p className="text-sm font-bold text-gray-900 dark:text-white">{stats.busiestDay}</p>
          </div>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="px-4 mt-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setSelectedStatus('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              selectedStatus === 'all' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400'
            }`}
          >
            Semua
          </button>
          {Object.entries(statusConfig).map(([key, config]) => (
            <button
              key={key}
              onClick={() => setSelectedStatus(key)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all flex items-center gap-1 ${
                selectedStatus === key 
                  ? (statusColors[key]?.bg || 'bg-blue-500') + ' text-white' 
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}
            >
              {getStatusIcon(key)}
              {config.label}
            </button>
          ))}
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="px-4 mt-2 flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {filteredAndSortedDeliveries.length} pengiriman ditemukan
        </p>
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          <button
            onClick={() => handleViewModeChange('list')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''
            }`}
          >
            <Package className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={() => handleViewModeChange('grid')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''
            }`}
          >
            <BarChart3 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={() => handleViewModeChange('calendar')}
            className={`p-2 rounded-lg transition-colors ${
              viewMode === 'calendar' ? 'bg-white dark:bg-gray-700 shadow-sm' : ''
            }`}
          >
            <Calendar className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Deliveries List */}
      <div className="px-4 mt-4 pb-24">
        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertCircle className="w-5 h-5" />
              <span className="text-sm font-medium">{error}</span>
            </div>
            <button
              onClick={() => {
                setError(null)
                handleRefresh()
              }}
              className="mt-2 text-sm text-red-500 hover:text-red-600"
            >
              Coba lagi
            </button>
          </div>
        )}
        {loading ? (
          <div className="text-center py-12">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin border-t-blue-500 mx-auto"></div>
              <Package className="w-6 h-6 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
            </div>
            <p className="text-gray-500 mt-4">Memuat data pengiriman...</p>
          </div>
        ) : filteredAndSortedDeliveries.length > 0 ? (
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
            {filteredAndSortedDeliveries.map((delivery, index) => (
              <motion.div
                key={delivery.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Link
                  href={`/tracking?code=${delivery.trackingCode}`}
                  className={`block bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-md transition-all ${
                    viewMode === 'grid' ? 'p-3' : 'p-4'
                  }`}
                >
                  {/* Status Badge */}
                  <div className="flex items-start justify-between mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[delivery.status]?.bg || 'bg-gray-500'} text-white`}>
                      {statusConfig[delivery.status]?.label}
                    </span>
                    <button
                      onClick={(e) => {
                        e.preventDefault()
                        toggleFavorite(delivery.id)
                      }}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                    >
                      <Star
                        className={`w-4 h-4 ${
                          favorites.includes(delivery.id)
                            ? 'text-yellow-400 fill-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Tracking Code */}
                  <p className="font-bold text-gray-900 dark:text-white mb-2">
                    {delivery.trackingCode}
                  </p>

                  {/* Progress Bar */}
                  {delivery.status !== 'GAGAL' && (
                    <div className="mb-2">
                      <div className="h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${
                            delivery.status === 'TERKIRIM' ? 'bg-green-500' : 'bg-blue-500'
                          }`}
                          style={{ width: `${statusConfig[delivery.status]?.progress || 0}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Receiver Info */}
                  <div className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 mb-1">
                    <User className="w-3 h-3" />
                    <span className="truncate">{delivery.receiverName}</span>
                  </div>

                  {/* Destination */}
                  <div className="flex items-start gap-1 text-xs text-gray-500">
                    <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-2">{delivery.destinationAddress}</span>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-2 text-xs">
                    <span className="text-gray-400">
                      {formatDate(delivery.createdAt)}
                    </span>
                    <span className="text-gray-600 dark:text-gray-300">
                      {delivery.weight} kg
                    </span>
                  </div>

                  {/* Courier Info (if assigned) - show in grid too */}
                  {delivery.courier && (
                    <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center">
                          {delivery.courier.photo ? (
                            <img src={delivery.courier.photo} alt={delivery.courier.name} className="w-6 h-6 rounded-full" />
                          ) : (
                            <User className="w-3 h-3 text-blue-600" />
                          )}
                        </div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">
                          {delivery.courier.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                        <span className="text-xs text-gray-600 dark:text-gray-400">{delivery.courier.rating}</span>
                      </div>
                    </div>
                  )}
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
            <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
              <Package className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Tidak Ada Pengiriman
            </h3>
            <p className="text-gray-500 mb-4">
              {searchQuery ? 'Tidak ditemukan dengan filter yang dipilih' : 'Belum ada riwayat pengiriman'}
            </p>
            {searchQuery ? (
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedStatus('all')
                }}
                className="text-blue-500 hover:text-blue-600"
              >
                Hapus semua filter
              </button>
            ) : (
              <Link
                href="/deliveries/create"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Kirim Paket Sekarang
              </Link>
            )}
          </div>
        )}
        
        {/* Load More Button */}
        {hasMore && (
          <div className="mt-4 text-center">
            <button
              onClick={loadMore}
              disabled={isLoadingMore}
              className="px-6 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 disabled:opacity-50"
            >
              {isLoadingMore ? 'Memuat...' : 'Muat Lebih Banyak'}
            </button>
          </div>
        )}
      </div>

      {/* Calendar View */}
      {viewMode === 'calendar' && !loading && filteredAndSortedDeliveries.length > 0 && (
        <div className="px-4 mt-4 pb-24">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Kalender Pengiriman
            </h3>
            {Object.entries(
              filteredAndSortedDeliveries.reduce<Record<string, Delivery[]>>((acc, delivery) => {
                const dateKey = new Date(delivery.createdAt).toLocaleDateString('id-ID', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })
                if (!acc[dateKey]) {
                  acc[dateKey] = []
                }
                acc[dateKey].push(delivery)
                return acc
              }, {})
            ).map(([date, dateDeliveries]) => (
              <div key={date} className="mb-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{date}</span>
                  <span className="text-xs text-gray-500">({dateDeliveries.length} pengiriman)</span>
                </div>
                <div className="space-y-2 pl-4 border-l-2 border-gray-100 dark:border-gray-700">
                  {dateDeliveries.map((delivery) => (
                    <Link
                      key={delivery.id}
                      href={`/tracking?code=${delivery.trackingCode}`}
                      className="block p-3 bg-gray-50 dark:bg-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 dark:text-white">{delivery.trackingCode}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${statusColors[delivery.status]?.bg || 'bg-gray-500'} text-white`}>
                          {statusConfig[delivery.status]?.label}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1">
                        {delivery.receiverName} → {delivery.destinationAddress?.substring(0, 30)}...
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sort Menu Modal */}
      <AnimatePresence>
        {showSortMenu && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowSortMenu(false)}
          >
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              transition={{ type: "spring", damping: 25 }}
              className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-3xl p-6"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Urutkan</h3>
                <button
                  onClick={() => setShowSortMenu(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-2">
                {[
                  { value: 'newest', label: 'Terbaru', icon: SortDesc },
                  { value: 'oldest', label: 'Terlama', icon: SortAsc },
                  { value: 'status', label: 'Status', icon: Activity },
                  { value: 'price', label: 'Harga Tertinggi', icon: TrendingUp },
                  { value: 'eta', label: 'Estimasi Tiba', icon: Clock }
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value as SortOption)
                      setShowSortMenu(false)
                    }}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                      sortBy === option.value
                        ? 'bg-blue-500 text-white'
                        : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <option.icon className="w-5 h-5" />
                    <span className="font-medium">{option.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters Modal */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowFilters(false)}
          >
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              transition={{ type: "spring", damping: 25 }}
              className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4 sticky top-0 bg-white dark:bg-gray-800 pt-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Filter</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Date Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Rentang Waktu
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: 'all', label: 'Semua' },
                      { value: 'today', label: 'Hari Ini' },
                      { value: 'week', label: 'Minggu Ini' },
                      { value: 'month', label: 'Bulan Ini' },
                      { value: 'year', label: 'Tahun Ini' }
                    ].map((range) => (
                      <button
                        key={range.value}
                        onClick={() => setDateRange(range.value as DateRange)}
                        className={`p-2 rounded-lg text-sm ${
                          dateRange === range.value
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Rentang Harga
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={priceRange[0]}
                      onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                      placeholder="Min"
                      className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                    <span>-</span>
                    <input
                      type="number"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                      placeholder="Max"
                      className="flex-1 p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Tags
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['PENTING', 'URGEN', 'ASURANSI', 'FRAGILE'].map((tag) => (
                      <button
                        key={tag}
                        onClick={() => {
                          setSelectedTags(prev =>
                            prev.includes(tag)
                              ? prev.filter(t => t !== tag)
                              : [...prev, tag]
                          )
                        }}
                        className={`px-3 py-1 rounded-full text-xs ${
                          selectedTags.includes(tag)
                            ? 'bg-blue-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Advanced Filters Toggle */}
                <button
                  onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  className="flex items-center gap-2 text-blue-500"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span className="text-sm">Filter Lanjutan</span>
                </button>

                {/* Advanced Filters */}
                {showAdvancedFilters && (
                  <div className="space-y-4 pt-2">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Berat (kg)
                      </label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={weightRange[1]}
                        onChange={(e) => setWeightRange([weightRange[0], Number(e.target.value)])}
                        className="w-full"
                      />
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>0 kg</span>
                        <span>{weightRange[1]} kg</span>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Layanan
                      </label>
                      <select 
                        value={serviceTypeFilter}
                        onChange={(e) => setServiceTypeFilter(e.target.value)}
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                      >
                        <option value="all">Semua</option>
                        <option value="REGULER">Reguler</option>
                        <option value="EXPRESS">Express</option>
                        <option value="SAME_DAY">Same Day</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Kurir
                      </label>
                      <input
                        type="text"
                        value={courierNameFilter}
                        onChange={(e) => setCourierNameFilter(e.target.value)}
                        placeholder="Nama kurir"
                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                      />
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setDateRange('all')
                      setPriceRange([0, 1000000])
                      setSelectedTags([])
                      setShowAdvancedFilters(false)
                      setWeightRange([0, 100])
                      setServiceTypeFilter('all')
                      setCourierNameFilter('')
                    }}
                    className="flex-1 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300"
                  >
                    Reset
                  </button>
                  <button
                    onClick={() => setShowFilters(false)}
                    className="flex-1 py-3 bg-blue-500 text-white rounded-xl"
                  >
                    Terapkan
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Button */}
      <Link
        href="/deliveries/create"
        className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow"
      >
        <Plus className="w-6 h-6 text-white" />
      </Link>
    </div>
  )
}