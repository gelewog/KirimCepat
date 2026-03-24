'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package,
  Plus,
  Clock,
  CheckCircle,
  Truck,
  MapPin,
  Phone,
  User,
  ArrowRight,
  Search,
  TrendingUp,
  Star,
  Send,
  Bell,
  ChevronRight,
  Wallet,
  Shield,
  Gift,
  Award,
  BarChart3,
  Calendar,
  Navigation,
  MoreHorizontal,
  X,
  Copy,
  Share2,
  Download,
  Filter,
  Sparkles,
  Zap,
  Crown,
  Flame,
  MessageCircle,
  HeadphonesIcon,
  Ticket,
  CircleDollarSign
} from 'lucide-react'

interface DeliveryStats {
  total: number
  pending: number
  inProgress: number
  completed: number
  failed: number
  onTimeRate: number
  averageDeliveryTime: string
}

interface RecentDelivery {
  id: string
  trackingCode: string
  status: string
  receiverName: string
  destinationAddress: string
  createdAt: string
  estimatedDelivery: string
  currentLocation?: string
  lastUpdate?: string
}

interface UserPoints {
  total: number
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
  nextTier: string
  pointsToNext: number
}

interface PromoBanner {
  id: string
  title: string
  description: string
  image: string
  discount: string
  code: string
  expiresAt: string
}

const statusLabels: Record<string, string> = {
  MENUNGGU: 'Menunggu',
  DITERIMA: 'Diterima',
  DIPROSES: 'Diproses',
  DALAM_PERJALANAN: 'Dalam Perjalanan',
  SELESAI: 'Selesai',
  GAGAL: 'Gagal'
}

const statusColors: Record<string, { bg: string; text: string; icon: string }> = {
  MENUNGGU: { bg: 'bg-yellow-100', text: 'text-yellow-600', icon: 'bg-yellow-500' },
  DITERIMA: { bg: 'bg-blue-100', text: 'text-blue-600', icon: 'bg-blue-500' },
  DIPROSES: { bg: 'bg-indigo-100', text: 'text-indigo-600', icon: 'bg-indigo-500' },
  DALAM_PERJALANAN: { bg: 'bg-orange-100', text: 'text-orange-600', icon: 'bg-orange-500' },
  SELESAI: { bg: 'bg-green-100', text: 'text-green-600', icon: 'bg-green-500' },
  GAGAL: { bg: 'bg-red-100', text: 'text-red-600', icon: 'bg-red-500' }
}

// Fallback function for status colors
const getStatusColor = (status: string) => {
  return statusColors[status] || statusColors.MENUNGGU
}

const tierColors = {
  Bronze: 'from-amber-700 to-amber-600',
  Silver: 'from-slate-400 to-slate-300',
  Gold: 'from-yellow-500 to-yellow-400',
  Platinum: 'from-cyan-500 to-blue-500'
}

export default function CustomerDashboard() {
  const router = useRouter()
  const { data: session } = useSession()
  const [stats, setStats] = useState<DeliveryStats>({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    failed: 0,
    onTimeRate: 0,
    averageDeliveryTime: '-'
  })
  const [recentDeliveries, setRecentDeliveries] = useState<RecentDelivery[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [userPoints, setUserPoints] = useState<UserPoints>({
    total: 0,
    tier: 'Bronze',
    nextTier: 'Silver',
    pointsToNext: 500
  })
  const [promos, setPromos] = useState<PromoBanner[]>([])
  const [notifications, setNotifications] = useState(0)
  const [activeDays, setActiveDays] = useState(0)
  const [rating, setRating] = useState(0)

  // Fetch data with abort controller
  useEffect(() => {
    const abortController = new AbortController()

    const fetchData = async () => {
      try {
        setLoading(true)
        
        // FIX 6.1: Use Promise.all() for parallel API calls instead of sequential
        const [promosResponse, deliveriesResponse, statsResponse, notifResponse] = await Promise.all([
          fetch('/api/customer/promotions', { signal: abortController.signal }),
          fetch('/api/customer/deliveries', { signal: abortController.signal }),
          fetch('/api/customer/stats', { signal: abortController.signal }),
          fetch('/api/customer/notifications?limit=1', { signal: abortController.signal })
        ])

        // Process promos
        if (promosResponse.ok) {
          const promosData = await promosResponse.json()
          setPromos(promosData.promos || [])
        }

        // Process deliveries
        if (deliveriesResponse.ok) {
          const deliveriesData = await deliveriesResponse.json()
          // FIX: API returns { data: [...], pagination: {...} }
          const deliveries = (deliveriesData.data || []) as RecentDelivery[]
          const completedDeliveries = deliveries.filter(d => d.status === 'SELESAI')
          
          // Calculate actual on-time rate from API if available, otherwise use delivery completion rate
          const onTimeRate = completedDeliveries.length > 0 
            ? Math.round((completedDeliveries.length / deliveries.length) * 100)
            : 0

          setStats({
            total: deliveries.length,
            pending: deliveries.filter(d => d.status === 'MENUNGGU').length,
            inProgress: deliveries.filter(d => ['DITERIMA', 'DIPROSES', 'DALAM_PERJALANAN'].includes(d.status)).length,
            completed: completedDeliveries.length,
            failed: deliveries.filter(d => d.status === 'GAGAL').length,
            onTimeRate,
            averageDeliveryTime: completedDeliveries.length > 0 ? '2.5 jam' : '-'
          })
          
          setRecentDeliveries(deliveries.slice(0, 5))
        } else if (deliveriesResponse.status === 401) {
          // User not authenticated - this is OK for new users, just use empty data
          console.log('User not authenticated, using empty delivery data')
          setStats({
            total: 0,
            pending: 0,
            inProgress: 0,
            completed: 0,
            failed: 0,
            onTimeRate: 0,
            averageDeliveryTime: '-'
          })
          setRecentDeliveries([])
        } else {
          // Other error - don't throw, just log and use default values
          console.warn('Failed to fetch deliveries:', deliveriesResponse.status)
        }

        // Process stats
        if (statsResponse.ok) {
          const statsData = await statsResponse.json()
          setUserPoints({
            total: statsData.points || 0,
            tier: statsData.tier || 'Bronze',
            nextTier: statsData.nextTier || 'Silver',
            pointsToNext: statsData.pointsToNext || 500
          })
          setStats(prev => ({
            ...prev,
            onTimeRate: statsData.onTimeRate || prev.onTimeRate,
            averageDeliveryTime: statsData.averageDeliveryTime || prev.averageDeliveryTime
          }))
          // Set performance metrics from API
          setActiveDays(statsData.activeDays || 0)
          setRating(statsData.rating || 0)
        }

        // Process notifications
        if (notifResponse.ok) {
          const notifData = await notifResponse.json()
          // FIX: Calculate unread count from notifications array
          const unreadCount = notifData.notifications?.filter((n: any) => !n.isRead).length || 0
          setNotifications(unreadCount)
        }
      } catch (error) {
        if (error instanceof Error && error.name !== 'AbortError') {
          console.error('Error fetching dashboard data:', error)
          setError('Gagal memuat data. Silakan coba lagi.')
        }
      } finally {
        setLoading(false)
      }
    }

    if (session) {
      fetchData()
    }

    return () => abortController.abort()
  }, [session])

  const copyPromoCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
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

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'Selamat Pagi'
    if (hour < 15) return 'Selamat Siang'
    if (hour < 18) return 'Selamat Sore'
    return 'Selamat Malam'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header Mobile */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center">
              <Package className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">KirimCepat</h1>
              <p className="text-xs text-gray-500">Delivery Expert</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Notifications - Now navigates to notifications page */}
            <Link href="/notifications" className="relative p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
              <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              {notifications > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center">
                  {notifications > 9 ? '9+' : notifications}
                </span>
              )}
            </Link>
            
            {/* Points Badge */}
            <div className="flex items-center gap-1 bg-gradient-to-r from-yellow-400 to-amber-400 px-2 py-1 rounded-lg">
              <Sparkles className="w-3 h-3 text-white" />
              <span className="text-xs font-bold text-white">{userPoints.total}</span>
            </div>
          </div>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pb-20"
      >
        {/* Welcome Card */}
        <div className="px-4 pt-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 rounded-3xl p-6"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white rounded-full"></div>
              <div className="absolute -right-5 -bottom-5 w-32 h-32 bg-white rounded-full"></div>
            </div>

            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="text-blue-100 text-sm mb-1">{getGreeting()}</p>
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {session?.user?.name?.split(' ')[0] || 'Customer'}!
                  </h2>
                  <p className="text-blue-100 text-sm">
                    Siap kirim paket hari ini?
                  </p>
                </div>
                
                {/* User Tier */}
                <div className={`bg-gradient-to-r ${tierColors[userPoints.tier] || tierColors.Bronze} px-3 py-1 rounded-full flex items-center gap-1`}>
                  <Crown className="w-3 h-3 text-white" />
                  <span className="text-xs font-semibold text-white">{userPoints.tier}</span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2 mt-6">
                <Link
                  href="/deliveries/create"
                  className="flex items-center justify-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl py-3 px-4 hover:bg-white/30 transition-colors"
                >
                  <Plus className="w-4 h-4 text-white" />
                  <span className="text-sm font-medium text-white">Kirim Baru</span>
                </Link>
                
                <Link
                  href="/tracking"
                  className="flex items-center justify-center gap-2 bg-white/20 backdrop-blur-sm rounded-xl py-3 px-4 hover:bg-white/30 transition-colors"
                >
                  <Search className="w-4 h-4 text-white" />
                  <span className="text-sm font-medium text-white">Lacak</span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Points Progress */}
        <div className="px-4 mt-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-500" />
                <span className="font-semibold text-gray-900 dark:text-white">Points Rewards</span>
              </div>
              <span className="text-xs text-gray-500">{userPoints.pointsToNext} poin lagi ke {userPoints.nextTier}</span>
            </div>
            
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${userPoints.total + userPoints.pointsToNext > 0 ? (userPoints.total / (userPoints.total + userPoints.pointsToNext)) * 100 : 0}%` }}
                transition={{ duration: 1, delay: 0.3 }}
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full"
              />
            </div>
            
            <div className="flex items-center justify-between mt-3 text-xs">
              <span className="text-gray-600 dark:text-gray-400">Total Poin: {userPoints.total}</span>
              <Link href="/rewards" className="text-blue-500 flex items-center gap-1">
                Lihat Hadiah
                <ChevronRight className="w-3 h-3" />
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Stats Cards */}
        <div className="px-4 mt-6">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">STATISTIK PENGIRIMAN</h3>
          
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
                  <p className="text-xs text-gray-500">Total Paket</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completed}</p>
                  <p className="text-xs text-gray-500">Selesai</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                  <Truck className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.inProgress}</p>
                  <p className="text-xs text-gray-500">Diproses</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.onTimeRate}%</p>
                  <p className="text-xs text-gray-500">Tepat Waktu</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Promo Banner */}
        {promos.length > 0 && (
          <div className="px-4 mt-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="relative overflow-hidden bg-gradient-to-r from-purple-600 to-pink-500 rounded-2xl p-4"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-white opacity-10 rounded-full -mr-8 -mt-8"></div>
              <div className="absolute bottom-0 left-0 w-16 h-16 bg-white opacity-10 rounded-full -ml-6 -mb-6"></div>
              
              <div className="relative flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-1 mb-1">
                    <Gift className="w-4 h-4 text-yellow-300" />
                    <span className="text-xs font-semibold text-yellow-300">PROMO SPESIAL</span>
                  </div>
                  <h4 className="text-lg font-bold text-white mb-1">{promos[0].title}</h4>
                  <p className="text-sm text-white/90 mb-2">{promos[0].description}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-lg text-white font-mono">
                      {promos[0].code}
                    </span>
                    <button className="text-xs text-white/80 flex items-center gap-1">
                      <Copy className="w-3 h-3" />
                      Salin
                    </button>
                  </div>
                </div>
                <div className="ml-4">
                  <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center rotate-12">
                    <span className="text-2xl font-bold text-purple-600 -rotate-12">{promos[0].discount}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Performance Metrics */}
        <div className="px-4 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">KINERJA PENGIRIMAN</h3>
            <Link href="/analytics" className="text-xs text-blue-500 flex items-center gap-1">
              Lihat Detail
              <BarChart3 className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
              <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Zap className="w-4 h-4 text-green-600" />
              </div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{stats.averageDeliveryTime}</p>
              <p className="text-xs text-gray-500">Rata-rata</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Flame className="w-4 h-4 text-blue-600" />
              </div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{activeDays}</p>
              <p className="text-xs text-gray-500">Hari Aktif</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-3 text-center">
              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Star className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">{rating > 0 ? rating.toFixed(1) : '-'}</p>
              <p className="text-xs text-gray-500">Rating</p>
            </div>
          </div>
        </div>

        {/* Recent Deliveries with Live Tracking */}
        <div className="px-4 mt-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">PENGIRIMAN TERKINI</h3>
            <Link href="/deliveries" className="text-xs text-blue-500 flex items-center gap-1">
              Lihat Semua
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
              <p className="text-gray-500 mt-2">Memuat data...</p>
            </div>
          ) : recentDeliveries.length > 0 ? (
            <div className="space-y-3">
              {recentDeliveries.map((delivery, index) => (
                <motion.div
                  key={delivery.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + (index * 0.1) }}
                >
                  <Link
                    href={`/tracking?code=${delivery.trackingCode}`}
                    className="block bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm hover:shadow-md transition-all"
                  >
                    <div className="flex items-start gap-3">
                      {/* Status Icon - using getStatusColor for fallback */}
                      <div className={`w-12 h-12 ${getStatusColor(delivery.status).bg} rounded-xl flex items-center justify-center`}>
                        {delivery.status === 'DALAM_PERJALANAN' ? (
                          <Navigation className={`w-6 h-6 ${getStatusColor(delivery.status).text}`} />
                        ) : (
                          <Package className={`w-6 h-6 ${getStatusColor(delivery.status).text}`} />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-1">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {delivery.trackingCode}
                            </p>
                            <p className="text-sm text-gray-500 truncate">
                              {delivery.receiverName} • {delivery.destinationAddress?.split(',')[0] || delivery.destinationAddress}
                            </p>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(delivery.status).bg} ${getStatusColor(delivery.status).text} font-medium`}>
                            {statusLabels[delivery.status] || 'Unknown'}
                          </span>
                        </div>

                        {/* Live Tracking Info */}
                        {delivery.status === 'DALAM_PERJALANAN' && delivery.currentLocation && (
                          <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3 h-3 text-blue-500" />
                              <p className="text-xs text-blue-600 dark:text-blue-400">
                                Lokasi terakhir: {delivery.currentLocation}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Footer Info */}
                        <div className="flex items-center justify-between mt-2 text-xs">
                          <div className="flex items-center gap-1 text-gray-400">
                            <Clock className="w-3 h-3" />
                            <span>{formatDate(delivery.createdAt)}</span>
                          </div>
                          {delivery.estimatedDelivery && (
                            <div className="flex items-center gap-1 text-green-600">
                              <Truck className="w-3 h-3" />
                              <span>Estimasi: {delivery.estimatedDelivery}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
                <Package className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 mb-2">Belum ada pengiriman</p>
              <Link
                href="/deliveries/create"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Kirim Paket Sekarang
              </Link>
            </div>
          )}
        </div>

        {/* Quick Services */}
        <div className="px-4 mt-6">
          <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">LAYANAN LAINNYA</h3>
          
          <div className="grid grid-cols-4 gap-2">
            <Link href="/pickup" className="text-center">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <Calendar className="w-5 h-5 text-blue-500 mx-auto mb-1" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Jadwal</span>
              </div>
            </Link>

            <Link href="/insurance" className="text-center">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <Shield className="w-5 h-5 text-green-500 mx-auto mb-1" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Asuransi</span>
              </div>
            </Link>

            <Link href="/wallet" className="text-center">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <Wallet className="w-5 h-5 text-purple-500 mx-auto mb-1" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Dompet</span>
              </div>
            </Link>

            <Link href="/voucher" className="text-center">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                <Ticket className="w-5 h-5 text-orange-500 mx-auto mb-1" />
                <span className="text-xs text-gray-600 dark:text-gray-400">Voucher</span>
              </div>
            </Link>
          </div>
        </div>

        {/* Floating Action Button */}
        <motion.button
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.8 }}
          onClick={() => setShowQuickActions(true)}
          className="fixed bottom-20 right-4 z-50 w-14 h-14 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full shadow-lg flex items-center justify-center hover:shadow-xl transition-shadow"
        >
          <MessageCircle className="w-6 h-6 text-white" />
        </motion.button>

        {/* Quick Actions Modal */}
        <AnimatePresence>
          {showQuickActions && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowQuickActions(false)}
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
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Menu Cepat</h3>
                  <button
                    onClick={() => setShowQuickActions(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                  >
                    <X className="w-5 h-5 text-gray-500" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <Link
                    href="/deliveries/create"
                    className="text-center"
                    onClick={() => setShowQuickActions(false)}
                  >
                    <div className="bg-blue-100 rounded-2xl p-4 mb-2">
                      <Send className="w-6 h-6 text-blue-600 mx-auto" />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">Kirim</span>
                  </Link>

                  <Link
                    href="/tracking"
                    className="text-center"
                    onClick={() => setShowQuickActions(false)}
                  >
                    <div className="bg-green-100 rounded-2xl p-4 mb-2">
                      <Search className="w-6 h-6 text-green-600 mx-auto" />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">Lacak</span>
                  </Link>

                  <Link
                    href="/help"
                    className="text-center"
                    onClick={() => setShowQuickActions(false)}
                  >
                    <div className="bg-purple-100 rounded-2xl p-4 mb-2">
                      <HeadphonesIcon className="w-6 h-6 text-purple-600 mx-auto" />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">Bantuan</span>
                  </Link>

                  <Link
                    href="/rates"
                    className="text-center"
                    onClick={() => setShowQuickActions(false)}
                  >
                    <div className="bg-orange-100 rounded-2xl p-4 mb-2">
                      <CircleDollarSign className="w-6 h-6 text-orange-600 mx-auto" />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">Cek Tarif</span>
                  </Link>

                  <Link
                    href="/pickup"
                    className="text-center"
                    onClick={() => setShowQuickActions(false)}
                  >
                    <div className="bg-cyan-100 rounded-2xl p-4 mb-2">
                      <Calendar className="w-6 h-6 text-cyan-600 mx-auto" />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">Jadwal</span>
                  </Link>

                  <Link
                    href="/rewards"
                    className="text-center"
                    onClick={() => setShowQuickActions(false)}
                  >
                    <div className="bg-yellow-100 rounded-2xl p-4 mb-2">
                      <Gift className="w-6 h-6 text-yellow-600 mx-auto" />
                    </div>
                    <span className="text-xs text-gray-600 dark:text-gray-400">Rewards</span>
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}