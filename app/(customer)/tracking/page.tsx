'use client'

import { useState, useEffect, Suspense, useCallback, useRef } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package,
  Search,
  MapPin,
  Phone,
  User,
  Truck,
  CheckCircle,
  Clock,
  AlertCircle,
  Share2,
  Copy,
  RefreshCw,
  Navigation,
  Calendar,
  Bell,
  ChevronLeft,
  ChevronRight,
  Home,
  Briefcase,
  Star,
  MessageCircle,
  Headphones,
  Camera,
  Compass,
  Map as MapIcon,
  Radio,
  Wifi,
  Battery,
  Signal,
  Gift,
  Award,
  TrendingUp,
  Shield,
  Zap,
  X,
  Eye,
  EyeOff,
  Download,
  Upload,
  FileText,
  CreditCard,
  Wallet,
  ThumbsUp,
  ThumbsDown,
  HelpCircle,
  Info,
  Maximize2,
  Minimize2
} from 'lucide-react'
import { GoogleMap, LoadScript, Marker, DirectionsRenderer } from '@react-google-maps/api'

interface TrackingEvent {
  id: string
  status: string
  location: string
  description: string
  timestamp: string
  lat?: number
  lng?: number
  photo?: string
  note?: string
}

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
  serviceType: string
  notes?: string
  createdAt: string
  estimatedDelivery: string
  actualDelivery?: string
  courier?: {
    id: string
    name: string
    phone: string
    photo?: string
    rating: number
    totalDeliveries: number
    currentLocation?: {
      lat: number
      lng: number
      lastUpdate: string
    }
  }
  history: TrackingEvent[]
  proofOfDelivery?: {
    photo: string
    signature: string
    receivedBy: string
    timestamp: string
  }
  price: {
    subtotal: number
    insurance: number
    tax: number
    total: number
  }
  package: {
    length?: number
    width?: number
    height?: number
    description: string
    category: string
    isFragile: boolean
  }
}

interface TrackingStep {
  status: string
  label: string
  description: string
  icon: any
  time?: string
  isCompleted: boolean
  isActive: boolean
}

const statusConfig: Record<string, { label: string; color: string; icon: any; next?: string[] }> = {
  MENUNGGU: {
    label: 'Menunggu Kurir',
    color: 'yellow',
    icon: Clock,
    next: ['DITUGASKAN']
  },
  DITUGASKAN: {
    label: 'Kurir Ditugaskan',
    color: 'blue',
    icon: User,
    next: ['DIAMBIL']
  },
  DIAMBIL: {
    label: 'Paket Diambil',
    color: 'blue',
    icon: Package,
    next: ['DALAM_PERJALANAN']
  },
  DALAM_PERJALANAN: {
    label: 'Dalam Perjalanan',
    color: 'orange',
    icon: Truck,
    next: ['TERKIRIM', 'GAGAL']
  },
  TERKIRIM: {
    label: 'Terkirim',
    color: 'green',
    icon: CheckCircle
  },
  GAGAL: {
    label: 'Pengiriman Gagal',
    color: 'red',
    icon: AlertCircle
  }
}

const statusColors: Record<string, { bg: string; text: string; light: string; dark: string; bgClass: string; textClass: string }> = {
  MENUNGGU: { bg: 'bg-yellow-500', text: 'text-yellow-600', light: 'bg-yellow-100', dark: 'bg-yellow-900/20', bgClass: 'bg-yellow-500', textClass: 'text-yellow-600' },
  DITUGASKAN: { bg: 'bg-blue-500', text: 'text-blue-600', light: 'bg-blue-100', dark: 'bg-blue-900/20', bgClass: 'bg-blue-500', textClass: 'text-blue-600' },
  DIAMBIL: { bg: 'bg-blue-500', text: 'text-blue-600', light: 'bg-blue-100', dark: 'bg-blue-900/20', bgClass: 'bg-blue-500', textClass: 'text-blue-600' },
  DALAM_PERJALANAN: { bg: 'bg-orange-500', text: 'text-orange-600', light: 'bg-orange-100', dark: 'bg-orange-900/20', bgClass: 'bg-orange-500', textClass: 'text-orange-600' },
  TERKIRIM: { bg: 'bg-green-500', text: 'text-green-600', light: 'bg-green-100', dark: 'bg-green-900/20', bgClass: 'bg-green-500', textClass: 'text-green-600' },
  GAGAL: { bg: 'bg-red-500', text: 'text-red-600', light: 'bg-red-100', dark: 'bg-red-900/20', bgClass: 'bg-red-500', textClass: 'text-red-600' }
}

// Helper function untuk mendapatkan warna status
const getStatusColor = (status: string, type: 'bg' | 'text' | 'light' | 'dark' | 'bgClass' | 'textClass' = 'bg'): string => {
  const colors = statusColors[status]
  if (!colors) return type === 'bgClass' ? 'bg-gray-500' : 'text-gray-600'
  return colors[type] || colors.bgClass
}

function TrackingContent() {
  const searchParams = useSearchParams()
  const code = searchParams.get('code')
  
  const [delivery, setDelivery] = useState<Delivery | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [searchCode, setSearchCode] = useState(code || '')
  const [showMap, setShowMap] = useState(false)
  const [mapFullscreen, setMapFullscreen] = useState(false)
  const [showTimeline, setShowTimeline] = useState(true)
  const [directions, setDirections] = useState(null)
  const [mapCenter, setMapCenter] = useState({ lat: -6.2088, lng: 106.8456 })
  const [subscribed, setSubscribed] = useState(false)
  const [showProof, setShowProof] = useState(false)
  const [shareModal, setShareModal] = useState(false)
  const [estimatedArrival, setEstimatedArrival] = useState<string>('')
  
  // Recent searches from localStorage
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const abortControllerRef = useRef<AbortController | null>(null)

  const fetchTracking = async (trackingCode: string) => {
    if (!trackingCode) return
    
    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()
    
    setLoading(true)
    setError('')
    
    try {
      const response = await fetch(`/api/deliveries/track/${trackingCode}`, {
        signal: abortControllerRef.current.signal
      })
      if (response.ok) {
        const data = await response.json()
        setDelivery(data)
        
        // Update map center if courier location exists
        if (data.courier?.currentLocation) {
          setMapCenter({
            lat: data.courier.currentLocation.lat,
            lng: data.courier.currentLocation.lng
          })
          
          // Calculate ETA based on courier and destination location
          const eta = calculateETA(
            data.courier.currentLocation.lat,
            data.courier.currentLocation.lng,
            data.receiverLatitude || -6.2088,
            data.receiverLongitude || 106.8456
          )
          setEstimatedArrival(eta)
        }
        
        // Save to recent searches
        addToRecentSearches(trackingCode)
      } else {
        setError('Nomor resi tidak ditemukan')
        setDelivery(null)
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError('Terjadi kesalahan')
        setDelivery(null)
      }
    } finally {
      setLoading(false)
    }
  }

  // Add to recent searches
  const addToRecentSearches = useCallback((code: string) => {
    setRecentSearches(prev => {
      const filtered = prev.filter(c => c !== code)
      const updated = [code, ...filtered].slice(0, 10)
      // Save to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('recentTrackingSearches', JSON.stringify(updated))
      }
      return updated
    })
  }, [])

  // Load recent searches from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('recentTrackingSearches')
      if (saved) {
        try {
          setRecentSearches(JSON.parse(saved))
        } catch (e) {
          console.error('Error loading recent searches:', e)
        }
      }
    }
  }, [])

  useEffect(() => {
    if (code) {
      fetchTracking(code)
    } else {
      setLoading(false)
    }
  }, [code])

  // Ref untuk tracking code terbaru
  const trackingCodeRef = useRef(delivery?.trackingCode)
  
  // Update ref saat delivery berubah
  useEffect(() => {
    if (delivery?.trackingCode) {
      trackingCodeRef.current = delivery.trackingCode
    }
  }, [delivery?.trackingCode])

  // Auto-refresh every 30 seconds if in transit - with proper cleanup
  useEffect(() => {
    // Don't run if delivery is null
    if (!delivery) return
    
    if (delivery.status === 'DALAM_PERJALANAN' && delivery.trackingCode) {
      const interval = setInterval(() => {
        // Use ref to get latest code
        fetchTracking(trackingCodeRef.current)
      }, 30000)
      return () => clearInterval(interval)
    }
  }, [delivery?.status])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchCode.trim()) {
      fetchTracking(searchCode.trim())
    }
  }

  const copyTrackingCode = () => {
    if (delivery?.trackingCode) {
      navigator.clipboard.writeText(delivery.trackingCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const shareTracking = async () => {
    if (delivery) {
      try {
        await navigator.share({
          title: 'Lacak Paket - KirimCepat',
          text: `Lacak paket ${delivery.trackingCode} melalui KirimCepat`,
          url: window.location.href
        })
      } catch (err) {
        setShareModal(true)
      }
    }
  }

  const subscribeToUpdates = async () => {
    if (!delivery?.trackingCode) return
    
    try {
      const response = await fetch('/api/customer/tracking-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ trackingCode: delivery.trackingCode })
      })
      
      if (response.ok) {
        setSubscribed(true)
        alert('Berhasil berlangganan notifikasi! Anda akan menerima update melalui SMS/WhatsApp.')
      } else {
        alert('Gagal berlangganan notifikasi')
      }
    } catch (error) {
      console.error('Error subscribing to updates:', error)
      // Fallback to local state for demo
      setSubscribed(true)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60))
    
    if (diffHours < 1) {
      const diffMinutes = Math.floor(diffTime / (1000 * 60))
      return `${diffMinutes} menit yang lalu`
    } else if (diffHours < 24) {
      return `${diffHours} jam yang lalu`
    }
    
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  // Calculate ETA based on courier location and destination
  const calculateETA = (courierLat?: number, courierLng?: number, destLat: number = -6.2088, destLng: number = 106.8456): string => {
    if (!courierLat || !courierLng) return ''
    
    // Hitung jarak menggunakan haversine formula (sederhana)
    const R = 6371 // Radius Earth dalam km
    const dLat = (destLat - courierLat) * Math.PI / 180
    const dLng = (destLng - courierLng) * Math.PI / 180
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(courierLat * Math.PI / 180) * Math.cos(destLat * Math.PI / 180) *
              Math.sin(dLng/2) * Math.sin(dLng/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    const distance = R * c // Jarak dalam km
    
    // Asumsi kecepatan rata-rata 30 km/jam untuk motor di kota
    const speedKmH = 30
    const timeHours = distance / speedKmH
    const timeMinutes = Math.round(timeHours * 60)
    
    if (timeMinutes < 1) return 'Kurang dari 1 menit'
    if (timeMinutes < 60) return `${timeMinutes} menit lagi`
    
    const hours = Math.floor(timeMinutes / 60)
    const mins = timeMinutes % 60
    if (hours < 24) return `${hours} jam ${mins} menit lagi`
    
    return 'Lebih dari 1 hari'
  }

  const getTrackingSteps = (): TrackingStep[] => {
    const steps: TrackingStep[] = [
      { status: 'MENUNGGU', label: 'Order Dibuat', description: 'Pesanan telah dibuat', icon: FileText, isCompleted: true, isActive: false },
      { status: 'DITUGASKAN', label: 'Kurir Ditugaskan', description: 'Kurir sedang menuju lokasi', icon: User, isCompleted: false, isActive: false },
      { status: 'DIAMBIL', label: 'Paket Diambil', description: 'Paket telah diambil kurir', icon: Package, isCompleted: false, isActive: false },
      { status: 'DALAM_PERJALANAN', label: 'Dalam Perjalanan', description: 'Paket dalam perjalanan', icon: Truck, isCompleted: false, isActive: false },
      { status: 'TERKIRIM', label: 'Paket Terkirim', description: 'Paket telah diterima', icon: CheckCircle, isCompleted: false, isActive: false }
    ]

    if (delivery) {
      let completed = true
      steps.forEach(step => {
        const statusIndex = steps.findIndex(s => s.status === step.status)
        const currentIndex = steps.findIndex(s => s.status === delivery.status)
        
        step.isCompleted = statusIndex < currentIndex
        step.isActive = step.status === delivery.status
        
        if (step.status === delivery.status) {
          // Add time for current step
          const lastEvent = delivery.history.find(e => e.status === delivery.status)
          if (lastEvent) {
            step.time = formatDate(lastEvent.timestamp)
          }
        }
      })
    }

    return steps
  }

  // Loading State
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-[80vh] flex items-center justify-center"
      >
        <div className="text-center">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-blue-200 rounded-full animate-spin border-t-blue-500"></div>
            <Package className="w-8 h-8 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-gray-500 mt-4">Mencari informasi paket...</p>
        </div>
      </motion.div>
    )
  }

  // No Code Provided
  if (!code && !delivery) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-[80vh] flex flex-col"
      >
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 rounded-b-3xl p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">Lacak Paket</h1>
          <p className="text-blue-100 text-lg mb-8">Masukkan nomor resi untuk melacak pengiriman Anda</p>
          
          <form onSubmit={handleSearch} className="relative">
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-2 flex items-center">
              <Search className="w-5 h-5 text-white/70 ml-3" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                placeholder="Contoh: TRK123456"
                className="flex-1 bg-transparent px-3 py-3 text-white placeholder-white/50 focus:outline-none"
                autoFocus
              />
              <button
                type="submit"
                disabled={!searchCode.trim()}
                className="px-6 py-2 bg-white text-blue-600 rounded-xl font-semibold hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Lacak
              </button>
            </div>
          </form>
        </div>

        {/* Recent Searches */}
        <div className="flex-1 p-6">
          <h2 className="text-sm font-semibold text-gray-500 mb-4">RESI TERAKHIR DILACAK</h2>
          
          <div className="space-y-3">
            {recentSearches.length > 0 ? (
              recentSearches.map((searchCode) => (
                <button
                  key={searchCode}
                  onClick={() => fetchTracking(searchCode)}
                  className="w-full flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Package className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="text-left">
                      <p className="font-medium text-gray-900 dark:text-white">{searchCode}</p>
                      <p className="text-xs text-gray-500">Klik untuk melihat</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
              ))
            ) : (
              <div className="text-center py-8">
                <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Belum ada riwayat pencarian</p>
              </div>
            )}
          </div>

          {/* Features */}
          <div className="mt-8 grid grid-cols-2 gap-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Update Real-time</p>
              <p className="text-xs text-gray-500">Lokasi terkini</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Bell className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Notifikasi</p>
              <p className="text-xs text-gray-500">Status otomatis</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <Share2 className="w-6 h-6 text-orange-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Bagikan</p>
              <p className="text-xs text-gray-500">Info ke penerima</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                <MapIcon className="w-6 h-6 text-blue-600" />
              </div>
              <p className="text-sm font-medium text-gray-900 dark:text-white">Live Tracking</p>
              <p className="text-xs text-gray-500">Peta interaktif</p>
            </div>
          </div>
        </div>
      </motion.div>
    )
  }

  // Error State
  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-[80vh] p-6"
      >
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Lacak Paket
          </h1>
          <p className="text-gray-500">Masukkan nomor resi untuk melacak paket Anda</p>
        </div>

        <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-8">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Masukkan nomor resi..."
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors font-medium"
            >
              Lacak
            </button>
          </div>
        </form>

        <div className="max-w-xl mx-auto bg-red-50 dark:bg-red-900/20 rounded-2xl p-8 text-center">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-10 h-10 text-red-500" />
          </div>
          <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">Paket Tidak Ditemukan</h3>
          <p className="text-red-600 dark:text-red-300 mb-4">{error}</p>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Tips:</p>
            <ul className="text-sm text-gray-500 dark:text-gray-400 text-left space-y-2">
              <li>• Periksa kembali nomor resi Anda</li>
              <li>• Pastikan tidak ada kesalahan penulisan</li>
              <li>• Hubungi customer service jika perlu bantuan</li>
            </ul>
          </div>
        </div>
      </motion.div>
    )
  }

  // Found Delivery - Enhanced Mobile View
  // GUARD: Make sure delivery exists before rendering
  if (!delivery) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="min-h-[80vh] p-6"
      >
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Lacak Paket
          </h1>
          <p className="text-gray-500">Masukkan nomor resi untuk melacak paket Anda</p>
        </div>

        <form onSubmit={handleSearch} className="max-w-xl mx-auto mb-8">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                placeholder="Masukkan nomor resi..."
                className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <button
              type="submit"
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors font-medium"
            >
              Lacak
            </button>
          </div>
        </form>

        <div className="max-w-xl mx-auto bg-yellow-50 dark:bg-yellow-900/20 rounded-2xl p-8 text-center">
          <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-10 h-10 text-yellow-500" />
          </div>
          <h3 className="text-lg font-semibold text-yellow-700 dark:text-yellow-400 mb-2">Menunggu Data</h3>
          <p className="text-yellow-600 dark:text-yellow-300 mb-4">Sedang memuat data pengiriman...</p>
          {code && (
            <div className="mt-4">
              <button
                onClick={() => fetchTracking(code)}
                className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          )}
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-24"
    >
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/tracking" className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </Link>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Lacak Paket</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={shareTracking}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <Share2 className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <button
              onClick={() => fetchTracking(delivery!.trackingCode)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 space-y-4">
        {/* Tracking Code Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 rounded-2xl p-6 text-white relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -right-10 -top-10 w-40 h-40 bg-white rounded-full"></div>
            <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-white rounded-full"></div>
          </div>

          <div className="relative">
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-blue-100 text-sm mb-1">Nomor Resi</p>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-bold">{delivery.trackingCode}</h2>
                  <button
                    onClick={copyTrackingCode}
                    className="p-1 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    {copied ? <CheckCircle className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              <div className={`px-3 py-1.5 rounded-full text-sm font-medium bg-white/20 backdrop-blur-sm`}>
                {statusConfig[delivery.status]?.label || delivery.status}
              </div>
            </div>

            {/* Estimated Delivery */}
            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-xl p-3">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">Estimasi tiba: {formatDateTime(delivery.estimatedDelivery)}</span>
            </div>

            {/* Subscribe Button */}
            {delivery.status !== 'TERKIRIM' && delivery.status !== 'GAGAL' && !subscribed && (
              <button
                onClick={subscribeToUpdates}
                className="w-full mt-3 bg-white/20 backdrop-blur-sm rounded-xl py-2 text-sm font-medium hover:bg-white/30 transition-colors"
              >
                <Bell className="w-4 h-4 inline mr-2" />
                Dapatkan Notifikasi Update
              </button>
            )}
          </div>
        </motion.div>

        {/* Live Tracking Section (for in-transit deliveries) */}
        {delivery.status === 'DALAM_PERJALANAN' && delivery.courier?.currentLocation && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Navigation className="w-5 h-5 text-blue-500" />
                Live Tracking
              </h3>
              <button
                onClick={() => setShowMap(!showMap)}
                className="text-sm text-blue-500 flex items-center gap-1"
              >
                {showMap ? 'Sembunyikan' : 'Tampilkan'} Peta
                {showMap ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Live Map */}
            {showMap && (
              <div className={`relative ${mapFullscreen ? 'fixed inset-0 z-50' : 'h-48'}`}>
                {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? (
                  <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}>
                    <GoogleMap
                      mapContainerClassName="w-full h-full rounded-xl"
                      center={mapCenter}
                      zoom={15}
                    >
                      {delivery.courier.currentLocation && (
                        <Marker
                          position={delivery.courier.currentLocation}
                          icon={{
                            path: google.maps.SymbolPath.CIRCLE,
                            scale: 10,
                            fillColor: '#3B82F6',
                            fillOpacity: 1,
                            strokeColor: '#ffffff',
                            strokeWeight: 2,
                          }}
                        />
                      )}
                      <Marker
                        position={{ lat: -6.2088, lng: 106.8456 }}
                        icon={{
                          url: 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="#10B981" stroke="#ffffff" stroke-width="2"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>'),
                          scaledSize: new window.google.maps.Size(40, 40)
                        }}
                      />
                    </GoogleMap>
                  </LoadScript>
                ) : (
                  <div className="w-full h-full rounded-xl bg-gray-100 flex items-center justify-center">
                    <div className="text-center p-4">
                      <MapIcon className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500 text-sm">Peta tidak tersedia</p>
                      <p className="text-gray-400 text-xs">Hubungi administrator untuk konfigurasi</p>
                    </div>
                  </div>
                )}

                {/* Map Controls */}
                {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY && (
                  <button
                    onClick={() => setMapFullscreen(!mapFullscreen)}
                    className="absolute top-2 right-2 p-2 bg-white rounded-lg shadow-md hover:bg-gray-50"
                  >
                    {mapFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>
                )}
              </div>
            )}

            {/* Courier Info */}
            <div className="flex items-center justify-between mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  {delivery.courier.photo ? (
                    <img src={delivery.courier.photo} alt={delivery.courier.name} className="w-10 h-10 rounded-full" />
                  ) : (
                    <User className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">{delivery.courier.name}</p>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>⭐ {delivery.courier.rating}</span>
                    <span>•</span>
                    <span>{delivery.courier.totalDeliveries} pengiriman</span>
                  </div>
                </div>
              </div>
              <a
                href={`tel:${delivery.courier.phone}`}
                className="p-2 bg-green-100 rounded-lg"
              >
                <Phone className="w-5 h-5 text-green-600" />
              </a>
            </div>

            {/* ETA */}
            <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
              <div className="flex items-center justify-between">
                <span className="text-sm text-blue-600 dark:text-blue-400">Estimasi tiba</span>
                <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                  {estimatedArrival || 'Menghitung...'}
                </span>
              </div>
              <div className="mt-2 h-1 bg-blue-200 rounded-full overflow-hidden">
                <div className="w-3/4 h-full bg-blue-500 rounded-full"></div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Timeline Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setShowTimeline(true)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              showTimeline ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
            }`}
          >
            Timeline
          </button>
          <button
            onClick={() => setShowTimeline(false)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              !showTimeline ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
            }`}
          >
            Detail Paket
          </button>
        </div>

        {/* Timeline View */}
        {showTimeline ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Progress Steps */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">PROGRESS PENGIRIMAN</h3>
              
              <div className="space-y-4">
                {getTrackingSteps().map((step, index) => (
                  <div key={step.status} className="flex gap-3">
                    <div className="relative">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        step.isCompleted ? 'bg-green-500' :
                        step.isActive ? getStatusColor(step.status, 'bgClass') : 'bg-gray-200'
                      }`}>
                        <step.icon className={`w-4 h-4 ${
                          step.isCompleted || step.isActive ? 'text-white' : 'text-gray-400'
                        }`} />
                      </div>
                      {index < getTrackingSteps().length - 1 && (
                        <div className={`absolute top-8 left-4 w-0.5 h-12 -ml-0.5 ${
                          step.isCompleted ? 'bg-green-500' : 'bg-gray-200'
                        }`} />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className={`font-medium ${
                            step.isActive ? getStatusColor(step.status, 'textClass') : 'text-gray-900 dark:text-white'
                          }`}>
                            {step.label}
                          </p>
                          <p className="text-xs text-gray-500">{step.description}</p>
                        </div>
                        {step.time && (
                          <span className="text-xs text-gray-400">{step.time}</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* History Timeline */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">RIWAYAT PENGIRIMAN</h3>
              
              <div className="space-y-4">
                {delivery.history && delivery.history.length > 0 ? (
                  delivery.history.map((event, index) => {
                    const EventIcon = statusConfig[event.status]?.icon || Package
                    
                    return (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex gap-3"
                      >
                        <div className="relative">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            index === 0 ? 'bg-blue-500' : 'bg-gray-100 dark:bg-gray-700'
                          }`}>
                            <EventIcon className={`w-4 h-4 ${
                              index === 0 ? 'text-white' : 'text-gray-500'
                            }`} />
                          </div>
                          {index < delivery.history.length - 1 && (
                            <div className="absolute top-8 left-4 w-0.5 h-12 bg-gray-200 dark:bg-gray-700 -ml-0.5" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">
                                {event.description}
                              </p>
                              <p className="text-xs text-gray-500">{event.location}</p>
                              {event.note && (
                                <p className="text-xs text-gray-400 mt-1 italic">"{event.note}"</p>
                              )}
                              {event.photo && (
                                <button className="mt-2 flex items-center gap-1 text-xs text-blue-500">
                                  <Camera className="w-3 h-3" />
                                  Lihat Foto
                                </button>
                              )}
                            </div>
                            <span className="text-xs text-gray-400 whitespace-nowrap ml-2">
                              {formatDate(event.timestamp)}
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )
                  })
                ) : (
                  <p className="text-gray-500 text-center py-4">Belum ada riwayat pengiriman</p>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          // Package Details View
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            {/* Package Info */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">DETAIL PAKET</h3>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Jenis Paket</p>
                    <p className="font-medium text-gray-900 dark:text-white">{delivery.package.category || delivery.itemType}</p>
                  </div>
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Berat</p>
                    <p className="font-medium text-gray-900 dark:text-white">{delivery.weight} kg</p>
                  </div>
                  {delivery.package.length && (
                    <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                      <p className="text-xs text-gray-500 mb-1">Dimensi</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {delivery.package.length} x {delivery.package.width} x {delivery.package.height} cm
                      </p>
                    </div>
                  )}
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Layanan</p>
                    <p className="font-medium text-gray-900 dark:text-white">{delivery.serviceType}</p>
                  </div>
                </div>

                {delivery.package.isFragile && (
                  <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm text-yellow-700 dark:text-yellow-300">Barang mudah pecah</span>
                  </div>
                )}

                {delivery.package.description && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                    <p className="text-xs text-gray-500 mb-1">Deskripsi</p>
                    <p className="text-sm text-gray-900 dark:text-white">{delivery.package.description}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Price Details */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">RINCIAN BIAYA</h3>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                  <span className="text-gray-900 dark:text-white">Rp {delivery.price.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Asuransi</span>
                  <span className="text-gray-900 dark:text-white">Rp {delivery.price.insurance.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Pajak</span>
                  <span className="text-gray-900 dark:text-white">Rp {delivery.price.tax.toLocaleString()}</span>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 my-2 pt-2">
                  <div className="flex justify-between font-semibold">
                    <span className="text-gray-900 dark:text-white">Total</span>
                    <span className="text-blue-600">Rp {delivery.price.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sender & Receiver Info */}
            <div className="grid grid-cols-1 gap-3">
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-blue-100 rounded-lg">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">Pengirim</span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-900 dark:text-white">{delivery.senderName}</p>
                  <a href={`tel:${delivery.senderPhone}`} className="text-blue-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {delivery.senderPhone}
                  </a>
                  <p className="text-gray-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {delivery.senderAddress}
                  </p>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="p-1.5 bg-green-100 rounded-lg">
                    <User className="w-4 h-4 text-green-600" />
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">Penerima</span>
                </div>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-900 dark:text-white">{delivery.receiverName}</p>
                  <a href={`tel:${delivery.receiverPhone}`} className="text-blue-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" />
                    {delivery.receiverPhone}
                  </a>
                  <p className="text-gray-500 flex items-start gap-1">
                    <MapPin className="w-3 h-3 mt-0.5" />
                    <span>{delivery.destinationAddress}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Notes */}
            {delivery.notes && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400 italic">"{delivery.notes}"</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Proof of Delivery (if delivered) */}
        {delivery.status === 'TERKIRIM' && delivery.proofOfDelivery && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm"
          >
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">BUKTI PENGIRIMAN</h3>
            
            <button
              onClick={() => setShowProof(true)}
              className="w-full"
            >
              <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      Diterima oleh: {delivery.proofOfDelivery.receivedBy}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(delivery.proofOfDelivery.timestamp)}
                    </p>
                  </div>
                </div>
                <Eye className="w-5 h-5 text-gray-400" />
              </div>
            </button>
          </motion.div>
        )}
      </div>

      {/* Proof of Delivery Modal */}
      <AnimatePresence>
        {showProof && delivery.proofOfDelivery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowProof(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
                <h3 className="font-semibold text-gray-900 dark:text-white">Bukti Pengiriman</h3>
                <button
                  onClick={() => setShowProof(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              <div className="p-4 space-y-4">
                {/* Photo */}
                <div className="bg-gray-100 dark:bg-gray-700 rounded-xl overflow-hidden">
                  <img
                    src={delivery.proofOfDelivery.photo}
                    alt="Proof of Delivery"
                    className="w-full h-auto"
                  />
                </div>

                {/* Signature */}
                <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4">
                  <p className="text-xs text-gray-500 mb-2">Tanda Tangan</p>
                  <img
                    src={delivery.proofOfDelivery.signature}
                    alt="Signature"
                    className="w-full h-20 object-contain bg-gray-50 dark:bg-gray-700"
                  />
                </div>

                {/* Details */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Diterima oleh</span>
                    <span className="font-medium text-gray-900 dark:text-white">{delivery.proofOfDelivery.receivedBy}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Waktu</span>
                    <span className="text-gray-900 dark:text-white">{formatDateTime(delivery.proofOfDelivery.timestamp)}</span>
                  </div>
                </div>

                <button className="w-full py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2">
                  <Download className="w-4 h-4" />
                  Download Bukti
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Modal */}
      <AnimatePresence>
        {shareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Bagikan Tracking</h3>
              
              <div className="space-y-3">
                <button
                  onClick={() => {
                    copyTrackingCode()
                    setShareModal(false)
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                >
                  <Copy className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-700 dark:text-gray-300">Salin Nomor Resi</span>
                </button>
                
                <button
                  onClick={() => {
                    window.open(`https://wa.me/?text=${encodeURIComponent(`Lacak paket ${delivery?.trackingCode} melalui KirimCepat: ${window.location.href}`)}`)
                    setShareModal(false)
                  }}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                >
                  <MessageCircle className="w-5 h-5 text-green-500" />
                  <span className="text-gray-700 dark:text-gray-300">Bagikan ke WhatsApp</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default function TrackingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin border-t-blue-500"></div>
            <Package className="w-6 h-6 text-blue-500 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <p className="text-gray-500 mt-4">Memuat halaman tracking...</p>
        </div>
      </div>
    }>
      <TrackingContent />
    </Suspense>
  )
}