'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { useVirtualizer } from '@tanstack/react-virtual'
import { debounce } from 'lodash'
import { 
  Bell, 
  Search, 
  Filter, 
  Check, 
  CheckCheck, 
  Trash2, 
  ChevronLeft,
  ChevronRight,
  X,
  AlertCircle,
  Info,
  CheckCircle,
  AlertTriangle,
  MessageSquare,
  RefreshCw,
  Eye,
  EyeOff,
  Clock,
  Star,
  StarOff,
  Download,
  Settings,
  MoreVertical,
  Pin,
  PinOff,
  Volume2,
  VolumeX,
  Calendar,
  TrendingUp,
  Users,
  Globe,
  Zap,
  Shield,
  Gift,
  Briefcase,
  Award,
  Layers,
  Sliders,
  Maximize2,
  Minimize2,
  Bookmark,
  BookmarkCheck,
  BellOff,
  BellRing,
  Mail,
  MailOpen,
  Inbox,
  Archive,
  ArchiveX,
  Tag,
  Tags,
  Folder,
  FolderOpen,
  Flag,
  FlagOff,
  ThumbsUp,
  ThumbsDown,
  Share2,
  Printer,
  FileText,
  FileSpreadsheet,
  FilePdf,
  Grid3x3,
  List,
  LayoutGrid,
  LayoutList,
  PanelLeft,
  PanelRight,
  PanelTop,
  PanelBottom,
  GripHorizontal,
  GripVertical,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize,
  Minimize,
  Fullscreen,
  FullscreenExit,
  Sun,
  Moon,
  Monitor,
  Palette,
  Brush,
  Droplet,
  Sparkles,
  Stars,
  Rocket,
  ZapOff,
  Wind,
  Waves,
  Mountain,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudSun,
  CloudMoon,
  Sunrise,
  Sunset,
  Rainbow,
  Tornado,
  Hurricane,
  Thermometer,
  Droplets,
  Wind as WindIcon,
  Compass,
  Map,
  MapPin,
  Navigation,
  Route,
  Locate,
  LocateFixed,
  LocateOff,
  Crosshair,
  Target,
  Bullseye,
  Circle,
  CircleDot,
  CircleDashed,
  CircleDotDashed,
  Square,
  SquareStack,
  Rows,
  Columns,
  Table,
  Table2,
  TableProperties,
  TableCellsMerge,
  TableCellsSplit,
  TableRowsSplit,
  TableColumnsSplit,
  PanelTopClose,
  PanelTopOpen,
  PanelBottomClose,
  PanelBottomOpen,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Columns2,
  Columns3,
  Columns4,
  Rows2,
  Rows3,
  Rows4,
  Grid2x2,
  Grid3x3,
  Grid,
  Grid2x2Check,
  Grid2x2X,
  Grid3x3,
  Grid3x3Check,
  Grid3x3X,
  Minus
} from 'lucide-react'

// Types & Interfaces
interface Notification {
  id: number
  userId: number
  title: string
  body: string
  data: string | null
  type: 'SYSTEM' | 'JOB' | 'PROMO' | 'GENERAL' | 'ALERT' | 'UPDATE' | 'REMINDER'
  priority: 'HIGH' | 'MEDIUM' | 'LOW'
  isRead: boolean
  isDeleted: boolean
  isStarred: boolean
  isPinned: boolean
  isSnoozed: boolean
  snoozeUntil: string | null
  isArchived: boolean
  category: string
  tags: string[]
  actions: NotificationAction[]
  attachments: NotificationAttachment[]
  metadata: NotificationMetadata
  createdAt: string
  updatedAt: string
  readAt: string | null
  expiresAt: string | null
  source: string
  sourceIcon: string
  sourceUrl: string | null
}

interface NotificationAction {
  id: string
  label: string
  icon: string
  action: string
  url: string | null
  primary: boolean
}

interface NotificationAttachment {
  id: string
  name: string
  type: string
  size: number
  url: string
}

interface NotificationMetadata {
  ip: string | null
  userAgent: string | null
  location: string | null
  device: string | null
  browser: string | null
  os: string | null
  appVersion: string | null
}

interface NotificationGroup {
  date: string
  label: string
  notifications: Notification[]
}

interface PaginationData {
  total: number
  page: number
  limit: number
  totalPages: number
  unreadCount: number
  starredCount: number
  pinnedCount: number
  archivedCount: number
}

interface FilterOptions {
  types: string[]
  priorities: string[]
  categories: string[]
  tags: string[]
  sources: string[]
  dateFrom: string | null
  dateTo: string | null
  isRead: boolean | null
  isStarred: boolean | null
  isPinned: boolean | null
  isArchived: boolean | null
  hasAttachments: boolean | null
  hasActions: boolean | null
  searchQuery: string
}

interface ViewSettings {
  layout: 'list' | 'grid' | 'compact' | 'detailed'
  density: 'comfortable' | 'compact' | 'spacious'
  grouping: 'date' | 'type' | 'priority' | 'category' | 'source' | 'none'
  sorting: 'newest' | 'oldest' | 'priority' | 'type' | 'source'
  theme: 'light' | 'dark' | 'system' | 'custom'
  accentColor: string
  fontSize: 'small' | 'medium' | 'large'
  animations: boolean
  sounds: boolean
  haptics: boolean
  autoRefresh: boolean
  refreshInterval: number
}

interface QuickAction {
  id: string
  label: string
  icon: any
  action: string
  shortcut: string
  color: string
}

const NOTIFICATION_TYPES = [
  { id: 'all', label: 'Semua', icon: Bell, color: 'gray' },
  { id: 'SYSTEM', label: 'Sistem', icon: Shield, color: 'red' },
  { id: 'JOB', label: 'Pekerjaan', icon: Briefcase, color: 'green' },
  { id: 'PROMO', label: 'Promosi', icon: Gift, color: 'purple' },
  { id: 'GENERAL', label: 'Umum', icon: Globe, color: 'blue' },
  { id: 'ALERT', label: 'Peringatan', icon: AlertTriangle, color: 'orange' },
  { id: 'UPDATE', label: 'Pembaruan', icon: Zap, color: 'yellow' },
  { id: 'REMINDER', label: 'Pengingat', icon: Clock, color: 'cyan' }
]

const PRIORITY_LEVELS = [
  { id: 'all', label: 'Semua Prioritas', icon: Layers },
  { id: 'HIGH', label: 'Tinggi', icon: ArrowUp, color: 'red' },
  { id: 'MEDIUM', label: 'Sedang', icon: Minus, color: 'yellow' },
  { id: 'LOW', label: 'Rendah', icon: ArrowDown, color: 'green' }
]

const QUICK_ACTIONS: QuickAction[] = [
  { id: 'markRead', label: 'Tandai Dibaca', icon: Check, action: 'markRead', shortcut: '⌘+D', color: 'indigo' },
  { id: 'markUnread', label: 'Tandai Belum', icon: Eye, action: 'markUnread', shortcut: '⌘+U', color: 'gray' },
  { id: 'star', label: 'Bintangi', icon: Star, action: 'star', shortcut: '⌘+S', color: 'yellow' },
  { id: 'pin', label: 'Sematkan', icon: Pin, action: 'pin', shortcut: '⌘+P', color: 'blue' },
  { id: 'archive', label: 'Arsipkan', icon: Archive, action: 'archive', shortcut: '⌘+A', color: 'green' },
  { id: 'snooze', label: 'Tunda', icon: Clock, action: 'snooze', shortcut: '⌘+Z', color: 'orange' },
  { id: 'delete', label: 'Hapus', icon: Trash2, action: 'delete', shortcut: '⌘+Del', color: 'red' }
]

const VIEW_LAYOUTS = [
  { id: 'list', icon: LayoutList, label: 'List' },
  { id: 'grid', icon: LayoutGrid, label: 'Grid' },
  { id: 'compact', icon: Grid2x2, label: 'Compact' },
  { id: 'detailed', icon: Table, label: 'Detail' }
]

const THEME_OPTIONS = [
  { id: 'light', icon: Sun, label: 'Terang' },
  { id: 'dark', icon: Moon, label: 'Gelap' },
  { id: 'system', icon: Monitor, label: 'Sistem' }
]

const ACCENT_COLORS = [
  { id: 'indigo', color: '#4f46e5', label: 'Indigo' },
  { id: 'blue', color: '#3b82f6', label: 'Biru' },
  { id: 'green', color: '#22c55e', label: 'Hijau' },
  { id: 'red', color: '#ef4444', label: 'Merah' },
  { id: 'purple', color: '#a855f7', label: 'Ungu' },
  { id: 'orange', color: '#f97316', label: 'Oranye' }
]

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const queryClient = useQueryClient()
  const parentRef = useRef<HTMLDivElement>(null)
  
  // State Management
  const [filters, setFilters] = useState<FilterOptions>({
    types: [],
    priorities: [],
    categories: [],
    tags: [],
    sources: [],
    dateFrom: null,
    dateTo: null,
    isRead: null,
    isStarred: null,
    isPinned: null,
    isArchived: null,
    hasAttachments: null,
    hasActions: null,
    searchQuery: ''
  })
  
  const [viewSettings, setViewSettings] = useState<ViewSettings>({
    layout: 'list',
    density: 'comfortable',
    grouping: 'date',
    sorting: 'newest',
    theme: 'system',
    accentColor: 'indigo',
    fontSize: 'medium',
    animations: true,
    sounds: true,
    haptics: true,
    autoRefresh: true,
    refreshInterval: 30000
  })
  
  const [selectedNotifications, setSelectedNotifications] = useState<Set<number>>(new Set())
  const [showDetail, setShowDetail] = useState<Notification | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showQuickActions, setShowQuickActions] = useState(false)
  const [showSnoozePicker, setShowSnoozePicker] = useState(false)
  const [actionLoading, setActionLoading] = useState<Set<string>>(new Set())
  const [fullscreen, setFullscreen] = useState(false)
  const [searchHistory, setSearchHistory] = useState<string[]>([])
  
  // Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey) {
        switch(e.key) {
          case 'd':
            e.preventDefault()
            handleBulkAction('markRead')
            break
          case 'u':
            e.preventDefault()
            handleBulkAction('markUnread')
            break
          case 's':
            e.preventDefault()
            handleBulkAction('star')
            break
          case 'p':
            e.preventDefault()
            handleBulkAction('pin')
            break
          case 'a':
            e.preventDefault()
            handleBulkAction('archive')
            break
          case 'z':
            e.preventDefault()
            setShowSnoozePicker(true)
            break
          case 'f':
            e.preventDefault()
            setShowFilters(!showFilters)
            break
          case 'k':
            e.preventDefault()
            setShowSettings(!showSettings)
            break
          case 'l':
            e.preventDefault()
            toggleSelectAll()
            break
          case 'Escape':
            setSelectedNotifications(new Set())
            setShowDetail(null)
            break
        }
      }
    }
    
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedNotifications, showFilters, showSettings])
  
  // Infinite Query for Notifications
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isLoading
  } = useInfiniteQuery({
    queryKey: ['notifications', filters, viewSettings.sorting],
    queryFn: async ({ pageParam = 1 }) => {
      const params = new URLSearchParams({
        page: pageParam.toString(),
        limit: '50',
        sortBy: viewSettings.sorting,
        ...filters
      })
      
      const response = await fetch(`/api/notifications?${params}`)
      const data = await response.json()
      
      return {
        notifications: data.notifications,
        pagination: data.pagination,
        groups: groupNotifications(data.notifications)
      }
    },
    getNextPageParam: (lastPage) => lastPage.pagination.nextPage,
    initialPageParam: 1,
    staleTime: 30000
  })
  
  // Virtualizer for large lists
  const allNotifications = useMemo(() => {
    return data?.pages.flatMap(page => page.notifications) ?? []
  }, [data])
  
  const rowVirtualizer = useVirtualizer({
    count: allNotifications.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => viewSettings.density === 'compact' ? 60 : 100,
    overscan: 5
  })
  
  // Group notifications by date
  const groupNotifications = (notifications: Notification[]): NotificationGroup[] => {
    const groups: { [key: string]: Notification[] } = {}
    
    notifications.forEach(notification => {
      const date = new Date(notification.createdAt).toDateString()
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(notification)
    })
    
    return Object.entries(groups).map(([date, notifications]) => ({
      date,
      label: formatGroupLabel(date),
      notifications
    }))
  }
  
  const formatGroupLabel = (dateString: string): string => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)
    
    if (date.toDateString() === today.toDateString()) {
      return 'Hari Ini'
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Kemarin'
    } else {
      return date.toLocaleDateString('id-ID', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
      })
    }
  }
  
  // Handlers
  const handleSearch = debounce((query: string) => {
    setFilters(prev => ({ ...prev, searchQuery: query }))
    if (query && !searchHistory.includes(query)) {
      setSearchHistory(prev => [query, ...prev].slice(0, 10))
    }
  }, 500)
  
  const handleBulkAction = async (action: string, options?: any) => {
    if (selectedNotifications.size === 0) return
    
    setActionLoading(prev => new Set(prev).add(action))
    
    try {
      const response = await fetch('/api/notifications/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notificationIds: Array.from(selectedNotifications),
          action,
          options
        })
      })
      
      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ['notifications'] })
        setSelectedNotifications(new Set())
        
        // Show success toast
        toast.success(`${selectedNotifications.size} notifikasi berhasil di${action}`)
      }
    } catch (error) {
      toast.error(`Gagal melakukan aksi: ${error}`)
    } finally {
      setActionLoading(prev => {
        const next = new Set(prev)
        next.delete(action)
        return next
      })
    }
  }
  
  const toggleSelectAll = () => {
    if (selectedNotifications.size === allNotifications.length) {
      setSelectedNotifications(new Set())
    } else {
      setSelectedNotifications(new Set(allNotifications.map(n => n.id)))
    }
  }
  
  const toggleSelectOne = (id: number) => {
    setSelectedNotifications(prev => {
      const next = new Set(prev)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }
      return next
    })
  }
  
  const handleSnooze = async (duration: string) => {
    const snoozeUntil = new Date()
    switch(duration) {
      case '1h':
        snoozeUntil.setHours(snoozeUntil.getHours() + 1)
        break
      case '3h':
        snoozeUntil.setHours(snoozeUntil.getHours() + 3)
        break
      case '6h':
        snoozeUntil.setHours(snoozeUntil.getHours() + 6)
        break
      case '12h':
        snoozeUntil.setHours(snoozeUntil.getHours() + 12)
        break
      case '1d':
        snoozeUntil.setDate(snoozeUntil.getDate() + 1)
        break
      case '3d':
        snoozeUntil.setDate(snoozeUntil.getDate() + 3)
        break
      case '1w':
        snoozeUntil.setDate(snoozeUntil.getDate() + 7)
        break
      case 'custom':
        // Open custom date picker
        return
    }
    
    await handleBulkAction('snooze', { snoozeUntil: snoozeUntil.toISOString() })
    setShowSnoozePicker(false)
  }
  
  const handleExport = async (format: 'pdf' | 'excel' | 'csv') => {
    setActionLoading(prev => new Set(prev).add('export'))
    
    try {
      const response = await fetch('/api/notifications/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          format,
          filters,
          notificationIds: selectedNotifications.size ? Array.from(selectedNotifications) : undefined
        })
      })
      
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `notifications-${new Date().toISOString()}.${format}`
        a.click()
      }
    } catch (error) {
      toast.error('Gagal mengekspor notifikasi')
    } finally {
      setActionLoading(prev => {
        const next = new Set(prev)
        next.delete('export')
        return next
      })
    }
  }
  
  // Stats Cards
  const stats = useMemo(() => [
    {
      label: 'Total Notifikasi',
      value: data?.pages[0]?.pagination.total ?? 0,
      icon: Bell,
      color: 'indigo',
      trend: '+12%'
    },
    {
      label: 'Belum Dibaca',
      value: data?.pages[0]?.pagination.unreadCount ?? 0,
      icon: Mail,
      color: 'red',
      trend: '-5%'
    },
    {
      label: 'Berbintang',
      value: data?.pages[0]?.pagination.starredCount ?? 0,
      icon: Star,
      color: 'yellow',
      trend: '+8%'
    },
    {
      label: 'Disematkan',
      value: data?.pages[0]?.pagination.pinnedCount ?? 0,
      icon: Pin,
      color: 'green',
      trend: '+3%'
    },
    {
      label: 'Diarsipkan',
      value: data?.pages[0]?.pagination.archivedCount ?? 0,
      icon: Archive,
      color: 'gray',
      trend: '-2%'
    },
    {
      label: 'Klik Rate',
      value: '78%',
      icon: TrendingUp,
      color: 'purple',
      trend: '+15%'
    }
  ], [data])
  
  if (status === 'loading') {
    return <LoadingSkeleton />
  }
  
  return (
    <div className={`min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 
      dark:from-gray-900 dark:to-gray-800 transition-colors duration-300
      ${fullscreen ? 'fixed inset-0 z-50' : ''}`}
      style={{ '--accent-color': viewSettings.accentColor } as React.CSSProperties}
    >
      {/* Header dengan Glassmorphism */}
      <motion.div 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl 
          border-b border-gray-200/50 dark:border-gray-700/50"
      >
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                whileHover={{ scale: 1.1, rotate: 15 }}
                whileTap={{ scale: 0.9 }}
                className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 
                  rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30"
              >
                <Bell className="w-6 h-6 text-white" />
              </motion.div>
              
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 
                  to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                  Notifications
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Kelola notifikasi dengan cerdas dan efisien
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Quick Actions */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowQuickActions(!showQuickActions)}
                className="relative p-2.5 bg-white dark:bg-gray-800 rounded-xl 
                  border border-gray-200 dark:border-gray-700 shadow-sm
                  hover:shadow-md transition-all"
              >
                <Zap className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-500 
                  rounded-full text-[10px] text-white flex items-center justify-center">
                  ⌘
                </span>
              </motion.button>
              
              {/* Settings */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowSettings(!showSettings)}
                className="p-2.5 bg-white dark:bg-gray-800 rounded-xl 
                  border border-gray-200 dark:border-gray-700 shadow-sm
                  hover:shadow-md transition-all"
              >
                <Sliders className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              </motion.button>
              
              {/* Fullscreen */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setFullscreen(!fullscreen)}
                className="p-2.5 bg-white dark:bg-gray-800 rounded-xl 
                  border border-gray-200 dark:border-gray-700 shadow-sm
                  hover:shadow-md transition-all"
              >
                {fullscreen ? 
                  <Minimize2 className="w-5 h-5 text-gray-600 dark:text-gray-400" /> : 
                  <Maximize2 className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                }
              </motion.button>
              
              {/* Theme Toggle */}
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setViewSettings(prev => ({
                  ...prev,
                  theme: prev.theme === 'light' ? 'dark' : 'light'
                }))}
                className="p-2.5 bg-white dark:bg-gray-800 rounded-xl 
                  border border-gray-200 dark:border-gray-700 shadow-sm
                  hover:shadow-md transition-all"
              >
                {viewSettings.theme === 'light' ? 
                  <Moon className="w-5 h-5 text-gray-600" /> : 
                  <Sun className="w-5 h-5 text-gray-400" />
                }
              </motion.button>
            </div>
          </div>
          
          {/* Search Bar dengan Autocomplete */}
          <div className="mt-4 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari notifikasi (tekan '/' untuk fokus)"
              defaultValue={filters.searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === '/' && document.activeElement !== e.target) {
                  e.preventDefault()
                  e.currentTarget.focus()
                }
              }}
              className="w-full pl-12 pr-4 py-3.5 bg-white dark:bg-gray-800 
                border border-gray-200 dark:border-gray-700 rounded-2xl
                focus:ring-2 focus:ring-indigo-500 focus:border-transparent
                placeholder:text-gray-400 text-gray-900 dark:text-white
                shadow-sm transition-all"
            />
            
            {/* Search History */}
            {filters.searchQuery && searchHistory.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-full left-0 right-0 mt-2 bg-white 
                  dark:bg-gray-800 rounded-xl border border-gray-200 
                  dark:border-gray-700 shadow-lg overflow-hidden z-50"
              >
                {searchHistory.map((query, index) => (
                  <button
                    key={index}
                    onClick={() => handleSearch(query)}
                    className="w-full px-4 py-2 text-left hover:bg-gray-50 
                      dark:hover:bg-gray-700 flex items-center gap-2"
                  >
                    <Clock className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {query}
                    </span>
                  </button>
                ))}
              </motion.div>
            )}
          </div>
          
          {/* Stats Cards dengan Animasi */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -2, scale: 1.02 }}
                className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm
                  rounded-xl border border-gray-200 dark:border-gray-700 p-4
                  shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-${stat.color}-100 
                    dark:bg-${stat.color}-900/30 rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`w-5 h-5 text-${stat.color}-600 
                      dark:text-${stat.color}-400`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                      {stat.value}
                    </p>
                    <p className="text-xs text-gray-500">{stat.label}</p>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-1">
                  <TrendingUp className={`w-3 h-3 ${
                    stat.trend.startsWith('+') ? 'text-green-500' : 'text-red-500'
                  }`} />
                  <span className={`text-xs ${
                    stat.trend.startsWith('+') ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {stat.trend}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
      
      {/* Main Content dengan Split Layout */}
      <div className="flex h-[calc(100vh-280px)]">
        {/* Sidebar Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.aside
              initial={{ x: -300, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -300, opacity: 0 }}
              className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 
                dark:border-gray-700 overflow-y-auto"
            >
              <FilterPanel
                filters={filters}
                setFilters={setFilters}
                onClose={() => setShowFilters(false)}
              />
            </motion.aside>
          )}
        </AnimatePresence>
        
        {/* Notifications List */}
        <div className="flex-1 overflow-hidden flex flex-col">
          {/* Toolbar */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 
            dark:border-gray-700 p-4 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl
                  border transition-all ${
                    showFilters
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-600 dark:bg-indigo-900/20'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50 dark:border-gray-700'
                  }`}
              >
                <Filter className="w-4 h-4" />
                <span>Filter</span>
                {Object.values(filters).filter(Boolean).length > 0 && (
                  <span className="w-5 h-5 bg-indigo-500 text-white 
                    rounded-full text-xs flex items-center justify-center">
                    {Object.values(filters).filter(Boolean).length}
                  </span>
                )}
              </button>
              
              {/* View Layouts */}
              <div className="flex items-center gap-1 bg-gray-100 
                dark:bg-gray-700 rounded-lg p-1">
                {VIEW_LAYOUTS.map(layout => (
                  <button
                    key={layout.id}
                    onClick={() => setViewSettings(prev => ({ ...prev, layout: layout.id as any }))}
                    className={`p-2 rounded-lg transition-all ${
                      viewSettings.layout === layout.id
                        ? 'bg-white dark:bg-gray-600 shadow-sm text-indigo-600'
                        : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
                    }`}
                    title={layout.label}
                  >
                    <layout.icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
              
              {/* Density */}
              <select
                value={viewSettings.density}
                onChange={(e) => setViewSettings(prev => ({ 
                  ...prev, 
                  density: e.target.value as any 
                }))}
                className="px-3 py-2 bg-gray-100 dark:bg-gray-700 
                  border-0 rounded-lg text-sm text-gray-600 dark:text-gray-300
                  focus:ring-2 focus:ring-indigo-500"
              >
                <option value="comfortable">Comfortable</option>
                <option value="compact">Compact</option>
                <option value="spacious">Spacious</option>
              </select>
              
              {/* Grouping */}
              <select
                value={viewSettings.grouping}
                onChange={(e) => setViewSettings(prev => ({ 
                  ...prev, 
                  grouping: e.target.value as any 
                }))}
                className="px-3 py-2 bg-gray-100 dark:bg-gray-700 
                  border-0 rounded-lg text-sm text-gray-600 dark:text-gray-300
                  focus:ring-2 focus:ring-indigo-500"
              >
                <option value="date">Group by Date</option>
                <option value="type">Group by Type</option>
                <option value="priority">Group by Priority</option>
                <option value="category">Group by Category</option>
                <option value="source">Group by Source</option>
                <option value="none">No Grouping</option>
              </select>
            </div>
            
            {/* Bulk Actions */}
            {selectedNotifications.size > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-2"
              >
                <span className="text-sm text-gray-500">
                  {selectedNotifications.size} dipilih
                </span>
                
                {QUICK_ACTIONS.map(action => (
                  <motion.button
                    key={action.id}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleBulkAction(action.action)}
                    disabled={actionLoading.has(action.action)}
                    className={`p-2 bg-${action.color}-50 text-${action.color}-600
                      rounded-lg hover:bg-${action.color}-100 disabled:opacity-50
                      relative group`}
                    title={`${action.label} (${action.shortcut})`}
                  >
                    <action.icon className="w-4 h-4" />
                    
                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 
                      mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded
                      opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {action.label} • {action.shortcut}
                    </div>
                  </motion.button>
                ))}
                
                <button
                  onClick={toggleSelectAll}
                  className="p-2 text-gray-400 hover:text-gray-600 
                    hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </div>
          
          {/* Virtualized List */}
          <div
            ref={parentRef}
            className="flex-1 overflow-y-auto px-4 py-2"
          >
            {isLoading ? (
              <NotificationSkeleton count={10} />
            ) : (
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  position: 'relative'
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const notification = allNotifications[virtualRow.index]
                  return (
                    <div
                      key={notification.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`
                      }}
                    >
                      <NotificationCard
                        notification={notification}
                        isSelected={selectedNotifications.has(notification.id)}
                        onSelect={() => toggleSelectOne(notification.id)}
                        onClick={() => setShowDetail(notification)}
                        onAction={handleBulkAction}
                        viewSettings={viewSettings}
                      />
                    </div>
                  )
                })}
              </div>
            )}
            
            {/* Infinite Scroll Trigger */}
            {hasNextPage && (
              <div ref={loadMoreRef} className="py-4 flex justify-center">
                <button
                  onClick={() => fetchNextPage()}
                  disabled={isFetchingNextPage}
                  className="px-4 py-2 bg-white dark:bg-gray-800 
                    border border-gray-200 dark:border-gray-700 rounded-lg
                    text-sm text-gray-600 dark:text-gray-400
                    hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  {isFetchingNextPage ? 'Memuat...' : 'Muat Lebih Banyak'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Modals */}
      <AnimatePresence>
        {showDetail && (
          <NotificationDetail
            notification={showDetail}
            onClose={() => setShowDetail(null)}
            onAction={handleBulkAction}
          />
        )}
        
        {showSettings && (
          <SettingsPanel
            settings={viewSettings}
            setSettings={setViewSettings}
            onClose={() => setShowSettings(false)}
          />
        )}
        
        {showSnoozePicker && (
          <SnoozePicker
            onSelect={handleSnooze}
            onClose={() => setShowSnoozePicker(false)}
          />
        )}
        
        {showQuickActions && (
          <QuickActionsMenu
            actions={QUICK_ACTIONS}
            onSelect={handleBulkAction}
            onClose={() => setShowQuickActions(false)}
          />
        )}
      </AnimatePresence>
      
      {/* Floating Action Button untuk Mobile */}
      <div className="lg:hidden fixed bottom-6 right-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="w-14 h-14 bg-gradient-to-r from-indigo-600 to-purple-600
            rounded-full shadow-lg flex items-center justify-center
            text-white"
        >
          <Bell className="w-6 h-6" />
        </motion.button>
      </div>
      
      {/* Keyboard Shortcuts Help */}
      <div className="fixed bottom-4 left-4 bg-white/90 dark:bg-gray-800/90
        backdrop-blur-sm rounded-lg border border-gray-200 dark:border-gray-700
        px-3 py-2 text-xs text-gray-500 shadow-lg">
        <div className="flex items-center gap-4">
          <span>⌘+D: Tandai Dibaca</span>
          <span>⌘+U: Tandai Belum</span>
          <span>⌘+S: Bintangi</span>
          <span>⌘+F: Filter</span>
          <span>⌘+K: Pengaturan</span>
          <span>Esc: Batal</span>
        </div>
      </div>
    </div>
  )
}

// Sub-components
const NotificationCard = ({ 
  notification, 
  isSelected, 
  onSelect, 
  onClick, 
  onAction,
  viewSettings 
}) => {
  const [showActions, setShowActions] = useState(false)
  
  const priorityColors = {
    HIGH: 'text-red-500 bg-red-100 dark:bg-red-900/20',
    MEDIUM: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20',
    LOW: 'text-green-500 bg-green-100 dark:bg-green-900/20'
  }
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      whileHover={{ scale: 1.01, x: 4 }}
      className={`group relative mb-2 rounded-xl border transition-all cursor-pointer
        ${isSelected 
          ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/10' 
          : notification.isRead
            ? 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'
            : 'border-indigo-200 bg-gradient-to-r from-indigo-50/50 to-transparent dark:from-indigo-900/10'
        }`}
      onClick={onClick}
    >
      <div className="p-4">
        <div className="flex items-start gap-4">
          {/* Checkbox */}
          <div onClick={(e) => e.stopPropagation()}>
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onSelect}
              className="w-5 h-5 rounded border-gray-300 text-indigo-600 
                focus:ring-indigo-500 mt-1"
            />
          </div>
          
          {/* Icon dengan Badge */}
          <div className="relative">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center
              ${priorityColors[notification.priority]}`}>
              {getNotificationIcon(notification.type)}
            </div>
            {notification.isPinned && (
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-blue-500 
                rounded-full flex items-center justify-center">
                <Pin className="w-3 h-3 text-white" />
              </div>
            )}
            {notification.isStarred && (
              <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-yellow-500 
                rounded-full flex items-center justify-center">
                <Star className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`font-semibold truncate
                ${notification.isRead 
                  ? 'text-gray-600 dark:text-gray-400' 
                  : 'text-gray-900 dark:text-white'}`}>
                {notification.title}
              </h3>
              
              {/* Tags */}
              {notification.tags?.map(tag => (
                <span key={tag || 'no-tag'} className="px-2 py-0.5 bg-gray-100 
                  dark:bg-gray-700 rounded-full text-xs text-gray-600 
                  dark:text-gray-400">
                  {tag}
                </span>
              ))}
            </div>
            
            <p className={`text-sm mb-2 line-clamp-2
              ${notification.isRead 
                ? 'text-gray-500' 
                : 'text-gray-700 dark:text-gray-300'}`}>
              {notification.body}
            </p>
            
            {/* Metadata */}
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {formatDate(notification.createdAt)}
              </span>
              
              {notification.source && (
                <span className="flex items-center gap-1">
                  <Globe className="w-3 h-3" />
                  {notification.source}
                </span>
              )}
              
              {notification.attachments?.length > 0 && (
                <span className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {notification.attachments.length}
                </span>
              )}
              
              {notification.actions?.length > 0 && (
                <span className="flex items-center gap-1">
                  <Zap className="w-3 h-3" />
                  {notification.actions.length} aksi
                </span>
              )}
            </div>
          </div>
          
          {/* Quick Actions (show on hover) */}
          <div 
            className="flex items-center gap-1 opacity-0 group-hover:opacity-100 
              transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            {!notification.isRead && (
              <button
                onClick={() => onAction('markRead', [notification.id])}
                className="p-2 text-gray-400 hover:text-indigo-600 
                  hover:bg-indigo-50 rounded-lg transition-all"
                title="Tandai dibaca"
              >
                <Check className="w-4 h-4" />
              </button>
            )}
            
            <button
              onClick={() => onAction(notification.isStarred ? 'unstar' : 'star', [notification.id])}
              className={`p-2 rounded-lg transition-all
                ${notification.isStarred 
                  ? 'text-yellow-500 bg-yellow-50' 
                  : 'text-gray-400 hover:text-yellow-500 hover:bg-yellow-50'}`}
              title={notification.isStarred ? 'Hapus bintang' : 'Bintangi'}
            >
              <Star className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => onAction(notification.isPinned ? 'unpin' : 'pin', [notification.id])}
              className={`p-2 rounded-lg transition-all
                ${notification.isPinned 
                  ? 'text-blue-500 bg-blue-50' 
                  : 'text-gray-400 hover:text-blue-500 hover:bg-blue-50'}`}
              title={notification.isPinned ? 'Lepas sematan' : 'Sematkan'}
            >
              <Pin className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => onAction('delete', [notification.id])}
              className="p-2 text-gray-400 hover:text-red-600 
                hover:bg-red-50 rounded-lg transition-all"
              title="Hapus"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const NotificationDetail = ({ notification, onClose, onAction }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-gray-800 rounded-2xl max-w-3xl w-full 
          max-h-[90vh] overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 
          flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center
              ${priorityColors[notification.priority]}`}>
              {getNotificationIcon(notification.type)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {notification.title}
              </h2>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 rounded-full text-xs
                  ${typeColors[notification.type]}`}>
                  {notification.type}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-xs
                  ${priorityColors[notification.priority]}`}>
                  {notification.priority}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 
              hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {/* Body */}
          <div className="prose dark:prose-invert max-w-none">
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {notification.body}
            </p>
          </div>
          
          {/* Data */}
          {notification.data && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Data Tambahan
              </h3>
              <pre className="p-4 bg-gray-50 dark:bg-gray-700 rounded-xl
                text-xs text-gray-700 dark:text-gray-300 overflow-x-auto">
                {JSON.stringify(JSON.parse(notification.data), null, 2)}
              </pre>
            </div>
          )}
          
          {/* Attachments */}
          {notification.attachments?.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-3">
                Lampiran ({notification.attachments.length})
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {notification.attachments?.map(attachment => (
                  <div key={attachment.id || 'no-attachment'}
                    className="p-3 border border-gray-200 dark:border-gray-700 
                      rounded-lg flex items-center gap-3">
                    <FileText className="w-8 h-8 text-gray-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {attachment.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        {(attachment.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                    <button className="p-2 text-indigo-600 hover:bg-indigo-50 
                      rounded-lg">
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {/* Actions */}
          {notification.actions?.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-medium text-gray-500 mb-3">
                Aksi Tersedia
              </h3>
              <div className="flex flex-wrap gap-2">
                {notification.actions?.map(action => (
                  <button
                    key={action.id}
                    className={`px-4 py-2 rounded-lg text-sm font-medium
                      ${action.primary 
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700' 
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700'}`}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          )}
          
          {/* Metadata */}
          <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
            <h3 className="text-sm font-medium text-gray-500 mb-3">
              Informasi Detail
            </h3>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-gray-500">Dikirim</dt>
                <dd className="text-gray-900 dark:text-white">
                  {new Date(notification.createdAt).toLocaleString('id-ID')}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Dibaca</dt>
                <dd className="text-gray-900 dark:text-white">
                  {notification.readAt 
                    ? new Date(notification.readAt).toLocaleString('id-ID')
                    : 'Belum dibaca'}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Sumber</dt>
                <dd className="text-gray-900 dark:text-white">
                  {notification.source || 'Sistem'}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Kategori</dt>
                <dd className="text-gray-900 dark:text-white">
                  {notification.category || 'Umum'}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Perangkat</dt>
                <dd className="text-gray-900 dark:text-white">
                  {notification.metadata?.device || 'Tidak diketahui'}
                </dd>
              </div>
              <div>
                <dt className="text-gray-500">Lokasi</dt>
                <dd className="text-gray-900 dark:text-white">
                  {notification.metadata?.location || 'Tidak diketahui'}
                </dd>
              </div>
            </dl>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 
          flex justify-end gap-2">
          <button
            onClick={() => onAction('delete', [notification.id])}
            className="flex items-center gap-2 px-4 py-2 text-red-600 
              hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
          >
            <Trash2 className="w-4 h-4" />
            Hapus
          </button>
          <button
            onClick={() => onAction(notification.isRead ? 'markUnread' : 'markRead', [notification.id])}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 
              hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            {notification.isRead ? (
              <>
                <EyeOff className="w-4 h-4" />
                Tandai Belum Dibaca
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                Tandai Dibaca
              </>
            )}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-700 
              text-gray-700 dark:text-gray-300 rounded-lg 
              hover:bg-gray-200 dark:hover:bg-gray-600"
          >
            Tutup
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

const FilterPanel = ({ filters, setFilters, onClose }) => {
  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 
        flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          Filter Notifikasi
        </h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        {/* Tipe Notifikasi */}
        <div className="mb-6">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Tipe Notifikasi
          </label>
          <div className="space-y-2">
            {NOTIFICATION_TYPES.map(type => (
              <label key={type.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.types.includes(type.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({
                        ...prev,
                        types: [...prev.types, type.id]
                      }))
                    } else {
                      setFilters(prev => ({
                        ...prev,
                        types: prev.types.filter(t => t !== type.id)
                      }))
                    }
                  }}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {type.label}
                </span>
              </label>
            ))}
          </div>
        </div>
        
        {/* Prioritas */}
        <div className="mb-6">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Prioritas
          </label>
          <div className="space-y-2">
            {PRIORITY_LEVELS.map(priority => (
              <label key={priority.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={filters.priorities.includes(priority.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setFilters(prev => ({
                        ...prev,
                        priorities: [...prev.priorities, priority.id]
                      }))
                    } else {
                      setFilters(prev => ({
                        ...prev,
                        priorities: prev.priorities.filter(p => p !== priority.id)
                      }))
                    }
                  }}
                  className="w-4 h-4 rounded border-gray-300 text-indigo-600"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {priority.label}
                </span>
              </label>
            ))}
          </div>
        </div>
        
        {/* Status */}
        <div className="mb-6">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Status
          </label>
          <div className="space-y-2">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="readStatus"
                checked={filters.isRead === null}
                onChange={() => setFilters(prev => ({ ...prev, isRead: null }))}
                className="w-4 h-4 border-gray-300 text-indigo-600"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Semua
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="readStatus"
                checked={filters.isRead === true}
                onChange={() => setFilters(prev => ({ ...prev, isRead: true }))}
                className="w-4 h-4 border-gray-300 text-indigo-600"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Sudah Dibaca
              </span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="readStatus"
                checked={filters.isRead === false}
                onChange={() => setFilters(prev => ({ ...prev, isRead: false }))}
                className="w-4 h-4 border-gray-300 text-indigo-600"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Belum Dibaca
              </span>
            </label>
          </div>
        </div>
        
        {/* Tanggal */}
        <div className="mb-6">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
            Rentang Tanggal
          </label>
          <div className="space-y-2">
            <input
              type="date"
              value={filters.dateFrom || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                dateFrom: e.target.value || null 
              }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 
                rounded-lg bg-white dark:bg-gray-700 text-sm"
            />
            <span className="text-xs text-gray-500 block text-center">sampai</span>
            <input
              type="date"
              value={filters.dateTo || ''}
              onChange={(e) => setFilters(prev => ({ 
                ...prev, 
                dateTo: e.target.value || null 
              }))}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 
                rounded-lg bg-white dark:bg-gray-700 text-sm"
            />
          </div>
        </div>
        
        {/* Advanced Filters */}
        <details className="mb-6">
          <summary className="text-sm font-medium text-gray-700 
            dark:text-gray-300 cursor-pointer">
            Filter Lanjutan
          </summary>
          <div className="mt-3 space-y-3">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.hasAttachments || false}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  hasAttachments: e.target.checked ? true : null
                }))}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Memiliki lampiran
              </span>
            </label>
            
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={filters.hasActions || false}
                onChange={(e) => setFilters(prev => ({
                  ...prev,
                  hasActions: e.target.checked ? true : null
                }))}
                className="w-4 h-4 rounded border-gray-300 text-indigo-600"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Memiliki aksi
              </span>
            </label>
          </div>
        </details>
      </div>
      
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 
        flex gap-2">
        <button
          onClick={() => {
            setFilters({
              types: [],
              priorities: [],
              categories: [],
              tags: [],
              sources: [],
              dateFrom: null,
              dateTo: null,
              isRead: null,
              isStarred: null,
              isPinned: null,
              isArchived: null,
              hasAttachments: null,
              hasActions: null,
              searchQuery: ''
            })
          }}
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 
            rounded-lg text-gray-700 dark:text-gray-300 
            hover:bg-gray-50 dark:hover:bg-gray-700"
        >
          Reset
        </button>
        <button
          onClick={onClose}
          className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg 
            hover:bg-indigo-700"
        >
          Terapkan
        </button>
      </div>
    </div>
  )
}

const SettingsPanel = ({ settings, setSettings, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full 
          max-h-[90vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 
          flex items-center justify-between">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Pengaturan Tampilan
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {/* Tema */}
          <div className="mb-8">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block">
              Tema
            </label>
            <div className="flex gap-3">
              {THEME_OPTIONS.map(theme => (
                <button
                  key={theme.id}
                  onClick={() => setSettings(prev => ({ ...prev, theme: theme.id as any }))}
                  className={`flex-1 p-4 rounded-xl border-2 transition-all
                    ${settings.theme === theme.id
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-indigo-200'
                    }`}
                >
                  <theme.icon className={`w-6 h-6 mx-auto mb-2
                    ${settings.theme === theme.id
                      ? 'text-indigo-600'
                      : 'text-gray-400'
                    }`} />
                  <span className={`text-sm
                    ${settings.theme === theme.id
                      ? 'text-indigo-600 font-medium'
                      : 'text-gray-500'
                    }`}>
                    {theme.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
          
          {/* Warna Aksen */}
          <div className="mb-8">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block">
              Warna Aksen
            </label>
            <div className="flex gap-3">
              {ACCENT_COLORS.map(color => (
                <button
                  key={color.id}
                  onClick={() => setSettings(prev => ({ ...prev, accentColor: color.id }))}
                  className={`w-10 h-10 rounded-full transition-all
                    ${settings.accentColor === color.id
                      ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110'
                      : ''
                    }`}
                  style={{ backgroundColor: color.color }}
                  title={color.label}
                />
              ))}
            </div>
          </div>
          
          {/* Ukuran Font */}
          <div className="mb-8">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3 block">
              Ukuran Font
            </label>
            <div className="flex gap-3">
              {['small', 'medium', 'large'].map(size => (
                <button
                  key={size}
                  onClick={() => setSettings(prev => ({ ...prev, fontSize: size as any }))}
                  className={`flex-1 p-3 rounded-lg border-2 transition-all
                    ${settings.fontSize === size
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                      : 'border-gray-200 dark:border-gray-700'
                    }`}
                >
                  <span className={`block text-center
                    ${size === 'small' ? 'text-sm' : ''}
                    ${size === 'medium' ? 'text-base' : ''}
                    ${size === 'large' ? 'text-lg' : ''}
                    ${settings.fontSize === size
                      ? 'text-indigo-600 font-medium'
                      : 'text-gray-500'
                    }`}>
                    {size === 'small' && 'Kecil'}
                    {size === 'medium' && 'Sedang'}
                    {size === 'large' && 'Besar'}
                  </span>
                </button>
              ))}
            </div>
          </div>
          
          {/* Preferensi Lainnya */}
          <div className="space-y-4">
            <label className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Animasi
              </span>
              <input
                type="checkbox"
                checked={settings.animations}
                onChange={(e) => setSettings(prev => ({ 
                  ...prev, 
                  animations: e.target.checked 
                }))}
                className="toggle"
              />
            </label>
            
            <label className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Suara Notifikasi
              </span>
              <input
                type="checkbox"
                checked={settings.sounds}
                onChange={(e) => setSettings(prev => ({ 
                  ...prev, 
                  sounds: e.target.checked 
                }))}
                className="toggle"
              />
            </label>
            
            <label className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Haptik (getar)
              </span>
              <input
                type="checkbox"
                checked={settings.haptics}
                onChange={(e) => setSettings(prev => ({ 
                  ...prev, 
                  haptics: e.target.checked 
                }))}
                className="toggle"
              />
            </label>
            
            <label className="flex items-center justify-between">
              <span className="text-sm text-gray-700 dark:text-gray-300">
                Auto Refresh
              </span>
              <input
                type="checkbox"
                checked={settings.autoRefresh}
                onChange={(e) => setSettings(prev => ({ 
                  ...prev, 
                  autoRefresh: e.target.checked 
                }))}
                className="toggle"
              />
            </label>
            
            {settings.autoRefresh && (
              <div className="ml-6">
                <label className="text-xs text-gray-500 mb-1 block">
                  Interval Refresh (detik)
                </label>
                <input
                  type="number"
                  value={settings.refreshInterval / 1000}
                  onChange={(e) => setSettings(prev => ({ 
                    ...prev, 
                    refreshInterval: parseInt(e.target.value) * 1000 
                  }))}
                  min="5"
                  max="300"
                  className="w-full px-3 py-2 border border-gray-300 
                    dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                />
              </div>
            )}
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 
          flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg 
              hover:bg-indigo-700"
          >
            Selesai
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

const SnoozePicker = ({ onSelect, onClose }) => {
  const snoozeOptions = [
    { value: '1h', label: '1 Jam', icon: Clock },
    { value: '3h', label: '3 Jam', icon: Clock },
    { value: '6h', label: '6 Jam', icon: Clock },
    { value: '12h', label: '12 Jam', icon: Clock },
    { value: '1d', label: '1 Hari', icon: Calendar },
    { value: '3d', label: '3 Hari', icon: Calendar },
    { value: '1w', label: '1 Minggu', icon: Calendar },
    { value: 'custom', label: 'Kustom', icon: Sliders }
  ]
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="bg-white dark:bg-gray-800 rounded-2xl max-w-md w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Tunda Notifikasi
          </h3>
        </div>
        
        <div className="p-4">
          <div className="grid grid-cols-2 gap-2">
            {snoozeOptions.map(option => (
              <button
                key={option.value}
                onClick={() => onSelect(option.value)}
                className="p-4 border border-gray-200 dark:border-gray-700 
                  rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 
                  transition-all text-center"
              >
                <option.icon className="w-5 h-5 mx-auto mb-2 text-gray-400" />
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  {option.label}
                </span>
              </button>
            ))}
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 
          flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 
              dark:hover:bg-gray-700 rounded-lg"
          >
            Batal
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

const QuickActionsMenu = ({ actions, onSelect, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="absolute top-20 right-6 w-64 bg-white dark:bg-gray-800 
        rounded-xl border border-gray-200 dark:border-gray-700 shadow-xl 
        overflow-hidden z-50"
    >
      <div className="p-2">
        {actions.map(action => (
          <button
            key={action.id}
            onClick={() => onSelect(action.action)}
            className="w-full flex items-center justify-between px-3 py-2.5 
              hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg 
              transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className={`p-1.5 rounded-lg bg-${action.color}-50 
                dark:bg-${action.color}-900/20 group-hover:bg-${action.color}-100`}>
                <action.icon className={`w-4 h-4 text-${action.color}-600`} />
              </div>
              <span className="text-sm text-gray-700 dark:text-gray-300">
                {action.label}
              </span>
            </div>
            <span className="text-xs text-gray-400 bg-gray-100 
              dark:bg-gray-700 px-2 py-1 rounded">
              {action.shortcut}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  )
}

const LoadingSkeleton = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="animate-pulse">
        {/* Header */}
        <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-2xl mb-6" />
        
        {/* Stats */}
        <div className="grid grid-cols-6 gap-4 mb-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          ))}
        </div>
        
        {/* Content */}
        <div className="flex gap-6">
          <div className="w-80 h-96 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
          <div className="flex-1 space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

const NotificationSkeleton = ({ count }) => {
  return (
    <div className="space-y-3 animate-pulse">
      {[...Array(count)].map((_, i) => (
        <div key={i} className="bg-gray-200 dark:bg-gray-700 rounded-xl h-24" />
      ))}
    </div>
  )
}

// Helper Functions
const getNotificationIcon = (type: string) => {
  switch (type) {
    case 'SYSTEM':
      return <Shield className="w-5 h-5 text-red-500" />
    case 'JOB':
      return <Briefcase className="w-5 h-5 text-green-500" />
    case 'PROMO':
      return <Gift className="w-5 h-5 text-purple-500" />
    case 'ALERT':
      return <AlertTriangle className="w-5 h-5 text-orange-500" />
    case 'UPDATE':
      return <Zap className="w-5 h-5 text-yellow-500" />
    case 'REMINDER':
      return <Clock className="w-5 h-5 text-cyan-500" />
    default:
      return <Info className="w-5 h-5 text-blue-500" />
  }
}

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'Baru saja'
  if (diffMins < 60) return `${diffMins} menit yang lalu`
  if (diffHours < 24) return `${diffHours} jam yang lalu`
  if (diffDays < 7) return `${diffDays} hari yang lalu`
  return date.toLocaleDateString('id-ID', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  })
}

const priorityColors = {
  HIGH: 'text-red-500 bg-red-100 dark:bg-red-900/20',
  MEDIUM: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20',
  LOW: 'text-green-500 bg-green-100 dark:bg-green-900/20'
}

const typeColors = {
  SYSTEM: 'text-red-500 bg-red-100 dark:bg-red-900/20',
  JOB: 'text-green-500 bg-green-100 dark:bg-green-900/20',
  PROMO: 'text-purple-500 bg-purple-100 dark:bg-purple-900/20',
  ALERT: 'text-orange-500 bg-orange-100 dark:bg-orange-900/20',
  UPDATE: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20',
  REMINDER: 'text-cyan-500 bg-cyan-100 dark:bg-cyan-900/20',
  GENERAL: 'text-blue-500 bg-blue-100 dark:bg-blue-900/20'
}