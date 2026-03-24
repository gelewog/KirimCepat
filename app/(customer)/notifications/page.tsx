'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Toaster, toast } from 'react-hot-toast'
import { 
  ChevronLeft,
  Package,
  Truck,
  CheckCircle,
  AlertCircle,
  Info,
  Gift,
  RefreshCw,
  Trash2,
  BellOff,
  ChevronRight,
  Loader2
} from 'lucide-react'

interface Notification {
  id: number
  type: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
  data?: {
    deliveryId?: number
    trackingCode?: string
  }
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
  unreadCount?: number
}

const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'DELIVERY': return <Package className="w-5 h-5 text-blue-500" />
    case 'PICKUP': return <Truck className="w-5 h-5 text-green-500" />
    case 'SUCCESS': return <CheckCircle className="w-5 h-5 text-green-500" />
    case 'WARNING': return <AlertCircle className="w-5 h-5 text-orange-500" />
    case 'ERROR': return <AlertCircle className="w-5 h-5 text-red-500" />
    case 'PROMO': return <Gift className="w-5 h-5 text-purple-500" />
    default: return <Info className="w-5 h-5 text-gray-500" />
  }
}

const getNotificationBg = (type: string) => {
  switch (type) {
    case 'DELIVERY': return 'bg-blue-50 dark:bg-blue-900/20'
    case 'PICKUP': return 'bg-green-50 dark:bg-green-900/20'
    case 'SUCCESS': return 'bg-green-50 dark:bg-green-900/20'
    case 'WARNING': return 'bg-orange-50 dark:bg-orange-900/20'
    case 'ERROR': return 'bg-red-50 dark:bg-red-900/20'
    case 'PROMO': return 'bg-purple-50 dark:bg-purple-900/20'
    default: return 'bg-gray-50 dark:bg-gray-800'
  }
}

export default function NotificationsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  })
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const fetchNotifications = useCallback(async (page: number = 1) => {
    setLoading(true)
    try {
      const isReadFilter = filter === 'unread' ? 'true' : ''
      const response = await fetch(`/api/notifications?page=${page}&limit=20&isRead=${isReadFilter}`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch notifications')
      }
      
      const data = await response.json()
      setNotifications(data.notifications || [])
      setPagination(prev => ({
        ...prev,
        page: data.pagination?.page || 1,
        limit: data.pagination?.limit || 20,
        total: data.pagination?.total || 0,
        totalPages: data.pagination?.totalPages || 0,
        unreadCount: data.pagination?.unreadCount || 0
      }))
    } catch (error) {
      console.error('Error fetching notifications:', error)
      toast.error('Gagal memuat notifikasi. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchNotifications(1)
    }
  }, [status, fetchNotifications])

  const markAsRead = async (id: number) => {
    if (actionLoading !== null) return
    
    setActionLoading(id)
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds: [id],
          action: 'markRead'
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to mark as read')
      }
      
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, isRead: true } : n)
      )
      setPagination(prev => ({
        ...prev,
        unreadCount: Math.max(0, (prev.unreadCount || 1) - 1)
      }))
    } catch (error) {
      console.error('Error marking notification as read:', error)
      toast.error('Gagal menandai sudah dibaca')
    } finally {
      setActionLoading(null)
    }
  }

  const markAllAsRead = async () => {
    if (actionLoading !== null) return
    if (unreadCount === 0) return
    
    setActionLoading(-1)
    try {
      const allIds = notifications.map(n => n.id)
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds: allIds,
          action: 'markRead'
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to mark all as read')
      }
      
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })))
      setPagination(prev => ({
        ...prev,
        unreadCount: 0
      }))
      toast.success('Semua notifikasi telah ditandai dibaca')
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
      toast.error('Gagal menandai semua sudah dibaca')
    } finally {
      setActionLoading(null)
    }
  }

  const deleteNotification = async (id: number) => {
    if (actionLoading !== null) return
    
    const confirmed = confirm('Yakin ingin menghapus notifikasi ini?')
    if (!confirmed) return
    
    setActionLoading(id)
    try {
      const response = await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds: [id],
          action: 'delete'
        })
      })
      
      if (!response.ok) {
        throw new Error('Failed to delete notification')
      }
      
      const wasUnread = notifications.find(n => n.id === id)?.isRead === false
      setNotifications(prev => prev.filter(n => n.id !== id))
      setPagination(prev => ({
        ...prev,
        total: prev.total - 1,
        unreadCount: wasUnread ? Math.max(0, (prev.unreadCount || 1) - 1) : prev.unreadCount
      }))
      toast.success('Notifikasi dihapus')
    } catch (error) {
      console.error('Error deleting notification:', error)
      toast.error('Gagal menghapus notifikasi')
    } finally {
      setActionLoading(null)
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    // Mark as read when clicked
    if (!notification.isRead) {
      markAsRead(notification.id)
    }
    
    // Navigate to delivery detail if available
    if (notification.data?.deliveryId) {
      router.push(`/deliveries/${notification.data.deliveryId}`)
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchNotifications(newPage)
    }
  }

  const filteredNotifications = useMemo(() => {
    return notifications
  }, [notifications])

  const unreadCount = useMemo(() => {
    return pagination.unreadCount ?? notifications.filter(n => !n.isRead).length
  }, [pagination.unreadCount, notifications])

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Notifikasi</h1>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-xs rounded-full">
                {unreadCount}
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              disabled={actionLoading !== null}
              className="text-sm text-blue-500 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {actionLoading === -1 ? (
                <span className="flex items-center gap-1">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Memproses...
                </span>
              ) : (
                'Tandai semua dibaca'
              )}
            </button>
          )}
        </div>
      </div>

      {/* Filter */}
      <div className="px-4 py-3">
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button
            onClick={() => {
              setFilter('all')
              fetchNotifications(1)
            }}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'all' 
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => {
              setFilter('unread')
              fetchNotifications(1)
            }}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'unread' 
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Belum Dibaca
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="px-4 space-y-2">
        {loading ? (
          <div className="flex justify-center py-8">
            <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : filteredNotifications.length > 0 ? (
          <>
            {filteredNotifications.map((notification, index) => (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`${
                  notification.isRead ? 'opacity-60' : ''
                }`}
              >
                <div 
                  onClick={() => handleNotificationClick(notification)}
                  className={`${getNotificationBg(notification.type)} rounded-xl p-4 flex gap-3 cursor-pointer`}
                >
                  <div className="flex-shrink-0 mt-0.5">
                    {actionLoading === notification.id ? (
                      <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
                    ) : (
                      getNotificationIcon(notification.type)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium text-gray-900 dark:text-white text-sm">
                        {notification.title}
                      </h3>
                      {!notification.isRead && (
                        <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-1.5" />
                      )}
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                      {notification.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(notification.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deleteNotification(notification.id)
                    }}
                    disabled={actionLoading !== null}
                    className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50"
                  >
                    {actionLoading === notification.id ? (
                      <Loader2 className="w-4 h-4 text-gray-400 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </motion.div>
            ))}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between py-4 mt-4">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Sebelumnya
                </button>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Halaman {pagination.page} dari {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="flex items-center gap-1 px-3 py-2 text-sm text-gray-600 dark:text-gray-400 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                >
                  Selanjutnya
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <BellOff className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 mb-2">
              {filter === 'unread' ? 'Tidak ada notifikasi yang belum dibaca' : 'Tidak ada notifikasi'}
            </p>
            <button
              onClick={() => fetchNotifications(1)}
              className="text-sm text-blue-500 font-medium hover:underline"
            >
              Refresh untuk memperbarui
            </button>
          </div>
        )}
      </div>
    </div>
    </>
  )
}
