'use client'

import { useEffect, useState, useCallback, useRef, useMemo, memo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { Delivery } from '@/types'
import { useToast } from '@/components/toast/ToastProvider'
import { useBattery, useNetworkStatus } from '@/hooks/useBattery'
import { 
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  Calendar,
  User,
  Phone,
  Navigation,
  TrendingUp,
  Award,
  Star,
  DollarSign,
  Battery,
  Wifi,
  WifiOff,
  RefreshCw,
  Bell,
  Filter,
  Search,
  QrCode,
  Camera,
  Home,
  Briefcase,
  AlertCircle,
  ArrowRight,
  ChevronRight,
  Layers,
  Target,
  Zap,
  Sparkles,
  Gift,
  Medal,
  Trophy,
  Crown,
  Flame,
  BarChart3,
  PieChart,
  Activity,
  Map,
  Compass,
  Users,
  Settings,
  HelpCircle,
  LogOut,
  AlertTriangle,
  MessageCircle
} from 'lucide-react'

// Status configuration matching actual database values
// Database uses: 'MENUNGGU' | 'DITUGASKAN' | 'DIAMBIL' | 'DALAM_PERJALANAN' | 'TERKIRIM' | 'GAGAL'
const getStatusConfig = (status: string) => {
  switch (status) {
    case 'TERKIRIM':
      return { 
        label: 'Selesai', 
        color: 'text-green-600', 
        bg: 'bg-green-50 dark:bg-green-900/20',
        border: 'border-green-200 dark:border-green-800',
        icon: CheckCircle,
        progress: 100
      }
    case 'DALAM_PERJALANAN':
      return { 
        label: 'Di Jalan', 
        color: 'text-yellow-600', 
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-200 dark:border-yellow-800',
        icon: Truck,
        progress: 75
      }
    case 'DIAMBIL':
      return { 
        label: 'Di Ambil', 
        color: 'text-purple-600', 
        bg: 'bg-purple-50 dark:bg-purple-900/20',
        border: 'border-purple-200 dark:border-purple-800',
        icon: Package,
        progress: 50
      }
    case 'DITUGASKAN':
      return { 
        label: 'Ditugaskan', 
        color: 'text-blue-600', 
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        border: 'border-blue-200 dark:border-blue-800',
        icon: User,
        progress: 25
      }
    case 'MENUNGGU':
      return { 
        label: 'Menunggu Kurir', 
        color: 'text-gray-600', 
        bg: 'bg-gray-50 dark:bg-gray-900/20',
        border: 'border-gray-200 dark:border-gray-800',
        icon: Clock,
        progress: 10
      }
    case 'GAGAL':
      return { 
        label: 'Gagal', 
        color: 'text-red-600', 
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-200 dark:border-red-800',
        icon: XCircle,
        progress: 0
      }
    default:
      return { 
        label: status || 'Unknown', 
        color: 'text-gray-600', 
        bg: 'bg-gray-50 dark:bg-gray-900/20',
        border: 'border-gray-200 dark:border-gray-800',
        icon: Clock,
        progress: 0
      }
  }
}

// Achievement types
interface Achievement {
  id: string
  title: string
  description: string
  icon: any
  progress: number
  target: number
  reward: number
  completed: boolean
}

// Enhanced Job Card Component with memo for performance
const JobCard = memo(function JobCard({ job, onTap, priority = false }: { job: Delivery; onTap: () => void; priority?: boolean }) {
  const statusConfig = getStatusConfig(job.status)
  const StatusIcon = statusConfig.icon
  
  // Null safety for optional fields
  const senderName = job.senderName || '-'
  const senderAddress = job.senderAddress || 'Alamat tidak tersedia'
  const receiverName = job.receiverName || '-'
  const destinationAddress = job.destinationAddress || 'Alamat tidak tersedia'
  const itemType = job.itemType || 'Paket'
  const trackingCode = job.trackingCode || '-'
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onTap}
      className={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border ${
        priority ? 'border-blue-300 dark:border-blue-700' : 'border-gray-100 dark:border-gray-700'
      } p-4 cursor-pointer touch-manipulation relative overflow-hidden`}
    >
      {/* Priority Badge */}
      {priority && (
        <div className="absolute top-0 right-0 w-16 h-16">
          <div className="absolute transform rotate-45 bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs font-bold py-1 right-[-35px] top-[12px] w-[100px] text-center">
            Prioritas
          </div>
        </div>
      )}

      {/* Header with Tracking Code & Status */}
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <p className="font-mono text-sm font-bold text-gray-900 dark:text-white">{trackingCode}</p>
            {job.priority && <Flame className="w-4 h-4 text-orange-500" />}
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">{itemType}</p>
        </div>
        <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${statusConfig.bg} border ${statusConfig.border}`}>
          <StatusIcon className={`w-3 h-3 ${statusConfig.color}`} />
          <span className={`text-xs font-medium ${statusConfig.color}`}>{statusConfig.label}</span>
        </div>
      </div>
      
      {/* Route Info with Progress */}
      <div className="space-y-3 mb-3">
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <MapPin className="w-3 h-3 text-green-600 dark:text-green-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 dark:text-gray-400">Ambil di</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{senderName}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{senderAddress}</p>
          </div>
        </div>
        
        <div className="flex items-start gap-2">
          <div className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Navigation className="w-3 h-3 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-gray-500 dark:text-gray-400">Kirim ke</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{receiverName}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{destinationAddress}</p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-2">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-gray-500 dark:text-gray-400">Progress</span>
            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{statusConfig.progress}%</span>
          </div>
          <div className="h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${statusConfig.progress}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full ${
                job.status === 'TERKIRIM' ? 'bg-green-500' :
                job.status === 'GAGAL' ? 'bg-red-500' :
                'bg-blue-500'
              }`}
            />
          </div>
        </div>
      </div>
      
      {/* Footer with Time & Action */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Clock className="w-3 h-3 text-gray-400" />
          <span className="text-xs text-gray-400 dark:text-gray-500">
            {new Date(job.createdAt).toLocaleDateString('id-ID', { 
              day: 'numeric', 
              month: 'short',
              hour: '2-digit',
              minute: '2-digit'
            })}
          </span>
        </div>
        <button className="flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
          Detail <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </motion.div>
  )
})

// Enhanced Skeleton Loader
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
      <div className="space-y-3 mb-3">
        <div className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
        <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded"></div>
        <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
      <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    </div>
  )
}

// Quick Stats Card Component with proper typing
interface StatsCardProps {
  icon: React.ComponentType<{ className?: string }>
  label: string
  value: string | number
  change?: string
  color: string
  bgColor: string
}

function StatsCard({ icon: Icon, label, value, change, color, bgColor }: StatsCardProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`flex-shrink-0 bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-700 min-w-[100px]`}
    >
      <div className={`w-8 h-8 ${bgColor} rounded-lg flex items-center justify-center mb-2`}>
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <p className="text-lg font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      {change && (
        <p className="text-xs text-green-600 mt-1 flex items-center gap-0.5">
          <TrendingUp className="w-3 h-3" />
          {change}
        </p>
      )}
    </motion.div>
  )
}

// Achievement Card Component
function AchievementCard({ achievement }: { achievement: Achievement }) {
  const Icon = achievement.icon
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`flex-shrink-0 w-48 bg-gradient-to-br ${
        achievement.completed 
          ? 'from-yellow-500 to-orange-500' 
          : 'from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800'
      } rounded-xl p-4 shadow-sm`}
    >
      <div className="flex items-center gap-2 mb-2">
        <Icon className={`w-5 h-5 ${achievement.completed ? 'text-white' : 'text-gray-500'}`} />
        <h4 className={`font-semibold text-sm ${achievement.completed ? 'text-white' : 'text-gray-700 dark:text-gray-300'}`}>
          {achievement.title}
        </h4>
      </div>
      <p className={`text-xs mb-3 ${achievement.completed ? 'text-white/80' : 'text-gray-500 dark:text-gray-400'}`}>
        {achievement.description}
      </p>
      {!achievement.completed && (
        <>
          <div className="h-1.5 bg-white/30 rounded-full overflow-hidden mb-1">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(achievement.progress / achievement.target) * 100}%` }}
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
            />
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-600 dark:text-gray-400">
              {achievement.progress}/{achievement.target}
            </span>
            <span className="text-yellow-600 font-medium">+{achievement.reward}</span>
          </div>
        </>
      )}
    </motion.div>
  )
}

// Main Component
export default function CourierDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { showError } = useToast()
  const [stats, setStats] = useState({
    totalJobs: 0,
    activeJobs: 0,
    completedJobs: 0,
    failedJobs: 0,
    earnings: {
      today: 0,
      week: 0,
      month: 0
    },
    rating: 0,
    deliveriesToday: 0
  })
  
  const [availableJobs, setAvailableJobs] = useState<Delivery[]>([])
  const [activeJobs, setActiveJobs] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [pullToRefresh, setPullToRefresh] = useState(false)
  const [startY, setStartY] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false) // For debounce
  const [currentTime, setCurrentTime] = useState(new Date())
  const isOnline = useNetworkStatus() // Use the hook for real online status
  const battery = useBattery()
  const batteryLevel = battery.supported ? battery.level : null // Null if API not supported
  const batteryDisplay = batteryLevel !== null ? `${batteryLevel}%` : 'N/A'
  const [streak, setStreak] = useState(0)
  const [achievements, setAchievements] = useState<Achievement[]>([])

  // Filter labels for consistency
  const filterLabels: Record<string, string> = {
    all: 'Semua',
    active: 'Aktif',
    available: 'Tersedia',
    completed: 'Selesai'
  }

  // Pull to refresh handler with debounce
  const touchStart = useCallback((e: React.TouchEvent) => {
    setStartY(e.touches[0].clientY)
  }, [])

  const touchMove = useCallback((e: React.TouchEvent) => {
    const currentY = e.touches[0].clientY
    if (currentY > startY + 100 && window.scrollY === 0 && !isRefreshing) {
      setPullToRefresh(true)
      setIsRefreshing(true)
      handleRefresh()
      // Reset after 2 seconds to prevent spam
      setTimeout(() => setIsRefreshing(false), 2000)
    }
  }, [startY, isRefreshing])

  const fetchJobs = useCallback(async (isRefresh = false, isSilent = false) => {
    if (isRefresh && !isSilent) setRefreshing(true)
    try {
      // Fetch assigned jobs (jobs already assigned to this courier)
      const assignedResponse = await fetch('/api/courier/jobs', { cache: 'no-store' })
      
      if (!assignedResponse.ok) {
        const errorData = await assignedResponse.json().catch(() => ({}))
        showError(errorData.error || 'Gagal memuat data pekerjaan')
        return
      }
      
      const assignedData: Delivery[] = await assignedResponse.json()

      // Fetch available jobs (jobs not assigned to any courier yet)
      const availableResponse = await fetch('/api/courier/jobs/available?status=MENUNGGU', { cache: 'no-store' })
      let availableData: Delivery[] = []
      
      if (availableResponse.ok) {
        const availableResult = await availableResponse.json()
        availableData = availableResult.jobs || []
      }

      // Use actual database status values:
      // - 'MENUNGGU' = Waiting for courier (not assigned yet)
      // - 'DITUGASKAN' = Assigned to courier
      // - 'DIAMBIL' = Package picked up
      // - 'DALAM_PERJALANAN' = In transit
      // - 'TERKIRIM' = Delivered
      // - 'GAGAL' = Failed
      
      // Available jobs from the available API (not assigned yet)
      // Sort by newest first (createdAt descending)
      const available = availableData.sort((a, b) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      
      // Active jobs are those already assigned to this courier with status DITUGASKAN, DIAMBIL, or DALAM_PERJALANAN
      const active = assignedData.filter((j) => 
        ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN'].includes(j.status)
      )
        
      setAvailableJobs(available)
      setActiveJobs(active)
    } catch (error) {
      console.error('Error fetching jobs:', error)
      showError('Tidak dapat terhubung ke server')
    } finally {
      setLoading(false)
      if (!isSilent) {
        setRefreshing(false)
        setPullToRefresh(false)
      }
    }
  }, [showError])

  // Fetch dashboard stats from API (defined before useEffect to avoid hoisting issues)
  const fetchDashboardStats = useCallback(async () => {
    try {
      const response = await fetch('/api/courier/dashboard', { cache: 'no-store' })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        showError(errorData.error || 'Gagal memuat statistik dashboard')
        return
      }
      
      const data = await response.json()

      setStats(prev => ({
        ...prev,
        totalJobs: data.stats.totalJobs,
        activeJobs: data.stats.activeJobs,
        completedJobs: data.stats.completedJobs,
        failedJobs: data.stats.failedJobs,
        earnings: data.stats.earnings,
        rating: data.stats.rating,
        deliveriesToday: data.stats.deliveriesToday
      }))
        
      // Update streak from API
      if (data.stats.streak !== undefined) {
        setStreak(data.stats.streak)
      }
        
      if (data.achievements && data.achievements.length > 0) {
        setAchievements(data.achievements.map((a: any) => ({
          id: a.id,
          title: a.title,
          description: a.description || '',
          icon: Trophy,
          progress: a.progress,
          target: a.target,
          reward: a.reward || 0,
          completed: a.isCompleted
        })))
      }
    } catch (error) {
      console.error('Error fetching dashboard stats:', error)
      showError('Tidak dapat terhubung ke server')
    }
  }, [showError])

  // Track if initial fetch is done
  const initialFetchDone = useRef(false)

  // FIXED: Added dependencies to useEffect
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    } else if (status === 'authenticated' && !initialFetchDone.current) {
      // Only fetch on initial load, not on re-renders
      initialFetchDone.current = true
      fetchDashboardStats()
      fetchJobs()
    }

    // Update time every minute
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)

    // Auto-refresh available jobs every 30 seconds for real-time updates (silent refresh)
    const jobsRefreshInterval = setInterval(() => {
      if (status === 'authenticated') {
        fetchJobs(true, true) // isRefresh=true, isSilent=true
      }
    }, 30000)

    return () => {
      clearInterval(timer)
      clearInterval(jobsRefreshInterval)
    }
  }, [status, router, fetchDashboardStats, fetchJobs])

  // FIXED: Handle refresh with proper coordination
  const handleRefresh = useCallback(async () => {
    setRefreshing(true)
    try {
      await Promise.all([fetchJobs(true), fetchDashboardStats()])
    } catch (error) {
      console.error('Refresh failed:', error)
    } finally {
      setRefreshing(false)
      setPullToRefresh(false)
    }
  }, [fetchJobs, fetchDashboardStats])

  // FIXED: Filter function with selectedFilter consideration and memoized
  const getFilteredJobs = useCallback((jobs: Delivery[]) => {
    let filtered = jobs
    
    // Apply search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(job => 
        (job.trackingCode || '').toLowerCase().includes(query) ||
        (job.receiverName || '').toLowerCase().includes(query) ||
        (job.destinationAddress || '').toLowerCase().includes(query)
      )
    }
    
    // Apply status filter - using actual database status values
    if (selectedFilter !== 'all') {
      filtered = filtered.filter(job => {
        switch (selectedFilter) {
          case 'active':
            return ['DIAMBIL', 'DALAM_PERJALANAN'].includes(job.status)
          case 'available':
            return ['MENUNGGU'].includes(job.status)
          case 'completed':
            return job.status === 'TERKIRIM'
          default:
            return true
        }
      })
    }
    
    return filtered
  }, [searchQuery, selectedFilter])

  // Memoized filtered jobs for performance
  const filteredActiveJobs = useMemo(() => getFilteredJobs(activeJobs), [activeJobs, getFilteredJobs])
  const filteredAvailableJobs = useMemo(() => getFilteredJobs(availableJobs), [availableJobs, getFilteredJobs])

  const getGreeting = () => {
    const hour = currentTime.getHours()
    if (hour < 12) return 'Selamat Pagi'
    if (hour < 18) return 'Selamat Sore'
    return 'Selamat Malam'
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {/* Header Skeleton */}
        <div className="bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl p-4 animate-pulse">
          <div className="h-6 w-32 bg-white/30 rounded mb-2"></div>
          <div className="h-4 w-24 bg-white/30 rounded"></div>
        </div>
        
        {/* Stats Skeleton */}
        <div className="flex gap-3 overflow-x-auto pb-2">
          {[1,2,3,4].map(i => (
            <div key={i} className="flex-shrink-0 bg-white dark:bg-slate-800 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-700 min-w-[100px]">
              <div className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-lg mb-2"></div>
              <div className="h-6 w-12 bg-gray-200 dark:bg-gray-700 rounded mb-1"></div>
              <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          ))}
        </div>
        
        {/* Jobs Skeleton */}
        <div className="space-y-3">
          <JobCardSkeleton />
          <JobCardSkeleton />
          <JobCardSkeleton />
        </div>
      </div>
    )
  }

  return (
    <div 
      className="space-y-4 pb-4"
      onTouchStart={touchStart}
      onTouchMove={touchMove}
    >
      {/* Pull to Refresh Indicator */}
      <AnimatePresence>
        {pullToRefresh && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-0 left-0 right-0 z-50 flex items-center justify-center p-2 bg-blue-500 text-white text-sm"
          >
            <RefreshCw className="w-4 h-4 animate-spin mr-2" />
            Memuat ulang...
          </motion.div>
        )}
      </AnimatePresence>

      {/* Welcome Header with Enhanced Info */}
      <div>
        <div className="bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl p-5 text-white mb-4 relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-8 -mt-8"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-8 -mb-8"></div>
          
          <div className="flex items-start justify-between relative z-10">
            <div>
              <h1 className="text-lg font-bold mb-1">{getGreeting()}, {session?.user?.name?.split(' ')[0] || 'Kurir'}! 👋</h1>
              <p className="text-white/80 text-sm mb-3">Ada {stats.activeJobs} job aktif menunggumu</p>
              
              {/* Quick Info */}
              <div className="flex items-center gap-3 text-xs">
                <div className="flex items-center gap-1 bg-white/20 rounded-full px-2 py-1">
                  <Clock className="w-3 h-3" />
                  {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </div>
                <div className="flex items-center gap-1 bg-white/20 rounded-full px-2 py-1">
                  {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
                  {isOnline ? 'Online' : 'Offline'}
                </div>
                <div className="flex items-center gap-1 bg-white/20 rounded-full px-2 py-1">
                  <Battery className="w-3 h-3" />
                  {batteryDisplay}
                  {battery.charging && ' ⚡'}
                </div>
              </div>
            </div>
            
            {/* Streak Badge */}
            <div className="bg-gradient-to-br from-orange-400 to-red-500 rounded-xl p-2 text-center min-w-[60px]">
              <Flame className="w-5 h-5 mx-auto mb-1" />
              <span className="text-xs font-bold">{streak} hari</span>
              <span className="text-[8px] block opacity-80">streak</span>
            </div>
          </div>
        </div>
        
        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari job (resi, nama, alamat)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-16 py-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg"
          >
            <Filter className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
        </div>

        {/* Filter Options */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
            >
              <div className="flex flex-wrap gap-2">
                {Object.entries(filterLabels).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => setSelectedFilter(key)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      selectedFilter === key
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Quick Stats - Enhanced */}
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-3 px-3 scrollbar-hide">
          <StatsCard 
            icon={Package}
            label="Total"
            value={stats.totalJobs}
            color="text-blue-600"
            bgColor="bg-blue-100 dark:bg-blue-900/20"
          />
          <StatsCard 
            icon={Truck}
            label="Aktif"
            value={stats.activeJobs}
            color="text-yellow-600"
            bgColor="bg-yellow-100 dark:bg-yellow-900/20"
          />
          <StatsCard 
            icon={CheckCircle}
            label="Selesai"
            value={stats.completedJobs}
            color="text-green-600"
            bgColor="bg-green-100 dark:bg-green-900/20"
            change="+12%"
          />
          <StatsCard 
            icon={DollarSign}
            label="Hari ini"
            value={`Rp ${stats.earnings.today.toLocaleString()}`}
            color="text-purple-600"
            bgColor="bg-purple-100 dark:bg-purple-900/20"
          />
          <StatsCard 
            icon={Star}
            label="Rating"
            value={stats.rating}
            color="text-yellow-600"
            bgColor="bg-yellow-100 dark:bg-yellow-900/20"
          />
          <StatsCard 
            icon={Flame}
            label="Pengiriman"
            value={stats.deliveriesToday}
            color="text-orange-600"
            bgColor="bg-orange-100 dark:bg-orange-900/20"
          />
        </div>
      </div>

      {/* Achievements Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-yellow-500" />
            Prestasi & Target
          </h2>
          <Link href="/courier/achievements" className="text-sm text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1">
            Lihat Semua <ChevronRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {achievements.map((achievement) => (
            <AchievementCard key={achievement.id} achievement={achievement} />
          ))}
        </div>
      </section>

      {/* Active Jobs Section */}
      {filteredActiveJobs.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-yellow-500" />
              Job Aktif
              {filteredActiveJobs.length > 0 && (
                <span className="px-1.5 py-0.5 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 text-xs rounded-full">
                  {filteredActiveJobs.length}
                </span>
              )}
            </h2>
            <Link href="/courier/jobs?filter=active" className="text-sm text-blue-600 dark:text-blue-400 font-medium">
              Lihat Semua →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {filteredActiveJobs.map((job) => (
              <JobCard 
                key={job.id} 
                job={job} 
                onTap={() => router.push(`/courier/jobs/${job.id}`)}
                priority={job.priority}
              />
            ))}
          </div>
        </section>
      )}

      {/* Available Jobs Section */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-500" />
            Job Tersedia
            {filteredAvailableJobs.length > 0 && (
              <span className="px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 text-xs rounded-full">
                {filteredAvailableJobs.length}
              </span>
            )}
          </h2>
          <Link href="/courier/jobs" className="text-sm text-blue-600 dark:text-blue-400 font-medium">
            Lihat Semua →
          </Link>
        </div>
        
        {refreshing && (
          <div className="text-center py-2">
            <RefreshCw className="w-4 h-4 animate-spin text-gray-400 mx-auto" />
          </div>
        )}
        
        {filteredAvailableJobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-900 dark:text-white font-medium">Tidak ada job tersedia</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Coba scan QR untuk menerima job</p>
            <Link href="/courier/scan" className="mt-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl text-sm font-medium flex items-center gap-2 mx-auto cursor-pointer">
              <QrCode className="w-4 h-4" />
              Scan QR
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredAvailableJobs.map((job) => (
              <JobCard 
                key={job.id} 
                job={job} 
                onTap={() => router.push(`/courier/jobs/${job.id}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Quick Actions - FIXED: Added onClick handlers */}
      <div className="grid grid-cols-4 gap-2 mt-4">
        <Link href="/courier/scan" className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700 cursor-pointer">
          <QrCode className="w-5 h-5 text-blue-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Scan</span>
        </Link>
        <button 
          onClick={() => {
            if (activeJobs.length > 0) {
              const job = activeJobs[0]
              const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(job.destinationAddress || '')}`
              window.open(url, '_blank')
            }
          }}
          className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Map className="w-5 h-5 text-green-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Navigasi</span>
        </button>
        <button 
          onClick={() => {
            if (activeJobs.length > 0) {
              const phone = activeJobs[0].receiverPhone
              if (phone) {
                window.location.href = `tel:${phone}`
              }
            }
          }}
          className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Phone className="w-5 h-5 text-purple-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Call</span>
        </button>
        <button className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700">
          <MessageCircle className="w-5 h-5 text-yellow-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Chat</span>
        </button>
      </div>
    </div>
  )
}