'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { FullPageLoading } from '@/components/loading/LoadingStates'
import { 
  Home,
  Package,
  Plus,
  History,
  User,
  Bell,
  ChevronDown,
  Menu,
  X,
  Settings,
  HelpCircle,
  LogOut,
  Truck,
  MapPin,
  Clock,
  CheckCircle,
  Award,
  Send,
  Search,
  Gift,
  Navigation,
  AlertCircle,
  Zap,
  TrendingUp,
  MessageCircle,
  Phone,
  Shield
} from 'lucide-react'

// Enhanced types
interface Notification {
  id: string
  type: 'delivery' | 'payment' | 'promo' | 'system' | 'achievement'
  title: string
  message: string
  time: string
  read: boolean
  actionUrl?: string
  image?: string
}

interface QuickAction {
  id: string
  label: string
  icon: any
  href: string
  color: string
  description?: string
}

// Quick actions data
const quickActions: QuickAction[] = [
  {
    id: 'new-delivery',
    label: 'Kirim Paket',
    icon: Send,
    href: '/deliveries/create',
    color: 'from-blue-500 to-cyan-400',
    description: 'Mulai pengiriman baru'
  },
  {
    id: 'track',
    label: 'Lacak',
    icon: Navigation,
    href: '/tracking',
    color: 'from-purple-500 to-pink-400',
    description: 'Cek status paket'
  },
  {
    id: 'rates',
    label: 'Cek Tarif',
    icon: TrendingUp,
    href: '/rates',
    color: 'from-green-500 to-emerald-400',
    description: 'Lihat harga kirim'
  },
  {
    id: 'pickup',
    label: 'Jemput',
    icon: Truck,
    href: '/pickup',
    color: 'from-orange-500 to-red-400',
    description: 'Request penjemputan'
  }
]

// Bottom navigation with enhanced design
const bottomNavItems = [
  { 
    href: '/dashboard', 
    label: 'Home', 
    icon: Home, 
    activeIcon: Home,
    badge: false 
  },
  { 
    href: '/tracking', 
    label: 'Lacak', 
    icon: Search, 
    activeIcon: Search,
    badge: false 
  },
  { 
    href: '/deliveries/create', 
    label: 'Kirim', 
    icon: Plus, 
    activeIcon: Plus, 
    isSpecial: true,
    badge: false 
  },
  { 
    href: '/deliveries', 
    label: 'Riwayat', 
    icon: History, 
    activeIcon: History,
    badge: false 
  },
  { 
    href: '/profile', 
    label: 'Profil', 
    icon: User, 
    activeIcon: User,
    badge: false 
  },
]

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, status } = useSession()

  // State management
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showSideMenu, setShowSideMenu] = useState(false)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [showSearch, setShowSearch] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<{type: string, text: string, href: string}[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [onlineStatus, setOnlineStatus] = useState(true)
  
  // User stats from API
  const [userPoints, setUserPoints] = useState(0)
  const [userLevel, setUserLevel] = useState('Bronze')
  const [totalDeliveries, setTotalDeliveries] = useState(0)
  const [activeDeliveries, setActiveDeliveries] = useState(0)
  const [completedDeliveries, setCompletedDeliveries] = useState(0)
  const [isLoadingStats, setIsLoadingStats] = useState(false)
  const [activeTab, setActiveTab] = useState('')

  // Fetch user data with abort controller and polling
  useEffect(() => {
    const abortController = new AbortController()
    const notificationInterval: NodeJS.Timeout[] = []

    if (status === 'authenticated') {
      // Initial fetch
      fetchNotifications(abortController.signal)
      fetchUserStats(abortController.signal)
      setActiveTab(pathname)
      
      // Poll notifications every 30 seconds
      const notifInterval = setInterval(() => {
        fetchNotifications(abortController.signal)
      }, 30000)
      notificationInterval.push(notifInterval)
    }

    return () => {
      abortController.abort()
      notificationInterval.forEach(clearInterval)
    }
  }, [status, pathname])

  // Handle authentication check
  useEffect(() => {
    if (status === 'unauthenticated' && !isLoggingOut) {
      router.push('/login?callbackUrl=' + encodeURIComponent(pathname))
    }
  }, [status, router, pathname, isLoggingOut])

  // Update time
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000)
    return () => clearInterval(timer)
  }, [])

  // Online status checker
  useEffect(() => {
    const handleOnline = () => setOnlineStatus(true)
    const handleOffline = () => setOnlineStatus(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Search functionality with debounce
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([])
      return
    }

    const timer = setTimeout(async () => {
      setIsSearching(true)
      const results: {type: string, text: string, href: string}[] = []
      const query = searchQuery.toLowerCase()

      // Search by tracking code - go to tracking page
      if (query.length >= 3) {
        results.push({
          type: 'tracking',
          text: `Lacak paket ${searchQuery.toUpperCase()}`,
          href: `/tracking?code=${encodeURIComponent(searchQuery)}`
        })
      }

      // Quick links based on keywords
      if (query.includes('kirim') || query.includes('paket')) {
        results.push({
          type: 'action',
          text: 'Kirim Paket Baru',
          href: '/deliveries/create'
        })
      }

      if (query.includes('lacak') || query.includes('cek') || query.includes('status')) {
        results.push({
          type: 'action',
          text: 'Lacak Paket',
          href: '/tracking'
        })
      }

      if (query.includes('tarif') || query.includes('harga') || query.includes('biaya')) {
        results.push({
          type: 'action',
          text: 'Cek Tarif',
          href: '/rates'
        })
      }

      if (query.includes('riwayat') || query.includes('histori')) {
        results.push({
          type: 'action',
          text: 'Riwayat Pengiriman',
          href: '/deliveries'
        })
      }

      if (query.includes('profil') || query.includes('akun')) {
        results.push({
          type: 'action',
          text: 'Profil Saya',
          href: '/profile'
        })
      }

      if (query.includes('poin') || query.includes('reward')) {
        results.push({
          type: 'action',
          text: 'Poin & Reward',
          href: '/rewards'
        })
      }

      if (query.includes('bantuan') || query.includes('help')) {
        results.push({
          type: 'action',
          text: 'Pusat Bantuan',
          href: '/help'
        })
      }

      setSearchResults(results)
      setIsSearching(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  // Handle search result click
  const handleSearchResultClick = (href: string) => {
    router.push(href)
    setShowSearch(false)
    setSearchQuery('')
    setSearchResults([])
  }

  // Fetch notifications with abort signal support
  const fetchNotifications = useCallback(async (signal?: AbortSignal) => {
    try {
      const response = await fetch('/api/notifications?limit=20', {
        signal: signal ?? undefined
      })
      const data = await response.json()
      if (response.ok && data.notifications) {
        setNotifications(data.notifications)
        setUnreadCount(data.pagination?.unreadCount || 0)
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error fetching notifications:', error)
      }
    }
  }, [])

  // Fetch user stats from API
  const fetchUserStats = useCallback(async (signal?: AbortSignal) => {
    setIsLoadingStats(true)
    try {
      const response = await fetch('/api/customer/stats', {
        signal: signal ?? undefined
      })
      if (response.ok) {
        const data = await response.json()
        setUserPoints(data.points || 0)
        setUserLevel(data.tier || 'Bronze')
        setTotalDeliveries(data.totalDeliveries || 0)
        setActiveDeliveries(data.activeDeliveries || 0)
        setCompletedDeliveries(data.completedDeliveries || 0)
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error fetching user stats:', error)
      }
    } finally {
      setIsLoadingStats(false)
    }
  }, [])

  const markAllAsRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'markAllRead' })
      })
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch (error) {
      console.error('Error marking notifications as read:', error)
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    if (notification.actionUrl) {
      router.push(notification.actionUrl)
    }
    setShowNotifications(false)
  }

  if (status === 'loading') {
    return <FullPageLoading message="Memeriksa sesi..." />
  }

  if (status === 'unauthenticated') {
    return <FullPageLoading message="Mengalihkan ke login..." />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-gray-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 pb-20">
      {/* Online Status Bar */}
      {!onlineStatus && (
        <motion.div 
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className="fixed top-0 left-0 right-0 z-50 bg-red-500 text-white text-center py-2 text-sm font-medium"
        >
          <div className="flex items-center justify-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>Anda sedang offline. Beberapa fitur mungkin tidak tersedia.</span>
          </div>
        </motion.div>
      )}

      {/* Enhanced Mobile Header */}
      <header className={`fixed top-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800 shadow-sm ${!onlineStatus ? 'mt-10' : ''}`}>
        <div className="flex items-center justify-between h-16 px-4">
          {/* Left Section with improved branding */}
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSideMenu(true)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors relative"
            >
              <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />
              {userPoints > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
              )}
            </motion.button>
            
            <Link href="/dashboard" className="flex items-center gap-2">
              <motion.div 
                whileHover={{ rotate: 10 }}
                className="w-9 h-9 bg-gradient-to-br from-blue-600 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg"
              >
                <Send className="w-5 h-5 text-white" />
              </motion.div>
              <div className="hidden xs:block">
                <span className="font-bold text-gray-900 dark:text-white text-sm tracking-tight">KirimCepat</span>
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-gray-500 dark:text-gray-400">Pelanggan</span>
                  <span className="text-[10px] px-1.5 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full">
                    {userLevel}
                  </span>
                </div>
              </div>
            </Link>
          </div>

          {/* Right Section with enhanced features */}
          <div className="flex items-center gap-1">
            {/* Points Badge */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => router.push('/rewards')}
              className="hidden sm:flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-400 rounded-xl shadow-lg"
            >
              <Award className="w-4 h-4 text-white" />
              <span className="text-xs font-bold text-white">{userPoints}</span>
              <span className="text-[10px] text-white/80">poin</span>
            </motion.button>

            {/* Quick Search Toggle */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowSearch(!showSearch)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors lg:hidden"
            >
              <Search className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </motion.button>

            {/* Quick Actions Menu */}
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors relative"
            >
              <Zap className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            </motion.button>

            {/* Enhanced Notifications */}
            <div className="relative">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors relative"
              >
                <Bell className="w-5 h-5 text-gray-700 dark:text-gray-300" />
                {unreadCount > 0 && (
                  <>
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-br from-red-500 to-pink-500 text-white text-xs rounded-full flex items-center justify-center shadow-lg"
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full animate-ping opacity-75" />
                  </>
                )}
              </motion.button>

              {/* Enhanced Notifications Panel */}
              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ type: 'spring', damping: 25 }}
                    className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
                  >
                    {/* Header */}
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">Notifikasi</h3>
                        {unreadCount > 0 && (
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={markAllAsRead}
                            className="text-xs px-3 py-1 bg-white dark:bg-slate-700 rounded-full shadow-sm text-blue-500 hover:text-blue-600"
                          >
                            Tandai semua dibaca
                          </motion.button>
                        )}
                      </div>
                      {/* Quick filters */}
                      <div className="flex gap-2 mt-2">
                        {['Semua', 'Pengiriman', 'Promo', 'Sistem'].map((filter) => (
                          <button
                            key={filter}
                            className="text-xs px-3 py-1 bg-white/50 dark:bg-slate-700/50 rounded-full hover:bg-white dark:hover:bg-slate-700 transition-colors"
                          >
                            {filter}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map((notification, index) => (
                          <motion.div
                            key={notification.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => handleNotificationClick(notification)}
                            className={`p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all cursor-pointer relative overflow-hidden ${
                              !notification.read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                            }`}
                          >
                            {!notification.read && (
                              <motion.div
                                layoutId="unreadIndicator"
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full"
                              />
                            )}
                            <div className="flex items-start gap-3">
                              <div className={`p-2.5 rounded-xl ${
                                notification.type === 'delivery' ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' :
                                notification.type === 'payment' ? 'bg-green-100 dark:bg-green-900/30 text-green-600' :
                                notification.type === 'promo' ? 'bg-purple-100 dark:bg-purple-900/30 text-purple-600' :
                                notification.type === 'achievement' ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600' :
                                'bg-gray-100 dark:bg-gray-800 text-gray-600'
                              }`}>
                                {notification.type === 'delivery' && <Package className="w-4 h-4" />}
                                {notification.type === 'payment' && <Award className="w-4 h-4" />}
                                {notification.type === 'promo' && <Gift className="w-4 h-4" />}
                                {notification.type === 'achievement' && <Award className="w-4 h-4" />}
                                {notification.type === 'system' && <Bell className="w-4 h-4" />}
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                  {notification.title}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                                  {notification.message}
                                </p>
                                <div className="flex items-center gap-2 mt-2">
                                  <span className="text-[10px] text-gray-400">{notification.time}</span>
                                  {!notification.read && (
                                    <span className="text-[10px] px-2 py-0.5 bg-blue-500 text-white rounded-full">
                                      Baru
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        ))
                      ) : (
                        <div className="p-8 text-center">
                          <motion.div
                            animate={{ 
                              scale: [1, 1.1, 1],
                              rotate: [0, 5, -5, 0]
                            }}
                            transition={{ duration: 2, repeat: Infinity }}
                          >
                            <Bell className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                          </motion.div>
                          <p className="text-sm text-gray-500">Tidak ada notifikasi</p>
                          <p className="text-xs text-gray-400 mt-1">Tenang, kami akan kabari jika ada update</p>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="p-3 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                      <button 
                        onClick={() => router.push('/notifications')}
                        className="w-full text-center text-sm text-blue-500 hover:text-blue-600 font-medium"
                      >
                        Lihat Semua Notifikasi
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Search Bar - Expandable */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="px-4 pb-3"
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari paket, resi, atau bantuan..."
                  className="w-full pl-9 pr-4 py-2.5 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  autoFocus
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery('')
                      setSearchResults([])
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
                  >
                    <X className="w-3 h-3 text-gray-400" />
                  </button>
                )}
              </div>
              
              {/* Search Results */}
              {searchResults.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
                >
                  {searchResults.map((result, index) => (
                    <button
                      key={index}
                      onClick={() => handleSearchResultClick(result.href)}
                      className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors text-left"
                    >
                      {result.type === 'tracking' ? (
                        <Navigation className="w-4 h-4 text-blue-500" />
                      ) : (
                        <Zap className="w-4 h-4 text-purple-500" />
                      )}
                      <span className="text-sm text-gray-900 dark:text-white">{result.text}</span>
                    </button>
                  ))}
                </motion.div>
              )}
              
              {/* Searching indicator */}
              {isSearching && (
                <div className="mt-2 text-center text-xs text-gray-400">
                  Mencari...
                </div>
              )}
              
              {/* No results */}
              {!isSearching && searchQuery && searchResults.length === 0 && (
                <div className="mt-2 text-center text-xs text-gray-400">
                  Ketik kode resi untuk melacak paket
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Actions Panel */}
        <AnimatePresence>
          {showQuickActions && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-16 right-4 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
            >
              <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white">
                <h4 className="font-semibold text-sm">Aksi Cepat</h4>
                <p className="text-xs opacity-90">Akses fitur favoritmu</p>
              </div>
              <div className="p-2">
                {quickActions.map((action) => (
                  <motion.button
                    key={action.id}
                    whileHover={{ x: 5 }}
                    onClick={() => {
                      router.push(action.href)
                      setShowQuickActions(false)
                    }}
                    className="w-full flex items-center gap-3 p-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${action.color} flex items-center justify-center`}>
                      <action.icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{action.label}</p>
                      <p className="text-xs text-gray-500">{action.description}</p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Enhanced Side Menu */}
      <AnimatePresence>
        {showSideMenu && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
              onClick={() => setShowSideMenu(false)}
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'spring', damping: 30, stiffness: 200 }}
              className="fixed top-0 left-0 bottom-0 w-80 bg-white dark:bg-slate-900 z-50 shadow-2xl overflow-y-auto"
            >
              <div className="p-6">
                {/* Header with close button */}
                <div className="flex items-center justify-between mb-6">
                  <motion.div 
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-cyan-400 rounded-2xl flex items-center justify-center shadow-xl">
                      <Send className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-lg">KirimCepat</h3>
                      <p className="text-xs text-gray-500">v2.0.0 • Pelanggan Setia</p>
                    </div>
                  </motion.div>
                  <motion.button
                    whileHover={{ rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setShowSideMenu(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>

                {/* Enhanced Profile Card with Stats */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="p-5 bg-gradient-to-br from-blue-600 to-cyan-400 rounded-2xl mb-6 text-white relative overflow-hidden"
                >
                  {/* Background Pattern */}
                  <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
                  
                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-16 h-16 bg-white/20 backdrop-blur rounded-xl flex items-center justify-center text-white text-2xl font-bold border-2 border-white/30">
                        {session?.user?.name?.charAt(0) || 'U'}
                      </div>
                      <div>
                        <p className="font-semibold text-lg">{session?.user?.name || 'Pelanggan'}</p>
                        <p className="text-sm text-white/80">{session?.user?.email}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs px-2 py-1 bg-white/20 rounded-full flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" />
                            Terverifikasi
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* User Stats */}
                    <div className="grid grid-cols-3 gap-2 mt-4">
                      <div className="text-center">
                        <div className="text-xl font-bold">{totalDeliveries}</div>
                        <div className="text-[10px] text-white/80">Pengiriman</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold">{userPoints}</div>
                        <div className="text-[10px] text-white/80">Poin</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold">{completedDeliveries}</div>
                        <div className="text-[10px] text-white/80">Selesai</div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-xs text-green-600 dark:text-green-400">Paket Aktif</span>
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">{activeDeliveries}</span>
                  </div>
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-blue-500" />
                      <span className="text-xs text-blue-600 dark:text-blue-400">Dalam Perjalanan</span>
                    </div>
                    <span className="text-xl font-bold text-gray-900 dark:text-white">{activeDeliveries}</span>
                  </div>
                </div>

                {/* Main Menu with categories */}
                <div className="space-y-6">
                  {/* Utama */}
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">Utama</p>
                    <nav className="space-y-1">
                      <MenuLink href="/dashboard" icon={Home} label="Beranda" active={pathname === '/dashboard'} />
                      <MenuLink href="/deliveries/create" icon={Send} label="Kirim Paket" active={pathname === '/deliveries/create'} />
                      <MenuLink href="/tracking" icon={Navigation} label="Lacak Paket" active={pathname === '/tracking'} />
                      <MenuLink href="/deliveries" icon={Package} label="Riwayat Pengiriman" active={pathname === '/deliveries'} badge={totalDeliveries > 0 ? totalDeliveries.toString() : undefined} />
                    </nav>
                  </div>

                  {/* Layanan */}
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">Layanan</p>
                    <nav className="space-y-1">
                      <MenuLink href="/rates" icon={TrendingUp} label="Cek Tarif" />
                      <MenuLink href="/pickup" icon={Truck} label="Jemput Paket" />
                      <MenuLink href="/locations" icon={MapPin} label="Lokasi Kami" />
                      <MenuLink href="/rewards" icon={Award} label="Poin & Reward" badge={userPoints.toString()} />
                    </nav>
                  </div>

                  {/* Lainnya */}
                  <div>
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-3">Lainnya</p>
                    <nav className="space-y-1">
                      <MenuLink href="/profile" icon={User} label="Profil Saya" />
                      <MenuLink href="/settings" icon={Settings} label="Pengaturan" />
                      <MenuLink href="/help" icon={HelpCircle} label="Pusat Bantuan" />
                      <MenuLink href="/faq" icon={MessageCircle} label="FAQ" />
                      <MenuLink href="/contact" icon={Phone} label="Hubungi Kami" />
                    </nav>
                  </div>
                </div>

                {/* Promo Banner */}
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  className="mt-6 p-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl cursor-pointer"
                  onClick={() => router.push('/promo')}
                >
                  <div className="flex items-center gap-3">
                    <Gift className="w-8 h-8 text-white" />
                    <div>
                      <p className="text-white font-semibold">Promo Spesial!</p>
                      <p className="text-white/80 text-xs">Diskon 20% untuk pengiriman pertama</p>
                    </div>
                  </div>
                </motion.div>

                {/* Enhanced Logout Button */}
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={async () => {
                    setIsLoggingOut(true)
                    await signOut({ callbackUrl: '/' })
                  }}
                  disabled={isLoggingOut}
                  className="mt-6 w-full flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 transition-all disabled:opacity-50 shadow-lg"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="font-semibold">{isLoggingOut ? 'Keluar...' : 'Logout'}</span>
                </motion.button>

                {/* App Version */}
                <p className="text-center text-xs text-gray-400 mt-4">
                  Versi 2.0.0 • © 2024 KirimCepat
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content with improved spacing */}
      <main className={`pt-20 min-h-screen pb-4 transition-all duration-300 ${showSearch ? 'pt-32' : ''}`}>
        <div className="px-4 max-w-7xl mx-auto">
          {/* Breadcrumb for better navigation */}
          {pathname !== '/dashboard' && (
            <div className="mb-4 text-sm text-gray-500">
              <Link href="/dashboard" className="hover:text-blue-500">Home</Link>
              <span className="mx-2">/</span>
              <span className="text-gray-900 dark:text-white font-medium">
                {pathname.split('/').pop()?.replace(/-/g, ' ') || ''}
              </span>
            </div>
          )}
          
          {/* Page content with animation */}
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </div>
      </main>

      {/* Enhanced Bottom Navigation with glassmorphism */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-t border-gray-200 dark:border-gray-800 shadow-[0_-8px_30px_rgba(0,0,0,0.12)] z-40 safe-bottom">
        <div className="flex items-center justify-around h-16 px-2 relative">
          {bottomNavItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
            
            if (item.isSpecial) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex flex-col items-center justify-center relative -top-5"
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 17 }}
                    className={`w-14 h-14 rounded-full bg-gradient-to-r from-blue-600 to-cyan-400 flex items-center justify-center shadow-xl border-4 border-white dark:border-slate-900 ${
                      isActive ? 'ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900' : ''
                    }`}
                  >
                    <item.icon className="w-6 h-6 text-white" />
                  </motion.div>
                  <span className={`text-[10px] mt-1 font-medium ${
                    isActive ? 'text-blue-600 dark:text-blue-400' : 'text-gray-500'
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
                className="flex flex-col items-center justify-center flex-1 h-full relative group"
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative"
                >
                  <item.icon className={`w-5 h-5 transition-all ${
                    isActive 
                      ? 'text-blue-600 dark:text-blue-400' 
                      : 'text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-300'
                  }`} />
                  {item.badge && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-900" />
                  )}
                </motion.div>
                <span className={`text-[10px] mt-1 font-medium transition-all ${
                  isActive 
                    ? 'text-blue-600 dark:text-blue-400 scale-105' 
                    : 'text-gray-500 group-hover:text-gray-700 dark:text-gray-400 dark:group-hover:text-gray-300'
                }`}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute -top-1 w-8 h-0.5 bg-gradient-to-r from-blue-600 to-cyan-400 rounded-t-full"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Floating Action Button for quick actions (optional) */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed right-4 bottom-20 w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-400 rounded-full flex items-center justify-center shadow-xl lg:hidden z-30"
        onClick={() => setShowQuickActions(!showQuickActions)}
      >
        <Zap className="w-5 h-5 text-white" />
      </motion.button>

      {/* Scroll to top button (appears after scrolling) */}
      <ScrollToTop />
    </div>
  )
}

// Helper component for menu links
const MenuLink = ({ 
  href, 
  icon: Icon, 
  label, 
  active = false,
  badge 
}: { 
  href: string
  icon: any
  label: string
  active?: boolean
  badge?: string
}) => (
  <Link href={href}>
    <motion.div
      whileHover={{ x: 5 }}
      className={`flex items-center justify-between p-3 rounded-xl transition-all ${
        active 
          ? 'bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 text-blue-600 dark:text-blue-400' 
          : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className={`w-5 h-5 ${active ? 'text-blue-600' : ''}`} />
        <span className="text-sm font-medium">{label}</span>
      </div>
      {badge && (
        <span className={`text-xs px-2 py-1 rounded-full ${
          active 
            ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' 
            : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
        }`}>
          {badge}
        </span>
      )}
    </motion.div>
  </Link>
)

// Scroll to top button component
const ScrollToTop = () => {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const toggleVisibility = () => {
      if (window.pageYOffset > 300) {
        setIsVisible(true)
      } else {
        setIsVisible(false)
      }
    }

    window.addEventListener('scroll', toggleVisibility)
    return () => window.removeEventListener('scroll', toggleVisibility)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.5 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={scrollToTop}
          className="fixed left-4 bottom-20 w-10 h-10 bg-white dark:bg-slate-800 rounded-full shadow-lg flex items-center justify-center z-30 border border-gray-200 dark:border-gray-700"
        >
          <ChevronDown className="w-5 h-5 rotate-180 text-gray-700 dark:text-gray-300" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}