'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useToast } from '@/components/toast/ToastProvider'
import { FullPageLoading } from '@/components/loading/LoadingStates'
import { useBattery, useNetworkStatus } from '@/hooks/useBattery'

// Icons menggunakan emoji atau bisa diganti dengan library icon
import { 
  Home,
  Package,
  Camera,
  History,
  User,
  Bell,
  ChevronDown,
  ChevronUp,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Wifi,
  WifiOff,
  Battery,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  Navigation,
  Phone,
  MessageCircle,
  LogOut,
  Settings,
  HelpCircle,
  Award,
  TrendingUp,
  Calendar,
  Sun,
  Moon,
  Star,
  Truck,
  Box,
  Scan,
  QrCode,
  BarChart3,
  Users,
  Shield,
  Zap,
  Sparkles,
  Menu,
  X,
  Wallet,
  ClipboardList
} from 'lucide-react'

// Coffee icon component (defined locally since not in lucide-react)
const Coffee = (props: any) => (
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
    <path d="M17 8h1a4 4 0 1 1 0 8h-1" />
    <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" />
    <line x1="6" x2="6" y1="2" y2="4" />
    <line x1="10" x2="10" y1="2" y2="4" />
    <line x1="14" x2="14" y1="2" y2="4" />
  </svg>
)

// Enhanced bottom navigation items with better icons
const bottomNavItems = [
  { href: '/courier/dashboard', label: 'Home', icon: Home, activeIcon: Home },
  { href: '/courier/jobs', label: 'Jobs', icon: Package, activeIcon: Package, badge: 3 },
  { href: '/courier/scan', label: 'Scan', icon: Scan, activeIcon: QrCode, isSpecial: true },
  { href: '/courier/history', label: 'History', icon: History, activeIcon: History },
  { href: '/courier/profile', label: 'Profile', icon: User, activeIcon: User },
]

// Quick actions for courier
const quickActions = [
  { icon: Navigation, label: 'Navigate', color: 'from-blue-500 to-cyan-400', action: 'navigate' },
  { icon: Phone, label: 'Call', color: 'from-green-500 to-emerald-400', action: 'call' },
  { icon: MessageCircle, label: 'Chat', color: 'from-purple-500 to-pink-400', action: 'chat' },
  { icon: Camera, label: 'Photo', color: 'from-yellow-500 to-orange-400', action: 'photo' },
]

// Status options
const statusOptions = [
  { value: 'online', label: 'Online', icon: Wifi, color: 'green' },
  { value: 'busy', label: 'Sibuk', icon: Clock, color: 'yellow' },
  { value: 'offline', label: 'Offline', icon: WifiOff, color: 'red' },
  { value: 'break', label: 'Istirahat', icon: Coffee, color: 'orange' },
]

// Notification types
interface Notification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
  type: 'job' | 'payment' | 'system' | 'message'
}

// Empty notifications - using real API data
// const mockNotifications: Notification[] = [] // Removed - using real API

export default function CourierLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { showSuccess, showError } = useToast()
  const { data: session, status } = useSession()

  // Check if current page is maps view - hide header and navbar for full screen map
  const isMapsView = pathname.includes('/maps')

  // Handle quick action button clicks
  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'navigate':
        // Open maps app - would need current location and destination
        alert('Buka navigasi ke lokasi tujuan')
        break
      case 'call':
        // Would open phone dialer
        alert('Fitur panggilan telepon')
        break
      case 'chat':
        // Redirect to messages page
        router.push('/courier/messages')
        break
      case 'photo':
        // Open camera for proof of delivery
        router.push('/courier/scan')
        break
      default:
        break
    }
  }

  // Handle courier status change with proper API call and error handling
  const handleStatusChange = async (newStatus: string) => {
    const previousStatus = courierStatus
    
    // Optimistic update
    setCourierStatus(newStatus)
    setShowStatusMenu(false)
    
    try {
      const response = await fetch('/api/courier/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      })
      
      if (!response.ok) {
        throw new Error('Failed to update status')
      }
      
      showSuccess(`Status berubah menjadi ${newStatus === 'online' ? 'Online' : newStatus === 'offline' ? 'Offline' : newStatus}`)
    } catch (error) {
      // Rollback on error
      setCourierStatus(previousStatus)
      showError('Gagal mengubah status. Silakan coba lagi.')
    }
  }

  // State management - ALL hooks must be called unconditionally
  const [isOnline, setIsOnline] = useState(true)
  const [courierStatus, setCourierStatus] = useState('online')
  const [showStatusMenu, setShowStatusMenu] = useState(false)
  const { level: batteryLevel, charging: batteryCharging, supported: batterySupported } = useBattery()
  const isNetworkOnline = useNetworkStatus()
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [showSideMenu, setShowSideMenu] = useState(false)
  const [earnings, setEarnings] = useState({
    today: 0,
    week: 0,
    month: 0
  })

  // Courier profile data from API
  const [courierProfile, setCourierProfile] = useState<{
    name: string
    id: string
    rating: number
    totalDeliveries: number
  }>({
    name: '',
    id: '',
    rating: 0,
    totalDeliveries: 0
  })

  // Achievement points from API
  const [achievementPoints, setAchievementPoints] = useState(0)

  // Fetch dashboard data from API
  useEffect(() => {
    if (status === 'authenticated') {
      const fetchData = async () => {
        try {
          // Fetch dashboard stats
          const dashboardResponse = await fetch('/api/courier/dashboard')
          const dashboardData = await dashboardResponse.json()

          if (dashboardResponse.ok) {
            // Update earnings
            setEarnings({
              today: dashboardData.stats.earnings?.today || 0,
              week: dashboardData.stats.earnings?.week || 0,
              month: dashboardData.stats.earnings?.month || 0
            })

            // Update profile data
            setCourierProfile({
              name: dashboardData.courier?.name || session?.user?.name || 'Kurir',
              id: dashboardData.courier?.id || '',
              rating: dashboardData.stats?.rating || 0,
              totalDeliveries: dashboardData.stats?.completedJobs || 0
            })

            // Update achievement points
            if (dashboardData.achievements && dashboardData.achievements.length > 0) {
              const points = dashboardData.achievements
                .filter((a: any) => a.isCompleted)
                .reduce((sum: number, a: any) => sum + (a.reward || 0), 0)
              setAchievementPoints(points)
            }
          }

          // Fetch notifications
          const notifResponse = await fetch('/api/courier/notifications?limit=10')
          const notifData = await notifResponse.json()

          if (notifResponse.ok && notifData.notifications) {
            // Transform notifications
            const transformedNotifs = notifData.notifications.map((n: any) => ({
              id: n.id,
              title: n.title,
              message: n.message,
              time: n.time,
              read: n.read,
              type: n.type
            }))
            setNotifications(transformedNotifs)
            setUnreadCount(notifData.pagination?.unreadCount || 0)
          }
        } catch (error) {
          console.error('Error fetching layout data:', error)
        }
      }

      fetchData()
    }
  }, [status, session])

  // Handle authentication check - redirect to login if unauthenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login?callbackUrl=' + encodeURIComponent(pathname))
    }
  }, [status, router, pathname])

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    return () => clearInterval(timer)
  }, [])

  // Show loading spinner while checking authentication - use conditional rendering, not early return
  if (status === 'loading') {
    return <FullPageLoading message="Memeriksa sesi..." />
  }

  // If not authenticated, show redirect message (redirect will happen in useEffect)
  if (status === 'unauthenticated') {
    return <FullPageLoading message="Mengalihkan ke login..." />
  }

  // For maps view, render only children without header and navbar
  if (isMapsView) {
    return (
      <div className="fixed inset-0 overflow-hidden">
        {children}
      </div>
    )
  }

  const getRoleDisplayName = (role: string | undefined) => {
    switch (role) {
      case 'COURIER':
        return 'Kurir'
      default:
        return 'User'
    }
  }

  const getBatteryIcon = () => {
    if (batteryLevel >= 70) return BatteryFull
    if (batteryLevel >= 40) return BatteryMedium
    if (batteryLevel >= 15) return BatteryLow
    return Battery
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-500 bg-green-500/10'
      case 'busy': return 'text-yellow-500 bg-yellow-500/10'
      case 'offline': return 'text-red-500 bg-red-500/10'
      case 'break': return 'text-orange-500 bg-orange-500/10'
      default: return 'text-gray-500 bg-gray-500/10'
    }
  }

  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id)
      if (unreadIds.length === 0) return
      
      await fetch('/api/courier/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: unreadIds, action: 'markRead' })
      })
      
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('Error marking notifications as read:', error)
    }
  }

  const BatteryIcon = getBatteryIcon()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 pb-20">
      {/* Mobile Header - Enhanced */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 shadow-sm">
        <div className="flex items-center justify-between h-16 px-4">
          {/* Left Section - Menu & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSideMenu(true)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </button>
            
            <Link href="/courier/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg">
                <Truck className="w-4 h-4 text-white" />
              </div>
              <div>
                <span className="font-bold text-gray-900 dark:text-white text-sm">KirimCepat</span>
                <span className="text-xs text-gray-500 dark:text-gray-400 block">Kurir</span>
              </div>
            </Link>
          </div>

          {/* Right Section - Status & Notifications */}
          <div className="flex items-center gap-2">
            {/* Battery Indicator */}
            <div className="flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg" title={batterySupported ? `Baterai: ${batteryLevel}%${batteryCharging ? ' (Mengisi)' : ''}` : 'Baterai (estimasi)'}>
              {batteryCharging ? (
                <BatteryFull className="w-4 h-4 text-green-500" />
              ) : (
                <BatteryIcon className={`w-4 h-4 ${
                  batteryLevel > 20 ? 'text-green-500' : 'text-red-500'
                }`} />
              )}
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {batteryLevel}%
              </span>
            </div>

            {/* Time */}
            <div className="hidden sm:flex items-center gap-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>

            {/* Status Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowStatusMenu(!showStatusMenu)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${getStatusColor(courierStatus)}`}
              >
                {courierStatus === 'online' && <Wifi className="w-4 h-4" />}
                {courierStatus === 'busy' && <Clock className="w-4 h-4" />}
                {courierStatus === 'offline' && <WifiOff className="w-4 h-4" />}
                {courierStatus === 'break' && <Coffee className="w-4 h-4" />}
                <span className="text-xs font-medium capitalize">{courierStatus}</span>
                <ChevronDown className="w-3 h-3" />
              </button>

              <AnimatePresence>
                {showStatusMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-40 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                  >
                    {statusOptions.map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          handleStatusChange(option.value)
                        }}
                        className={`w-full flex items-center gap-2 px-4 py-3 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors ${
                          courierStatus === option.value ? 'bg-gray-50 dark:bg-gray-700' : ''
                        }`}
                      >
                        <option.icon className={`w-4 h-4 text-${option.color}-500`} />
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors relative"
              >
                <Bell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                  >
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                      <h3 className="font-semibold text-gray-900 dark:text-white">Notifikasi</h3>
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          className="text-xs text-blue-500 hover:text-blue-600"
                        >
                          Tandai semua dibaca
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notification) => (
                          <div
                            key={notification.id}
                            className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors cursor-pointer ${
                              !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`p-2 rounded-xl ${
                                notification.type === 'job' ? 'bg-blue-500/20 text-blue-500' :
                                notification.type === 'payment' ? 'bg-green-500/20 text-green-500' :
                                'bg-purple-500/20 text-purple-500'
                              }`}>
                                {notification.type === 'job' && <Package className="w-4 h-4" />}
                                {notification.type === 'payment' && <TrendingUp className="w-4 h-4" />}
                                {notification.type === 'system' && <AlertCircle className="w-4 h-4" />}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                  {notification.title}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {notification.message}
                                </p>
                                <p className="text-xs text-gray-400 mt-2">{notification.time}</p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center">
                          <Bell className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                          <p className="text-sm text-gray-500">Tidak ada notifikasi</p>
                        </div>
                      )}
                    </div>
                    <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                      <Link
                        href="/courier/notifications"
                        className="block text-center text-sm text-blue-500 hover:text-blue-600"
                      >
                        Lihat Semua
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-green-500" />
              <span className="text-gray-600 dark:text-gray-400">Hari ini:</span>
              <span className="font-semibold text-gray-900 dark:text-white">Rp {earnings.today.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3 text-blue-500" />
              <span className="text-gray-600 dark:text-gray-400">Minggu ini:</span>
              <span className="font-semibold text-gray-900 dark:text-white">Rp {earnings.week.toLocaleString()}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="font-semibold text-gray-900 dark:text-white">{courierProfile.rating > 0 ? courierProfile.rating.toFixed(1) : '-'}</span>
            </span>
            <span className="flex items-center gap-1">
              <Award className="w-3 h-3 text-purple-500" />
              <span className="font-semibold text-gray-900 dark:text-white">{achievementPoints > 0 ? achievementPoints : '-'}</span>
            </span>
          </div>
        </div>
      </header>

      {/* Side Menu */}
      <AnimatePresence>
        {showSideMenu && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={() => setShowSideMenu(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 25 }}
              className="fixed top-0 left-0 bottom-0 w-72 bg-white dark:bg-slate-900 z-50 shadow-2xl"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center">
                      <Truck className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white">KirimCepat</h3>
                      <p className="text-xs text-gray-500">Kurir Professional</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowSideMenu(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Profile Card */}
                <div className="p-4 bg-gradient-to-br from-blue-500/10 to-cyan-400/10 rounded-2xl mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center text-white text-xl">
                      👤
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{courierProfile.name || session?.user?.name || 'Kurir'}</p>
                      <p className="text-xs text-gray-500">ID: {courierProfile.id || '-'}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 bg-white/50 dark:bg-black/20 rounded-lg">
                      <p className="text-gray-500">Rating</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{courierProfile.rating > 0 ? courierProfile.rating.toFixed(1) : '-'} ★</p>
                    </div>
                    <div className="p-2 bg-white/50 dark:bg-black/20 rounded-lg">
                      <p className="text-gray-500">Pengiriman</p>
                      <p className="font-semibold text-gray-900 dark:text-white">{courierProfile.totalDeliveries > 0 ? courierProfile.totalDeliveries.toLocaleString() : '-'}</p>
                    </div>
                  </div>
                </div>

                {/* Menu Items */}
                <nav className="space-y-2">
                  <Link href="/courier/profile" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <User className="w-5 h-5 text-gray-500" />
                    <span>Profil Saya</span>
                  </Link>
                  <Link href="/courier/earnings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Wallet className="w-5 h-5 text-gray-500" />
                    <span>Pendapatan</span>
                  </Link>
                  <Link href="/courier/ratings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Star className="w-5 h-5 text-gray-500" />
                    <span>Rating Saya</span>
                  </Link>
                  <Link href="/courier/issues" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <ClipboardList className="w-5 h-5 text-gray-500" />
                    <span>Laporan Masalah</span>
                  </Link>
                  <Link href="/courier/jobs/available" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Box className="w-5 h-5 text-gray-500" />
                    <span>Job Tersedia</span>
                  </Link>
                  <Link href="/courier/messages" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <MessageCircle className="w-5 h-5 text-gray-500" />
                    <span>Pesan</span>
                  </Link>
                  <Link href="/courier/achievements" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Award className="w-5 h-5 text-gray-500" />
                    <span>Prestasi</span>
                  </Link>
                  <Link href="/courier/settings" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <Settings className="w-5 h-5 text-gray-500" />
                    <span>Pengaturan</span>
                  </Link>
                  <Link href="/courier/help" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                    <HelpCircle className="w-5 h-5 text-gray-500" />
                    <span>Pusat Bantuan</span>
                  </Link>
                </nav>

                {/* Logout Button */}
                <button className="absolute bottom-6 left-6 right-6 flex items-center justify-center gap-2 p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors">
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="pt-24 min-h-screen pb-4">
        <div className="px-4">
          {children}
        </div>
      </main>

      {/* Quick Actions FAB */}
      <div className="fixed right-4 bottom-20 z-40">
        <AnimatePresence>
          {showQuickActions && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="absolute bottom-16 right-0 mb-2 space-y-2"
            >
              {quickActions.map((action, index) => (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleQuickAction(action.action)}
                  className={`w-12 h-12 rounded-full bg-gradient-to-r ${action.color} text-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform`}
                  whileTap={{ scale: 0.95 }}
                >
                  <action.icon className="w-5 h-5" />
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          onClick={() => setShowQuickActions(!showQuickActions)}
          whileTap={{ scale: 0.95 }}
          className="w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg flex items-center justify-center hover:scale-110 transition-transform"
        >
          <Zap className="w-6 h-6" />
        </motion.button>
      </div>

      {/* Enhanced Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-40 safe-area-pb">
        <div className="flex items-center justify-around h-16 px-2">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = isActive ? item.activeIcon : item.icon
            
            if (item.isSpecial) {
              // Special Scan button - centered and elevated
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center justify-center -mt-6"
                >
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    className={`w-14 h-14 rounded-full flex items-center justify-center shadow-lg transition-all ${
                      isActive 
                        ? 'bg-gradient-to-r from-blue-500 to-cyan-400 scale-110' 
                        : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                    }`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </motion.div>
                  <span className={`text-[10px] mt-1 font-medium ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {item.label}
                  </span>
                </Link>
              )
            }
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center flex-1 h-full relative"
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-colors ${
                    isActive ? 'text-blue-500 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                  }`} />
                  {item.badge && item.badge > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[8px] rounded-full flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className={`text-[10px] mt-1 font-medium ${
                  isActive ? 'text-blue-500 dark:text-blue-400' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute -top-1 w-8 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-t-full"
                  />
                )}
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}

// Add Coffee icon
// (Coffee is defined at the top of the file)