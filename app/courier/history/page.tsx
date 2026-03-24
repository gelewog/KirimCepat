'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Delivery } from '@/types'
import { PullToRefresh } from '@/components/pull-to-refresh/PullToRefresh'
import { useToast } from '@/components/toast/ToastProvider'
import { useDebouncedSearch } from '@/hooks/useDebouncedSearch'
import { exportDeliveryHistory, shareDeliveryHistory, isWebShareSupported } from '@/utils/export'
import { 
  CheckCircle,
  XCircle,
  Package,
  Truck,
  Calendar,
  MapPin,
  User,
  Clock,
  Filter,
  Search,
  Download,
  Share2,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Award,
  Star,
  DollarSign,
  ArrowUp,
  ArrowDown,
  ChevronRight,
  ChevronLeft,
  Layers,
  PieChart,
  Activity,
  Target,
  Zap,
  Sparkles,
  Gift,
  Trophy,
  Medal,
  Crown,
  Flame,
  Camera,
  FileText,
  Printer,
  Mail,
  MessageCircle,
  Phone,
  Navigation,
  RefreshCw
} from 'lucide-react'

// Enhanced status configuration with icons and colors
const getStatusConfig = (status: string) => {
  switch (status) {
    case 'TERKIRIM':
      return { 
        label: 'Terkirim', 
        color: 'text-green-600 dark:text-green-400', 
        bg: 'bg-green-50 dark:bg-green-900/20',
        border: 'border-green-200 dark:border-green-800',
        lightBg: 'bg-green-100 dark:bg-green-800',
        icon: CheckCircle,
        gradient: 'from-green-500 to-emerald-400'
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

// Enhanced History Job Card
function HistoryJobCard({ job, onTap, index }: { job: Delivery; onTap: () => void; index: number }) {
  const sc = getStatusConfig(job.status)
  const StatusIcon = sc.icon
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onTap}
      className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 cursor-pointer touch-manipulation relative overflow-hidden group"
    >
      {/* Background Pattern */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-gray-100 to-transparent dark:from-gray-700 opacity-50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="font-mono text-sm font-bold text-gray-900 dark:text-white">{job.trackingCode}</p>
              {job.priority && <Flame className="w-4 h-4 text-orange-500" />}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">{job.itemType}</p>
          </div>
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${sc.bg} border ${sc.border}`}>
            <StatusIcon className={`w-3 h-3 ${sc.color}`} />
            <span className={`text-xs font-medium ${sc.color}`}>{sc.label}</span>
          </div>
        </div>
        
        {/* Route Info */}
        <div className="grid grid-cols-[1fr,auto,1fr] gap-2 mb-3">
          <div className="min-w-0">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Dari</p>
            <div className="flex items-center gap-1">
              <User className="w-3 h-3 text-blue-500 flex-shrink-0" />
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{job.senderName}</p>
            </div>
          </div>
          
          <div className="flex items-center justify-center">
            <div className="w-6 h-6 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
              <Truck className="w-3 h-3 text-gray-500 dark:text-gray-400" />
            </div>
          </div>
          
          <div className="min-w-0">
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Ke</p>
            <div className="flex items-center gap-1">
              <User className="w-3 h-3 text-green-500 flex-shrink-0" />
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{job.receiverName}</p>
            </div>
          </div>
        </div>
        
        {/* Address */}
        <div className="flex items-start gap-1 mb-3">
          <MapPin className="w-3 h-3 text-gray-400 mt-1 flex-shrink-0" />
          <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{job.destinationAddress}</p>
        </div>
        
        {/* Footer */}
        <div className="pt-3 border-t border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-3 h-3 text-gray-400" />
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {new Date(job.createdAt).toLocaleDateString('id-ID', { 
                weekday: 'short', 
                day: 'numeric', 
                month: 'short', 
                year: 'numeric',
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

// Enhanced Skeleton
function HistorySkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 animate-pulse">
      <div className="flex items-start justify-between mb-3">
        <div className="space-y-2">
          <div className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded"></div>
          <div className="h-3 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
        <div className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
      </div>
      <div className="grid grid-cols-[1fr,auto,1fr] gap-2 mb-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
        <div className="w-6 h-6 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
      <div className="h-3 w-3/4 bg-gray-200 dark:bg-gray-700 rounded mb-3"></div>
      <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
        <div className="h-3 w-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    </div>
  )
}

// Filter Button Component
function FilterButton({ label, active, onClick, count }: { label: string; active: boolean; onClick: () => void; count?: number }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
        active
          ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg'
          : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:border-blue-300'
      }`}
    >
      {label}
      {count !== undefined && (
        <span className={`px-1.5 py-0.5 rounded-full text-xs ${
          active ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-700'
        }`}>
          {count}
        </span>
      )}
    </button>
  )
}

// Stat Card Component
function StatCard({ title, value, icon: Icon, trend, color, bgColor }: any) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`flex-1 ${bgColor} rounded-xl p-4 border`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs ${
            trend > 0 ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend > 0 ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{title}</p>
    </motion.div>
  )
}

// Timeline Component
function TimelineCard({ job }: { job: Delivery }) {
  const sc = getStatusConfig(job.status)
  const StatusIcon = sc.icon
  
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg"
    >
      <div className={`w-8 h-8 ${sc.lightBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
        <StatusIcon className={`w-4 h-4 ${sc.color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-medium text-gray-900 dark:text-white">{job.trackingCode}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {new Date(job.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
          </p>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{job.destinationAddress}</p>
      </div>
    </motion.div>
  )
}

export default function CourierHistoryPage() {
  const router = useRouter()
  const { showError } = useToast()
  const [jobs, setJobs] = useState<Delivery[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [selectedPeriod, setSelectedPeriod] = useState('all')
  const [refreshing, setRefreshing] = useState(false)
  const [showTimeline, setShowTimeline] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const { searchTerm, debouncedValue: searchQuery, setSearchTerm, clearSearch } = useDebouncedSearch('', 300)
  const [stats, setStats] = useState({
    completed: 0,
    failed: 0,
    totalEarnings: 0,
    averageRating: 0,
    onTimeRate: 0,
    totalDistance: 0
  })

  const fetchJobs = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true)
    try {
      // Fetch jobs
      const jobsResponse = await fetch('/api/courier/jobs')
      const data: Delivery[] = await jobsResponse.json()

      if (jobsResponse.ok) {
        const historyJobs = data.filter((j) => ['TERKIRIM', 'GAGAL'].includes(j.status))
        setJobs(historyJobs)
        
        // Calculate stats from real data
        const completedCount = data.filter((j) => j.status === 'TERKIRIM').length
        const failedCount = data.filter((j) => j.status === 'GAGAL').length
        const totalCount = data.length
        
        setStats(prev => ({
          ...prev,
          completed: completedCount,
          failed: failedCount,
          totalEarnings: completedCount * 15000,
          onTimeRate: totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0,
          totalDistance: completedCount * 5 // Estimate 5km per delivery
        }))
      } else {
        showError('Gagal memuat riwayat pengiriman')
      }
      
      // Fetch ratings for average rating
      try {
        const ratingsResponse = await fetch('/api/courier/ratings')
        const ratingsData = await ratingsResponse.json()
        
        if (ratingsResponse.ok && ratingsData.stats) {
          setStats(prev => ({
            ...prev,
            averageRating: ratingsData.stats.averageRating || 0
          }))
        }
      } catch (ratingsError) {
        console.error('Error fetching ratings:', ratingsError)
      }
    } catch (error) {
      console.error('Error fetching jobs:', error)
      showError('Tidak dapat terhubung ke server')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [showError])

  useEffect(() => {
    fetchJobs()
  }, [fetchJobs])

  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesSearch = 
        job.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.receiverName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.destinationAddress.toLowerCase().includes(searchQuery.toLowerCase())
      
      const matchesFilter = 
        selectedFilter === 'all' || 
        (selectedFilter === 'completed' && job.status === 'TERKIRIM') ||
        (selectedFilter === 'failed' && job.status === 'GAGAL')
      
      return matchesSearch && matchesFilter
    })
  }, [jobs, searchQuery, selectedFilter])

  const handleExportPDF = useCallback(() => {
    setIsExporting(true)
    try {
      exportDeliveryHistory(filteredJobs)
    } catch (error) {
      console.error('Export failed:', error)
      showError('Gagal mengekspor PDF')
    } finally {
      setIsExporting(false)
    }
  }, [filteredJobs, showError])

  const handleShare = useCallback(async () => {
    try {
      const success = await shareDeliveryHistory(filteredJobs)
      if (!success) {
        // User cancelled or Web Share not supported
        if (!isWebShareSupported()) {
          showError('Fitur share tidak didukung di browser ini')
        }
      }
    } catch (error) {
      console.error('Share failed:', error)
      showError('Gagal membagikan riwayat')
    }
  }, [filteredJobs, showError])

  const timelineData = useMemo(() => {
    const last7Days = jobs
      .filter(job => {
        const jobDate = new Date(job.createdAt)
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        return jobDate >= weekAgo
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return last7Days
  }, [jobs])

  return (
    <PullToRefresh
      onRefresh={() => fetchJobs(true)}
      className="space-y-4 pb-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Riwayat Pengiriman</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total {filteredJobs.length} pengiriman
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTimeline(!showTimeline)}
            className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
          >
            <Activity className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          <button
            onClick={() => fetchJobs(true)}
            className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
          >
            <RefreshCw className={`w-4 h-4 text-gray-600 dark:text-gray-300 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Enhanced Stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard
          title="Berhasil"
          value={stats.completed}
          icon={CheckCircle}
          color="bg-green-500"
          bgColor="bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-800"
          trend={12}
        />
        <StatCard
          title="Gagal"
          value={stats.failed}
          icon={XCircle}
          color="bg-red-500"
          bgColor="bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-800"
          trend={-5}
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-3 gap-2">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700 text-center">
          <DollarSign className="w-4 h-4 text-green-500 mx-auto mb-1" />
          <p className="text-sm font-bold text-gray-900 dark:text-white">Rp {stats.totalEarnings.toLocaleString()}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Pendapatan</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700 text-center">
          <Star className="w-4 h-4 text-yellow-500 mx-auto mb-1" />
          <p className="text-sm font-bold text-gray-900 dark:text-white">{stats.averageRating}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Rating</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-3 border border-gray-100 dark:border-gray-700 text-center">
          <Target className="w-4 h-4 text-blue-500 mx-auto mb-1" />
          <p className="text-sm font-bold text-gray-900 dark:text-white">{stats.onTimeRate}%</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Tepat Waktu</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari berdasarkan resi, nama, atau alamat..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <FilterButton
          label="Semua"
          active={selectedFilter === 'all'}
          onClick={() => setSelectedFilter('all')}
          count={jobs.length}
        />
        <FilterButton
          label="Berhasil"
          active={selectedFilter === 'completed'}
          onClick={() => setSelectedFilter('completed')}
          count={stats.completed}
        />
        <FilterButton
          label="Gagal"
          active={selectedFilter === 'failed'}
          onClick={() => setSelectedFilter('failed')}
          count={stats.failed}
        />
      </div>

      {/* Period Filter */}
      <div className="flex gap-2">
        {['all', 'week', 'month', 'year'].map((period) => (
          <button
            key={period}
            onClick={() => setSelectedPeriod(period)}
            className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
              selectedPeriod === period
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
            }`}
          >
            {period === 'all' ? 'Semua' : period === 'week' ? 'Minggu' : period === 'month' ? 'Bulan' : 'Tahun'}
          </button>
        ))}
      </div>

      {/* Timeline Section */}
      <AnimatePresence>
        {showTimeline && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Aktivitas 7 Hari Terakhir</h3>
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1 text-xs">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Berhasil
                  </span>
                  <span className="flex items-center gap-1 text-xs">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    Gagal
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                {timelineData.slice(0, 5).map((job) => (
                  <TimelineCard key={job.id} job={job} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Jobs List */}
      <div className="space-y-3">
        {loading ? (
          <>
            <HistorySkeleton />
            <HistorySkeleton />
            <HistorySkeleton />
          </>
        ) : filteredJobs.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-900 dark:text-white font-medium">Belum ada riwayat</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {searchQuery ? 'Tidak ada hasil yang cocok' : 'Riwayat job akan muncul di sini'}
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
          filteredJobs.map((job, index) => (
            <HistoryJobCard 
              key={job.id} 
              job={job} 
              index={index}
              onTap={() => router.push(`/courier/jobs/${job.id}`)}
            />
          ))
        )}
      </div>

      {/* Export Actions */}
      {filteredJobs.length > 0 && (
        <div className="flex gap-2 pt-4">
          <button 
            onClick={handleExportPDF}
            disabled={isExporting}
            className="flex-1 flex items-center justify-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:border-blue-300 transition-colors disabled:opacity-50"
          >
            {isExporting ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            Export PDF
          </button>
          <button 
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-700 dark:text-gray-300 hover:border-blue-300 transition-colors"
          >
            <Share2 className="w-4 h-4" />
            Share
          </button>
        </div>
      )}
    </PullToRefresh>
  )
}