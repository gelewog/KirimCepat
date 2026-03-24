'use client'

import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Delivery } from '@/types'
import { PullToRefresh } from '@/components/pull-to-refresh/PullToRefresh'
import { useToast } from '@/components/toast/ToastProvider'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'
import {
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  User,
  Phone,
  Navigation,
  Search,
  Filter,
  RefreshCw,
  ArrowUp,
  ArrowDown,
  Calendar,
  DollarSign,
  Star,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Info,
  ChevronRight,
  ChevronLeft,
  Layers,
  Grid,
  List,
  Map,
  Compass,
  QrCode,
  Camera,
  Bell,
  Settings,
  HelpCircle,
  Award,
  Flame,
  Zap,
  Sparkles,
  Gift,
  Trophy
} from 'lucide-react'

// Enhanced status configuration with icons and colors
const getStatusConfig = (status: string) => {
  switch (status) {
    case 'TERKIRIM':
      return { 
        label: 'Selesai', 
        color: 'text-green-600 dark:text-green-400', 
        bg: 'bg-green-50 dark:bg-green-900/20',
        border: 'border-green-200 dark:border-green-800',
        lightBg: 'bg-green-100 dark:bg-green-800',
        icon: CheckCircle,
        gradient: 'from-green-500 to-emerald-400'
      }
    case 'DALAM_PERJALANAN':
      return { 
        label: 'Di Jalan', 
        color: 'text-yellow-600 dark:text-yellow-400', 
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-200 dark:border-yellow-800',
        lightBg: 'bg-yellow-100 dark:bg-yellow-800',
        icon: Truck,
        gradient: 'from-yellow-500 to-orange-400'
      }
    case 'DITERIMA':
      return { 
        label: 'Diterima', 
        color: 'text-purple-600 dark:text-purple-400', 
        bg: 'bg-purple-50 dark:bg-purple-900/20',
        border: 'border-purple-200 dark:border-purple-800',
        lightBg: 'bg-purple-100 dark:bg-purple-800',
        icon: Package,
        gradient: 'from-purple-500 to-pink-400'
      }
    case 'DITUGASKAN':
      return { 
        label: 'Ditugaskan', 
        color: 'text-blue-600 dark:text-blue-400', 
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        border: 'border-blue-200 dark:border-blue-800',
        lightBg: 'bg-blue-100 dark:bg-blue-800',
        icon: User,
        gradient: 'from-blue-500 to-cyan-400'
      }
    case 'MENUNGGU':
      return { 
        label: 'Menunggu', 
        color: 'text-gray-600 dark:text-gray-400', 
        bg: 'bg-gray-50 dark:bg-gray-900/20',
        border: 'border-gray-200 dark:border-gray-800',
        lightBg: 'bg-gray-100 dark:bg-gray-800',
        icon: Clock,
        gradient: 'from-gray-500 to-slate-400'
      }
    case 'GAGAL':
      return { 
        label: 'Gagal', 
        color: 'text-red-600 dark:text-red-400', 
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-200 dark:border-red-800',
        lightBg: 'bg-red-100 dark:bg-red-800',
        icon: XCircle,
        gradient: 'from-red-500 to-rose-400'
      }
    case 'DIAMBIL':
      return { 
        label: 'Di Ambil', 
        color: 'text-indigo-600 dark:text-indigo-400', 
        bg: 'bg-indigo-50 dark:bg-indigo-900/20',
        border: 'border-indigo-200 dark:border-indigo-800',
        lightBg: 'bg-indigo-100 dark:bg-indigo-800',
        icon: Package,
        gradient: 'from-indigo-500 to-purple-400'
      }
    case 'MENUJU_TUJUAN':
      return { 
        label: 'Menuju Tujuan', 
        color: 'text-orange-600 dark:text-orange-400', 
        bg: 'bg-orange-50 dark:bg-orange-900/20',
        border: 'border-orange-200 dark:border-orange-800',
        lightBg: 'bg-orange-100 dark:bg-orange-800',
        icon: Navigation,
        gradient: 'from-orange-500 to-red-400'
      }
    default:
      return { 
        label: status, 
        color: 'text-gray-600 dark:text-gray-400', 
        bg: 'bg-gray-50 dark:bg-gray-900/20',
        border: 'border-gray-200 dark:border-gray-800',
        lightBg: 'bg-gray-100 dark:bg-gray-800',
        icon: Package,
        gradient: 'from-gray-500 to-slate-400'
      }
  }
}

// Enhanced filter tabs with icons and counts
// Using standardized status values: MENUNGGU | DITUGASKAN | DIAMBIL | DALAM_PERJALANAN | MENUJU_TUJUAN | TERKIRIM | GAGAL
const filterTabs = [
  { value: '', label: 'Semua', icon: Layers, color: 'blue' },
  { value: 'available', label: 'Tersedia', icon: Package, color: 'purple' },
  { value: 'DITUGASKAN,DIAMBIL', label: 'Aktif', icon: Truck, color: 'yellow' },
  { value: 'DALAM_PERJALANAN,MENUJU_TUJUAN', label: 'Di Jalan', icon: Truck, color: 'orange' },
  { value: 'TERKIRIM', label: 'Selesai', icon: CheckCircle, color: 'green' },
  { value: 'GAGAL', label: 'Gagal', icon: XCircle, color: 'red' },
]

// Sort options
const sortOptions = [
  { value: 'newest', label: 'Terbaru', icon: ArrowUp },
  { value: 'oldest', label: 'Terlama', icon: ArrowDown },
  { value: 'priority', label: 'Prioritas', icon: Flame },
  { value: 'distance', label: 'Terdekat', icon: Navigation },
]

// Enhanced Job Card Component
function JobCard({ job, onTap, index, viewMode = 'grid' }: { job: Delivery; onTap: () => void; index: number; viewMode?: string }) {
  const statusConfig = getStatusConfig(job.status)
  const StatusIcon = statusConfig.icon
  
  // Calculate cost breakdown
  const hasCostInfo = job.totalCost && job.totalCost > 0
  const hasCOD = job.isCOD && job.codAmount && job.codAmount > 0
  const hasPromo = job.promoCode && job.promoDiscount && job.promoDiscount > 0
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onTap}
      className={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 cursor-pointer touch-manipulation relative overflow-hidden group ${
        viewMode === 'grid' ? '' : 'flex gap-4'
      }`}
    >
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-gray-100 to-transparent dark:from-gray-700 opacity-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
      
      {/* Priority Badge */}
      {job.priority && (
        <div className="absolute top-2 right-2 z-10">
          <div className="flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs rounded-full">
            <Flame className="w-3 h-3" />
            Prioritas
          </div>
        </div>
      )}
      
      <div className="relative z-10 flex-1">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="font-mono text-sm font-bold text-gray-900 dark:text-white">{job.trackingCode}</p>
              {job.urgent && <Zap className="w-4 h-4 text-orange-500" />}
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500 dark:text-gray-400">{job.itemType}</p>
              <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
              <p className="text-xs text-gray-500 dark:text-gray-400">{job.weight || 1} kg</p>
            </div>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${statusConfig.bg} border ${statusConfig.border}`}>
            <StatusIcon className={`w-3 h-3 ${statusConfig.color}`} />
            <span className={`text-xs font-medium ${statusConfig.color}`}>{statusConfig.label}</span>
          </div>
        </div>
        
        {/* Route Info */}
        <div className="space-y-2 mb-3">
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
              <MapPin className="w-3 h-3 text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">Pengirim</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{job.senderName}</p>
              {job.senderAddress && (
                <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{job.senderAddress}</p>
              )}
            </div>
          </div>
          <div className="flex items-start gap-2">
            <div className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center flex-shrink-0">
              <Navigation className="w-3 h-3 text-red-600 dark:text-red-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-500 dark:text-gray-400">Penerima</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{job.receiverName}</p>
              <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{job.destinationAddress}</p>
            </div>
          </div>
        </div>
        
        {/* Cost Info - Only show if available */}
        {hasCostInfo && (
          <div className="mb-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <DollarSign className="w-3 h-3 text-blue-600" />
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">Total Ongkos</span>
              </div>
              <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                Rp {(job.totalCost || 0).toLocaleString()}
              </span>
            </div>
            {/* Cost breakdown */}
            <div className="mt-1 space-y-0.5">
              {(job.shippingCost || 0) > 0 && (
                <p className="text-[10px] text-gray-500 dark:text-gray-400 flex justify-between">
                  <span>Pengiriman:</span>
                  <span>Rp {(job.shippingCost || 0).toLocaleString()}</span>
                </p>
              )}
              {(job.insuranceCost || 0) > 0 && (
                <p className="text-[10px] text-gray-500 dark:text-gray-400 flex justify-between">
                  <span>Asuransi:</span>
                  <span>Rp {(job.insuranceCost || 0).toLocaleString()}</span>
                </p>
              )}
              {(job.packagingCost || 0) > 0 && (
                <p className="text-[10px] text-gray-500 dark:text-gray-400 flex justify-between">
                  <span>Kemasan:</span>
                  <span>Rp {(job.packagingCost || 0).toLocaleString()}</span>
                </p>
              )}
              {hasCOD && (
                <p className="text-[10px] text-orange-600 dark:text-orange-400 flex justify-between">
                  <span>COD ({job.codAmount?.toLocaleString()}):</span>
                  <span>Butuh setor</span>
                </p>
              )}
              {hasPromo && (
                <p className="text-[10px] text-green-600 dark:text-green-400 flex justify-between">
                  <span>Promo {job.promoCode}:</span>
                  <span>-Rp {(job.promoDiscount || 0).toLocaleString()}</span>
                </p>
              )}
              {(job.distance || 0) > 0 && (
                <p className="text-[10px] text-gray-500 dark:text-gray-400 flex justify-between">
                  <span>Jarak:</span>
                  <span>{Math.round(job.distance)} km</span>
                </p>
              )}
            </div>
          </div>
        )}
        
        {/* Quick Actions */}
        <div className="flex items-center gap-2 mb-3">
          <button className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <Phone className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          <button className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <MessageCircle className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          <button className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
            <Navigation className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {new Date(job.createdAt).toLocaleDateString('id-ID', { 
                day: 'numeric', 
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
          <button className="text-blue-600 dark:text-blue-400 text-sm font-medium flex items-center gap-1">
            Detail <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// Skeleton Loader
function JobCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2">
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
      </div>
      <div className="space-y-2 mb-3">
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
        <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
      <div className="flex gap-2 mb-3">
        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
      </div>
      <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    </div>
  )
}

// Stats Card Component
function StatsCard({ icon: Icon, label, value, trend, color }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`bg-white dark:bg-slate-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 ${color} rounded-lg flex items-center justify-center`}>
          <Icon className="w-4 h-4 text-white" />
        </div>
        <span className="text-xs text-gray-500 dark:text-gray-400">{label}</span>
      </div>
      <p className="text-lg font-bold text-gray-900 dark:text-white">{value}</p>
      {trend && (
        <p className="text-xs text-green-600 mt-1 flex items-center gap-0.5">
          <TrendingUp className="w-3 h-3" />
          {trend} dari kemarin
        </p>
      )}
    </motion.div>
  )
}

// MessageCircle icon component
const MessageCircle = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
)

export default function JobsPage() {
  const router = useRouter()
  const { showError } = useToast()
  const [jobs, setJobs] = useState<Delivery[]>([])
  const [filterStatus, setFilterStatus] = useState<string>('')
  const { searchTerm, debouncedValue: searchQuery, setSearchTerm, clearSearch } = useDebouncedSearch('', 300)
  const [sortBy, setSortBy] = useState('newest')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showFilters, setShowFilters] = useState(false)
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    available: 0,
    earnings: 0
  })

  const fetchJobs = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true)
    setLoading(true)
    try {
      let allJobs: Delivery[] = []
      
      // Fetch assigned jobs (jobs already assigned to this courier)
      const assignedResponse = await fetch('/api/courier/jobs')
      if (assignedResponse.ok) {
        const assignedData = await assignedResponse.json()
        allJobs = [...allJobs, ...assignedData]
      }
      
      // Fetch available jobs (jobs not assigned to any courier yet - status MENUNGGU)
      // Only fetch if filter is 'available' or 'all' (empty filter)
      if (!filterStatus || filterStatus === 'available') {
        const availableResponse = await fetch('/api/courier/jobs/available?status=MENUNGGU')
        if (availableResponse.ok) {
          const availableData = await availableResponse.json()
          if (availableData.jobs) {
            allJobs = [...allJobs, ...availableData.jobs]
          }
        }
      }

      setJobs(allJobs)
      setStats({
        total: allJobs.length,
        active: allJobs.filter((j: Delivery) => ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN'].includes(j.status)).length,
        completed: allJobs.filter((j: Delivery) => j.status === 'TERKIRIM').length,
        available: allJobs.filter((j: Delivery) => j.status === 'MENUNGGU').length,
        earnings: allJobs.filter((j: Delivery) => j.status === 'TERKIRIM').reduce((sum, j) => sum + (j.totalCost || 0), 0)
      })
    } catch (error) {
      console.error('Error fetching jobs:', error)
      showError('Tidak dapat terhubung ke server')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [filterStatus, showError])

  // Use ref to track if fetch has been called to prevent infinite loop
  const isInitialFetchDone = useRef(false)

  useEffect(() => {
    // Prevent infinite loop by only fetching on initial mount or when filterStatus changes
    if (!isInitialFetchDone.current || filterStatus !== '') {
      isInitialFetchDone.current = true
      fetchJobs()
    }
  }, [fetchJobs, filterStatus])

  const filteredAndSortedJobs = useMemo(() => {
    let filtered = jobs.filter(job => {
      // Search filter
      const matchesSearch = 
        job.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.receiverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.destinationAddress.toLowerCase().includes(searchQuery.toLowerCase())
      
      if (!matchesSearch) return false
      
      // Status filter
      if (!filterStatus) return true
      
      // Handle 'available' filter - show jobs with MENUNGGU status and no courier assigned
      if (filterStatus === 'available') {
        return job.status === 'MENUNGGU'
      }
      
      // Handle multi-value filters (e.g., 'DITUGASKAN,DIAMBIL' or 'DALAM_PERJALANAN,MENUJU_TUJUAN')
      if (filterStatus.includes(',')) {
        const statuses = filterStatus.split(',')
        return statuses.includes(job.status)
      }
      
      // Single status filter
      return job.status === filterStatus
    })

    return filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        case 'priority':
          return (b.priority ? 1 : 0) - (a.priority ? 1 : 0)
        default:
          return 0
      }
    })
  }, [jobs, searchQuery, sortBy, filterStatus])

  return (
    <PullToRefresh
      onRefresh={() => fetchJobs(true)}
      className="space-y-4 pb-4"
    >
      {/* Header with Stats */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Job Saya</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
            </button>
            <button
              onClick={() => fetchJobs(true)}
              className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
          <StatsCard
            icon={Package}
            label="Total Job"
            value={stats.total}
            color="bg-blue-500"
          />
          <StatsCard
            icon={Package}
            label="Tersedia"
            value={stats.available}
            color="bg-purple-500"
          />
          <StatsCard
            icon={Truck}
            label="Aktif"
            value={stats.active}
            color="bg-yellow-500"
          />
          <StatsCard
            icon={CheckCircle}
            label="Selesai"
            value={stats.completed}
            color="bg-green-500"
          />
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari job (resi, nama, alamat)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-16 py-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg"
        >
          <Filter className="w-4 h-4 text-gray-600 dark:text-gray-300" />
        </button>
      </div>

      {/* Filter Section */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4"
          >
            {/* Status Filter */}
            <div className="mb-4">
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Status</h3>
              <div className="flex flex-wrap gap-2">
                {filterTabs.map((tab) => {
                  const Icon = tab.icon
                  return (
                    <button
                      key={tab.value}
                      onClick={() => setFilterStatus(tab.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                        filterStatus === tab.value
                          ? `bg-${tab.color}-500 text-white`
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {tab.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Sort Options */}
            <div>
              <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Urutkan</h3>
              <div className="flex gap-2">
                {sortOptions.map((option) => {
                  const Icon = option.icon
                  return (
                    <button
                      key={option.value}
                      onClick={() => setSortBy(option.value)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 ${
                        sortBy === option.value
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      <Icon className="w-3 h-3" />
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter Tabs - Horizontal Scroll */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {filterTabs.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.value}
              onClick={() => setFilterStatus(tab.value)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-1 ${
                filterStatus === tab.value
                  ? `bg-${tab.color}-500 text-white shadow-lg`
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {filterStatus === tab.value && (
                <span className="ml-1 text-xs bg-white/20 px-1.5 py-0.5 rounded-full">
                  {jobs.filter(j => tab.value === '' || j.status === tab.value).length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-2">
        <button className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <QrCode className="w-5 h-5 text-blue-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Scan</span>
        </button>
        <button className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <Map className="w-5 h-5 text-green-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Map</span>
        </button>
        <button className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <Award className="w-5 h-5 text-yellow-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Bonus</span>
        </button>
        <button className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <HelpCircle className="w-5 h-5 text-purple-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Bantuan</span>
        </button>
      </div>

      {/* Jobs Grid/List */}
      <div className={`grid ${viewMode === 'grid' ? 'grid-cols-1' : 'grid-cols-1'} gap-3`}>
        {loading ? (
          <>
            <JobCardSkeleton />
            <JobCardSkeleton />
            <JobCardSkeleton />
          </>
        ) : filteredAndSortedJobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-900 dark:text-white font-medium">Tidak ada job</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {searchQuery ? 'Tidak ada hasil yang cocok' : 'Belum ada job tersedia'}
            </p>
            {searchQuery && (
              <button
                onClick={clearSearch}
                className="mt-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl text-sm font-medium"
              >
                Reset Pencarian
              </button>
            )}
          </motion.div>
        ) : (
          filteredAndSortedJobs.map((job, index) => (
            <JobCard 
              key={job.id} 
              job={job} 
              index={index}
              viewMode={viewMode}
              onTap={() => router.push(`/courier/jobs/${job.id}`)}
            />
          ))
        )}
      </div>

      {!loading && filteredAndSortedJobs.length > 0 && (
        <button className="w-full py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-300 font-medium hover:border-blue-300 transition-colors">
          Muat Lebih Banyak
        </button>
      )}
    </PullToRefresh>
  )
}