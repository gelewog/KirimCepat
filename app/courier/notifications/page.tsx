'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  Bell,
  Package,
  Truck,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  DollarSign,
  AlertCircle,
  Info,
  ChevronRight,
  Search,
  Filter,
  Trash2,
  CheckCheck,
  RefreshCw,
  Settings,
  Trash,
  Archive,
  Loader2
} from 'lucide-react'

interface Notification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
  type: 'job' | 'payment' | 'system' | 'message' | 'delivery' | 'earnings'
  data?: {
    deliveryId?: string
    jobId?: string
  }
}

// Mock notifications
const mockNotifications: Notification[] = [] // Using real API data

// Helper function to convert API notification type to frontend format
function mapNotificationType(type: string): string {
  const typeMap: Record<string, string> = {
    'JOB': 'job',
    'DELIVERY': 'delivery',
    'PAYMENT': 'payment',
    'EARNINGS': 'earnings',
    'RATING': 'message',
    'SYSTEM': 'system',
    'GENERAL': 'system'
  }
  return typeMap[type] || 'system'
}

// Helper function to get relative time
function getRelativeTime(date: Date): string {
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) {
    return 'Baru saja'
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes} menit yang lalu`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours} jam yang lalu`
  } else if (diffInSeconds < 172800) {
    return 'Kemarin'
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days} hari yang lalu`
  } else {
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
  }
}

export default function NotificationsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFilter, setSelectedFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Fetch notifications from API
  const fetchNotifications = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await fetch(`/api/courier/notifications?type=${selectedFilter === 'all' ? '' : selectedFilter}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch notifications')
      }
      
      const data = await response.json()
      
      if (data.notifications && Array.isArray(data.notifications)) {
        // Transform API data to frontend format
        const transformedNotifications: Notification[] = data.notifications.map((notif: any) => ({
          id: notif.id.toString(),
          title: notif.title,
          message: notif.body || notif.message,
          time: getRelativeTime(new Date(notif.createdAt)),
          read: notif.isRead,
          type: mapNotificationType(notif.type),
          data: notif.data ? (typeof notif.data === 'string' ? JSON.parse(notif.data) : notif.data) : undefined
        }))
        setNotifications(transformedNotifications)
      }
    } catch (err) {
      console.error('Error fetching notifications:', err)
      setError('Gagal memuat notifikasi')
    } finally {
      setLoading(false)
    }
  }

  // Fetch on mount and when filter changes
  useEffect(() => {
    if (status === 'authenticated') {
      fetchNotifications()
    }
  }, [status, selectedFilter])

  const filterOptions = [
    { value: 'all', label: 'Semua', icon: Bell },
    { value: 'job', label: 'Job Baru', icon: Package },
    { value: 'delivery', label: 'Pengiriman', icon: Truck },
    { value: 'payment', label: 'Pembayaran', icon: DollarSign },
    { value: 'system', label: 'Sistem', icon: AlertCircle },
  ]

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'job':
        return { icon: Package, bg: 'bg-blue-100 dark:bg-blue-900/20', color: 'text-blue-600 dark:text-blue-400' }
      case 'delivery':
        return { icon: Truck, bg: 'bg-purple-100 dark:bg-purple-900/20', color: 'text-purple-600 dark:text-purple-400' }
      case 'payment':
        return { icon: DollarSign, bg: 'bg-green-100 dark:bg-green-900/20', color: 'text-green-600 dark:text-green-400' }
      case 'earnings':
        return { icon: DollarSign, bg: 'bg-yellow-100 dark:bg-yellow-900/20', color: 'text-yellow-600 dark:text-yellow-400' }
      case 'system':
        return { icon: AlertCircle, bg: 'bg-orange-100 dark:bg-orange-900/20', color: 'text-orange-600 dark:text-orange-400' }
      default:
        return { icon: Info, bg: 'bg-gray-100 dark:bg-gray-800', color: 'text-gray-600 dark:text-gray-400' }
    }
  }

  const filteredNotifications = notifications.filter(notif => {
    const matchesSearch = 
      notif.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      notif.message.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = selectedFilter === 'all' || notif.type === selectedFilter
    return matchesSearch && matchesFilter
  })

  const unreadCount = notifications.filter(n => !n.read).length

  const markAsRead = async (id: string) => {
    try {
      await fetch('/api/courier/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: [id], action: 'markRead' })
      })
      setNotifications(prev => prev.map(n => 
        n.id === id ? { ...n, read: true } : n
      ))
    } catch (err) {
      console.error('Error marking notification as read:', err)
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
    } catch (err) {
      console.error('Error marking all notifications as read:', err)
    }
  }

  const deleteNotification = async (id: string) => {
    try {
      await fetch('/api/courier/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notificationIds: [id], action: 'delete' })
      })
      setNotifications(prev => prev.filter(n => n.id !== id))
    } catch (err) {
      console.error('Error deleting notification:', err)
    }
  }

  const clearAll = async () => {
    if (confirm('Hapus semua notifikasi?')) {
      try {
        const allIds = notifications.map(n => n.id)
        await fetch('/api/courier/notifications', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ notificationIds: allIds, action: 'delete' })
        })
        setNotifications([])
      } catch (err) {
        console.error('Error clearing notifications:', err)
      }
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id)
    if (notification.data?.deliveryId) {
      router.push(`/courier/jobs/${notification.data.deliveryId}`)
    } else if (notification.data?.jobId) {
      router.push(`/courier/jobs/${notification.data.jobId}`)
    }
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">Notifikasi</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {unreadCount} belum dibaca
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={markAllAsRead}
            className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
            title="Tandai semua dibaca"
          >
            <CheckCheck className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
          <button
            onClick={clearAll}
            className="p-2 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
            title="Hapus semua"
          >
            <Trash className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari notifikasi..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {filterOptions.map((option) => {
          const Icon = option.icon
          const isActive = selectedFilter === option.value
          return (
            <button
              key={option.value}
              onClick={() => setSelectedFilter(option.value)}
              className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all flex items-center gap-1 ${
                isActive
                  ? 'bg-blue-500 text-white shadow-lg'
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {option.label}
            </button>
          )
        })}
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {loading ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <Loader2 className="w-8 h-8 text-blue-500 mx-auto mb-4 animate-spin" />
            <p className="text-gray-900 dark:text-white font-medium">Memuat notifikasi...</p>
          </motion.div>
        ) : error ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <AlertCircle className="w-8 h-8 text-red-500 mx-auto mb-4" />
            <p className="text-gray-900 dark:text-white font-medium">{error}</p>
            <button
              onClick={fetchNotifications}
              className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm"
            >
              Coba Lagi
            </button>
          </motion.div>
        ) : filteredNotifications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-xl p-8 text-center shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Bell className="w-8 h-8 text-gray-400 dark:text-gray-500" />
            </div>
            <p className="text-gray-900 dark:text-white font-medium">Tidak ada notifikasi</p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {searchQuery ? 'Tidak ada hasil yang cocok' : 'Notifikasi akan muncul di sini'}
            </p>
          </motion.div>
        ) : (
          filteredNotifications.map((notification, index) => {
            const { icon: Icon, bg, color } = getNotificationIcon(notification.type)
            return (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => handleNotificationClick(notification)}
                className={`bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border cursor-pointer transition-all hover:shadow-md ${
                  notification.read 
                    ? 'border-gray-100 dark:border-gray-700' 
                    : 'border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-900/10'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 dark:text-white text-sm">
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                          {notification.message}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                          {notification.time}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            deleteNotification(notification.id)
                          }}
                          className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4 text-gray-400" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
      </div>

      {/* Load More */}
      {filteredNotifications.length > 0 && (
        <div className="text-center pt-4">
          <button className="px-6 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 dark:text-gray-300">
            Muat Lebih Banyak
          </button>
        </div>
      )}
    </div>
  )
}
