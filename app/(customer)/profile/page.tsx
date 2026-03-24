'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User,
  Mail,
  Phone,
  MapPin,
  Camera,
  Save,
  LogOut,
  Settings,
  Bell,
  Shield,
  HelpCircle,
  ChevronRight,
  Package,
  Calendar,
  Star,
  Award,
  CreditCard,
  Globe,
  Lock,
  Eye,
  EyeOff,
  Edit2,
  X,
  Check,
  AlertCircle,
  Copy,
  Share2,
  QrCode,
  Fingerprint,
  Smartphone,
  Moon,
  Sun,
  Languages,
  Volume2,
  Vibrate,
  Wallet,
  Gift,
  TrendingUp,
  Clock,
  Truck,
  Map,
  Heart,
  Bookmark,
  Download,
  Upload,
  RefreshCw,
  FileText,
  MessageCircle,
  Headphones,
  ThumbsUp,
  Zap,
  Crown,
  Sparkles,
  ChevronLeft
} from 'lucide-react'

interface UserStats {
  totalDeliveries: number
  completedDeliveries: number
  onTimeRate: number
  points: number
  tier: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
  memberSince: string
  lastActive: string
  averageRating: number
  totalSpent: number
  savedMoney: number
  favoriteDestination: string
}

interface NotificationSetting {
  id: string
  title: string
  description: string
  enabled: boolean
}

interface SecuritySetting {
  id: string
  title: string
  description: string
  status: 'active' | 'inactive' | 'setup'
  icon: any
}

const tierColors = {
  Bronze: {
    bg: 'from-amber-700 to-amber-600',
    text: 'text-amber-600',
    light: 'bg-amber-100'
  },
  Silver: {
    bg: 'from-slate-400 to-slate-300',
    text: 'text-slate-600',
    light: 'bg-slate-100'
  },
  Gold: {
    bg: 'from-yellow-500 to-yellow-400',
    text: 'text-yellow-600',
    light: 'bg-yellow-100'
  },
  Platinum: {
    bg: 'from-cyan-500 to-blue-500',
    text: 'text-cyan-600',
    light: 'bg-cyan-100'
  }
}

export default function ProfilePage() {
  const { data: session, update } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })
  const [editMode, setEditMode] = useState(false)
  const [showSettings, setShowSettings] = useState<'profile' | 'settings' | 'security' | 'notifications'>('profile')
  const [darkMode, setDarkMode] = useState(false)
  const [showQR, setShowQR] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  const [stats, setStats] = useState<UserStats>({
    totalDeliveries: 0,
    completedDeliveries: 0,
    onTimeRate: 0,
    points: 0,
    tier: 'Bronze',
    memberSince: new Date().toISOString().split('T')[0],
    lastActive: new Date().toISOString().split('T')[0],
    averageRating: 0,
    totalSpent: 0,
    savedMoney: 0,
    favoriteDestination: '-'
  })

  const [formData, setFormData] = useState({
    name: session?.user?.name || '',
    email: session?.user?.email || '',
    phone: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    company: '',
    taxId: '',
    birthday: '',
    gender: ''
  })

  const [notificationSettings, setNotificationSettings] = useState<NotificationSetting[]>([
    { id: '1', title: 'Push Notifications', description: 'Update pengiriman real-time', enabled: true },
    { id: '2', title: 'Email Updates', description: 'Ringkasan pengiriman harian', enabled: true },
    { id: '3', title: 'SMS Alerts', description: 'Notifikasi penting via SMS', enabled: false },
    { id: '4', title: 'Promo & Offers', description: 'Informasi promo terbaru', enabled: true },
    { id: '5', title: 'Delivery Status', description: 'Perubahan status pengiriman', enabled: true },
    { id: '6', title: 'Payment Confirmation', description: 'Konfirmasi pembayaran', enabled: true }
  ])

  const [securitySettings, setSecuritySettings] = useState<SecuritySetting[]>([
    { id: '1', title: 'Two-Factor Authentication', description: 'Lapisan keamanan tambahan', status: 'inactive', icon: Lock },
    { id: '2', title: 'Biometric Login', description: 'Gunakan sidik jari / face ID', status: 'active', icon: Fingerprint },
    { id: '3', title: 'Login History', description: 'Riwayat login perangkat', status: 'setup', icon: Smartphone },
    { id: '4', title: 'App Lock', description: 'Kunci aplikasi dengan PIN', status: 'inactive', icon: Lock }
  ])

  const [recentActivities, setRecentActivities] = useState([
    { id: 0, action: 'Memuat aktivitas...', time: '', icon: Clock }
  ])

  // Fetch profile data from API
  const fetchProfileData = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true)
      
      // Fetch stats
      const statsResponse = await fetch('/api/customer/stats', { signal })
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setStats(prev => ({
          ...prev,
          totalDeliveries: statsData.totalDeliveries || 0,
          completedDeliveries: statsData.completedDeliveries || 0,
          onTimeRate: statsData.onTimeRate || 0,
          points: statsData.points || 0,
          tier: statsData.tier || 'Bronze',
          memberSince: statsData.memberSince || prev.memberSince,
          totalSpent: statsData.totalSpent || 0
        }))
      }
      
      // Fetch profile
      const profileResponse = await fetch('/api/customer/profile', { signal })
      if (profileResponse.ok) {
        const profileData = await profileResponse.json()
        setFormData(prev => ({
          ...prev,
          phone: profileData.phone || '',
          address: profileData.address || '',
          city: profileData.city || '',
          province: profileData.province || '',
          postalCode: profileData.postalCode || '',
          company: profileData.company || '',
          taxId: profileData.taxId || '',
          birthday: profileData.birthday || '',
          gender: profileData.gender || ''
        }))
      }
      
      // Fetch activities
      const activitiesResponse = await fetch('/api/customer/activities', { signal })
      if (activitiesResponse.ok) {
        const activitiesData = await activitiesResponse.json()
        setRecentActivities(activitiesData.activities || [])
      }
      
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error fetching profile data:', error)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  // Load dark mode from localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode')
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode))
    }
  }, [])

  // Load profile data on mount
  useEffect(() => {
    const controller = new AbortController()
    fetchProfileData(controller.signal)
    return () => controller.abort()
  }, [fetchProfileData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage({ type: '', text: '' })

    // Validation
    if (!formData.name || formData.name.trim().length < 2) {
      setMessage({ type: 'error', text: 'Nama harus diisi minimal 2 karakter' })
      setIsSubmitting(false)
      return
    }
    
    if (formData.phone && !/^[0-9+\s-]{10,15}$/.test(formData.phone)) {
      setMessage({ type: 'error', text: 'Nomor HP tidak valid' })
      setIsSubmitting(false)
      return
    }
    
    if (formData.postalCode && !/^[0-9]{5}$/.test(formData.postalCode)) {
      setMessage({ type: 'error', text: 'Kode pos harus 5 digit angka' })
      setIsSubmitting(false)
      return
    }

    // Cancel any ongoing request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    abortControllerRef.current = new AbortController()

    try {
      // Map frontend fields to API fields
      const apiData = {
        name: formData.name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        postalCode: formData.postalCode,
        dateOfBirth: formData.birthday || null,
        gender: formData.gender,
        preferences: null
      }
      
      const response = await fetch('/api/customer/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify(apiData)
      })

      if (response.ok) {
        await update({ ...session, user: { ...session?.user, name: formData.name } })
        setMessage({ type: 'success', text: 'Profil berhasil diperbarui' })
        setEditMode(false)
      } else {
        const data = await response.json()
        setMessage({ type: 'error', text: data.error || 'Gagal memperbarui profil' })
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error updating profile:', error)
        setMessage({ type: 'error', text: 'Gagal memperbarui profil' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' })
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setMessage({ type: 'success', text: 'Berhasil disalin!' })
    setTimeout(() => setMessage({ type: '', text: '' }), 2000)
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Profil Saya</h1>
          <button
            onClick={() => setShowQR(true)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
          >
            <QrCode className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="pb-24"
      >
        {/* Profile Header Card */}
        <div className="px-4 pt-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 rounded-3xl p-6 text-white relative overflow-hidden"
          >
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-white rounded-full"></div>
              <div className="absolute -left-10 -bottom-10 w-32 h-32 bg-white rounded-full"></div>
            </div>

            <div className="relative">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-4">
                  {/* Profile Photo */}
                  <div className="relative">
                    {session?.user?.image ? (
                      <img
                        src={session.user.image}
                        alt={session.user.name || 'User'}
                        className="w-20 h-20 rounded-2xl object-cover border-4 border-white/20"
                      />
                    ) : (
                      <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border-4 border-white/20">
                        <span className="text-2xl font-bold text-white">
                          {getInitials(session?.user?.name || 'User')}
                        </span>
                      </div>
                    )}
                    <button 
                      onClick={() => {
                        setMessage({ type: 'info', text: 'Fitur upload foto akan segera tersedia' })
                      }}
                      className="absolute -bottom-1 -right-1 w-8 h-8 bg-white rounded-xl flex items-center justify-center text-blue-600 shadow-lg hover:bg-blue-50 transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <div>
                    <h2 className="text-xl font-bold text-white mb-1">
                      {session?.user?.name || 'Pengguna'}
                    </h2>
                    <p className="text-blue-100 text-sm">{session?.user?.email}</p>
                    
                    {/* Tier Badge */}
                    <div className="flex items-center gap-2 mt-2">
                      <div className={`bg-gradient-to-r ${tierColors[stats.tier]?.bg || tierColors.Bronze.bg} px-3 py-1 rounded-full flex items-center gap-1`}>
                        <Crown className="w-3 h-3 text-white" />
                        <span className="text-xs font-semibold text-white">{stats.tier || 'Bronze'} Member</span>
                      </div>
                      <span className="text-xs bg-white/20 backdrop-blur-sm px-2 py-1 rounded-full">
                        ID: {stats.memberSince}
                      </span>
                    </div>
                  </div>
                </div>
                
                <button
                  onClick={() => setEditMode(true)}
                  className="p-2 bg-white/20 backdrop-blur-sm rounded-xl hover:bg-white/30 transition-colors"
                >
                  <Edit2 className="w-4 h-4 text-white" />
                </button>
              </div>

              {/* Points & Stats */}
              <div className="grid grid-cols-3 gap-3 mt-6">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <p className="text-xs text-blue-200 mb-1">Poin Reward</p>
                  <p className="text-lg font-bold text-white">{stats.points.toLocaleString()}</p>
                  <p className="text-[10px] text-blue-200 mt-1">{stats.points > 0 ? `+${Math.floor(stats.points * 0.1)} bulan ini` : 'Mulai kirim'}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <p className="text-xs text-blue-200 mb-1">Pengiriman</p>
                  <p className="text-lg font-bold text-white">{stats.totalDeliveries}</p>
                  <p className="text-[10px] text-blue-200 mt-1">{stats.completedDeliveries} selesai</p>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3">
                  <p className="text-xs text-blue-200 mb-1">Tepat Waktu</p>
                  <p className="text-lg font-bold text-white">{stats.onTimeRate}%</p>
                  <p className="text-[10px] text-blue-200 mt-1">Rating {stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '-'}⭐</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div className="px-4 mt-4">
          <div className="grid grid-cols-4 gap-2">
            <button 
              onClick={() => router.push('/wallet')}
              className="flex flex-col items-center p-3 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Wallet className="w-5 h-5 text-blue-500 mb-1" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Dompet</span>
              <span className="text-[10px] font-semibold text-gray-900 dark:text-white">{stats.totalSpent > 0 ? `Rp ${(stats.totalSpent / 1000000).toFixed(1)}jt` : 'Rp 0'}</span>
            </button>
            <button 
              onClick={() => router.push('/rewards')}
              className="flex flex-col items-center p-3 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Gift className="w-5 h-5 text-purple-500 mb-1" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Rewards</span>
              <span className="text-[10px] font-semibold text-gray-900 dark:text-white">{stats.points > 0 ? `${Math.floor(stats.points / 100)} baru` : '0 baru'}</span>
            </button>
            <button 
              onClick={() => router.push('/analytics')}
              className="flex flex-col items-center p-3 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <TrendingUp className="w-5 h-5 text-green-500 mb-1" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Hemat</span>
              <span className="text-[10px] font-semibold text-gray-900 dark:text-white">{stats.savedMoney > 0 ? `Rp ${(stats.savedMoney / 1000).toFixed(0)}rb` : 'Rp 0'}</span>
            </button>
            <button 
              onClick={() => router.push('/dashboard')}
              className="flex flex-col items-center p-3 bg-white dark:bg-gray-800 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Star className="w-5 h-5 text-yellow-500 mb-1" />
              <span className="text-xs text-gray-600 dark:text-gray-400">Rating</span>
              <span className="text-[10px] font-semibold text-gray-900 dark:text-white">{stats.averageRating > 0 ? stats.averageRating.toFixed(1) : '-'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="px-4 mt-6">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {['profile', 'settings', 'security', 'notifications'].map((tab) => (
              <button
                key={tab}
                onClick={() => setShowSettings(tab as any)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  showSettings === tab
                    ? 'bg-blue-500 text-white'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Content Area */}
        <div className="px-4 mt-4">
          <AnimatePresence mode="wait">
            {showSettings === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                {/* Profile Form */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">INFORMASI PRIBADI</h3>
                  
                  {message.text && (
                    <div className={`mb-4 p-3 rounded-xl flex items-center gap-2 ${
                      message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      <span className="text-sm">{message.text}</span>
                    </div>
                  )}

                  <div className="space-y-4">
                    {/* Name */}
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Nama Lengkap</label>
                      <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <User className="w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          value={formData.name}
                          onChange={handleChange}
                          disabled={!editMode}
                          className="flex-1 bg-transparent text-gray-900 dark:text-white focus:outline-none text-sm"
                          placeholder="Nama lengkap"
                        />
                      </div>
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Email</label>
                      <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <input
                          type="email"
                          value={formData.email}
                          disabled
                          className="flex-1 bg-transparent text-gray-900 dark:text-white text-sm opacity-60"
                        />
                      </div>
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Nomor HP</label>
                      <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          disabled={!editMode}
                          className="flex-1 bg-transparent text-gray-900 dark:text-white focus:outline-none text-sm"
                        />
                      </div>
                    </div>

                    {/* Birthday & Gender */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Tanggal Lahir</label>
                        <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <input
                            type="date"
                            name="birthday"
                            value={formData.birthday}
                            onChange={handleChange}
                            disabled={!editMode}
                            className="flex-1 bg-transparent text-gray-900 dark:text-white focus:outline-none text-sm"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Jenis Kelamin</label>
                        <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                          <User className="w-4 h-4 text-gray-400" />
                          <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            disabled={!editMode}
                            className="flex-1 bg-transparent text-gray-900 dark:text-white focus:outline-none text-sm"
                          >
                            <option>Laki-laki</option>
                            <option>Perempuan</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Alamat</label>
                      <div className="flex items-start gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <MapPin className="w-4 h-4 text-gray-400 mt-0.5" />
                        <textarea
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          disabled={!editMode}
                          rows={2}
                          className="flex-1 bg-transparent text-gray-900 dark:text-white focus:outline-none text-sm resize-none"
                        />
                      </div>
                    </div>

                    {/* City & Province */}
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Kota</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          disabled={!editMode}
                          className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Provinsi</label>
                        <input
                          type="text"
                          name="province"
                          value={formData.province}
                          onChange={handleChange}
                          disabled={!editMode}
                          className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none text-sm"
                        />
                      </div>
                    </div>

                    {/* Postal Code */}
                    <div>
                      <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Kode Pos</label>
                      <input
                        type="text"
                        name="postalCode"
                        value={formData.postalCode}
                        onChange={handleChange}
                        disabled={!editMode}
                        className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none text-sm"
                      />
                    </div>

                    {/* Company Info */}
                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                      <h4 className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-3">INFORMASI PERUSAHAAN</h4>
                      
                      <div className="space-y-3">
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Nama Perusahaan</label>
                          <input
                            type="text"
                            name="company"
                            value={formData.company}
                            onChange={handleChange}
                            disabled={!editMode}
                            className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none text-sm"
                          />
                        </div>
                        
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">NPWP</label>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              name="taxId"
                              value={formData.taxId}
                              onChange={handleChange}
                              disabled={!editMode}
                              className="flex-1 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-900 dark:text-white focus:outline-none text-sm"
                            />
                            <button
                              onClick={() => copyToClipboard(formData.taxId)}
                              className="p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-500 hover:text-blue-500 transition-colors"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {editMode && (
                      <div className="flex gap-3 pt-3">
                        <button
                          onClick={() => setEditMode(false)}
                          className="flex-1 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                          Batal
                        </button>
                        <button
                          onClick={handleSubmit}
                          disabled={isSubmitting}
                          className="flex-1 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                          {isSubmitting ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                          ) : (
                            <>
                              <Save className="w-4 h-4" />
                              Simpan
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">AKTIVITAS TERKINI</h3>
                  <div className="space-y-3">
                    {recentActivities.length === 0 ? (
                      <p className="text-sm text-gray-500 text-center py-4">Belum ada aktivitas</p>
                    ) : (
                      recentActivities.map((activity) => (
                        <div key={activity.id} className="flex items-center gap-3">
                          <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg">
                            <Clock className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-900 dark:text-white">{activity.action}</p>
                            <p className="text-xs text-gray-500">{activity.time}</p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {showSettings === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                {/* Appearance */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">TAMPILAN</h3>
                  
                  <div className="space-y-3">
                    <button
                      onClick={async () => {
                        const newMode = !darkMode
                        setDarkMode(newMode)
                        localStorage.setItem('darkMode', JSON.stringify(newMode))
                        
                        // Try to save to API (non-blocking)
                        try {
                          await fetch('/api/customer/settings', {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ darkMode: newMode })
                          })
                        } catch (e) {
                          // Ignore API errors, localStorage already saved
                        }
                      }}
                      className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        {darkMode ? <Moon className="w-5 h-5 text-gray-600" /> : <Sun className="w-5 h-5 text-gray-600" />}
                        <span className="text-sm text-gray-700 dark:text-gray-300">Mode Gelap</span>
                      </div>
                      <div className={`w-12 h-6 rounded-full transition-colors ${darkMode ? 'bg-blue-500' : 'bg-gray-300'}`}>
                        <div className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform ${darkMode ? 'translate-x-6' : ''}`} />
                      </div>
                    </button>

                    <button 
                      onClick={() => setMessage({ type: 'info', text: 'Fitur bahasa akan segera tersedia' })}
                      className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <Languages className="w-5 h-5 text-gray-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Bahasa</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">Indonesia</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </button>
                  </div>
                </div>

                {/* Notifications Summary */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">NOTIFIKASI</h3>
                  
                  <div className="space-y-3">
                    {notificationSettings.slice(0, 3).map((setting) => (
                      <div key={setting.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{setting.title}</p>
                          <p className="text-xs text-gray-500">{setting.description}</p>
                        </div>
                        <div className={`w-12 h-6 rounded-full transition-colors ${setting.enabled ? 'bg-blue-500' : 'bg-gray-300'}`}>
                          <div className={`w-6 h-6 rounded-full bg-white shadow transform transition-transform ${setting.enabled ? 'translate-x-6' : ''}`} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Preferences */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">PREFERENSI</h3>
                  
                  <div className="space-y-3">
                    <button 
                      onClick={() => setShowSettings('notifications')}
                      className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <Volume2 className="w-5 h-5 text-gray-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Suara & Getar</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>

                    <button 
                      onClick={() => router.push('/locations')}
                      className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <Map className="w-5 h-5 text-gray-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Alamat Favorit</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>

                    <button 
                      onClick={() => router.push('/deliveries')}
                      className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <Heart className="w-5 h-5 text-gray-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Pengiriman Favorit</span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {showSettings === 'security' && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                {/* Security Status */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">KEAMANAN AKUN</h3>
                  
                  {/* Security Score */}
                  <div className="mb-6 p-4 bg-gradient-to-r from-green-500 to-cyan-500 rounded-xl text-white">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm opacity-90">Skor Keamanan</span>
                      <Shield className="w-5 h-5" />
                    </div>
                    <p className="text-2xl font-bold">85%</p>
                    <p className="text-xs opacity-90 mt-1">Aktifkan 2FA untuk meningkatkan keamanan</p>
                  </div>

                  {/* Security Settings */}
                  <div className="space-y-3">
                    {securitySettings.map((setting) => (
                      <button 
                        key={setting.id}
                        onClick={() => {
                          if (setting.id === '1') {
                            setMessage({ type: 'info', text: 'Fitur 2FA akan segera tersedia' })
                          } else if (setting.id === '2') {
                            setMessage({ type: 'info', text: 'Pengaturan biometric aktif' })
                          } else if (setting.id === '3') {
                            setMessage({ type: 'info', text: 'Riwayat login dimuat dari server' })
                          } else if (setting.id === '4') {
                            setMessage({ type: 'info', text: 'Fitur App Lock akan segera tersedia' })
                          }
                        }}
                        className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <setting.icon className="w-5 h-5 text-gray-600" />
                          <div className="text-left">
                            <p className="text-sm font-medium text-gray-900 dark:text-white">{setting.title}</p>
                            <p className="text-xs text-gray-500">{setting.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {setting.status === 'active' && (
                            <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">Aktif</span>
                          )}
                          {setting.status === 'inactive' && (
                            <span className="text-xs text-gray-600 bg-gray-200 px-2 py-1 rounded-full">Nonaktif</span>
                          )}
                          {setting.status === 'setup' && (
                            <span className="text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">Atur</span>
                          )}
                          <ChevronRight className="w-4 h-4 text-gray-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Login History */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">RIWAYAT LOGIN</h3>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Smartphone className="w-5 h-5 text-gray-600" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">iPhone 13 - Jakarta</p>
                          <p className="text-xs text-gray-500">20 Jan 2024, 14:30 WIB</p>
                        </div>
                      </div>
                      <span className="text-xs text-green-600">Sekarang</span>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Smartphone className="w-5 h-5 text-gray-600" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Chrome - Windows</p>
                          <p className="text-xs text-gray-500">19 Jan 2024, 09:15 WIB</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {showSettings === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                {/* Notification Settings */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">PENGATURAN NOTIFIKASI</h3>
                  
                  <div className="space-y-4">
                    {notificationSettings.map((setting) => (
                      <div key={setting.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-900 dark:text-white">{setting.title}</p>
                          <p className="text-xs text-gray-500">{setting.description}</p>
                        </div>
                        <button
                          onClick={async () => {
                            const currentSetting = notificationSettings.find(s => s.id === setting.id)
                            if (!currentSetting) return
                            
                            // Optimistic update
                            setNotificationSettings(prev =>
                              prev.map(s =>
                                s.id === setting.id ? { ...s, enabled: !s.enabled } : s
                              )
                            )
                            
                            // Call API (fallback to message if no API)
                            try {
                              await fetch('/api/customer/settings', {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ notificationId: setting.id, enabled: !currentSetting.enabled })
                              })
                            } catch (e) {
                              // Revert on error
                              setNotificationSettings(prev =>
                                prev.map(s =>
                                  s.id === setting.id ? { ...s, enabled: currentSetting.enabled } : s
                                )
                              )
                              setMessage({ type: 'error', text: 'Gagal menyimpan pengaturan' })
                            }
                          }}
                          className={`relative w-12 h-6 rounded-full transition-colors ${
                            setting.enabled ? 'bg-blue-500' : 'bg-gray-300'
                          }`}
                        >
                          <div
                            className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
                              setting.enabled ? 'translate-x-6' : ''
                            }`}
                          />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notification Schedule */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">JADWAL NOTIFIKASI</h3>
                  
                  <div className="space-y-3">
                    <button className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Bell className="w-5 h-5 text-gray-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Mode Senyap</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">22:00 - 06:00</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </button>

                    <button className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-gray-600" />
                        <span className="text-sm text-gray-700 dark:text-gray-300">Ringkasan Harian</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">08:00</span>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout Button */}
        <div className="px-4 mt-6">
          <button
            onClick={handleSignOut}
            className="w-full py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Keluar dari Akun
          </button>
        </div>

        {/* App Info */}
        <div className="px-4 mt-4 text-center">
          <p className="text-xs text-gray-400">Versi 2.0.1</p>
          <p className="text-xs text-gray-400 mt-1">© 2024 KirimCepat. All rights reserved.</p>
        </div>
      </motion.div>

      {/* QR Code Modal */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowQR(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-3xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">QR Code Profil</h3>
                <button
                  onClick={() => setShowQR(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* QR Code Placeholder */}
              <div className="bg-gradient-to-br from-blue-500 to-cyan-400 p-4 rounded-2xl mb-4">
                <div className="bg-white p-4 rounded-xl">
                  <div className="w-full aspect-square bg-gray-200 flex items-center justify-center">
                    <QrCode className="w-32 h-32 text-gray-400" />
                  </div>
                </div>
              </div>

              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-4">
                Scan QR code ini untuk melihat profil dan melakukan transaksi
              </p>

              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    setMessage({ type: 'info', text: 'Fitur download QR akan segera tersedia' })
                  }}
                  className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Simpan
                </button>
                <button 
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: 'QR Code Profil KirimCepat',
                        text: 'Scan QR ini untuk melihat profil saya di KirimCepat',
                        url: window.location.origin + '/profile'
                      })
                    } else {
                      copyToClipboard(window.location.origin + '/profile')
                    }
                  }}
                  className="flex-1 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Share2 className="w-4 h-4" />
                  Bagikan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}