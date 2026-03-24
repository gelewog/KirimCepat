'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Building, 
  Calendar,
  Camera,
  Save,
  Loader2,
  Check,
  Edit3,
  Globe,
  Briefcase,
  Award,
  Clock,
  Shield,
  Key,
  Bell,
  Lock,
  Eye,
  EyeOff,
  Download,
  Upload,
  Trash2,
  Github,
  Twitter,
  Linkedin,
  Instagram,
  Link2,
  X,
  ChevronRight,
  Settings,
  Activity,
  Smartphone,
  Laptop,
  LogOut,
  FileText,
  CreditCard,
  Heart,
  Share2,
  MoreHorizontal,
  AlertCircle,
  CheckCircle,
  XCircle,
  HelpCircle,
  Moon,
  Sun,
  Zap,
  Target,
  TrendingUp,
  Users,
  Package,
  Truck,
  DollarSign
} from 'lucide-react'
import Image from 'next/image'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'
import { Line, Doughnut } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
)

interface AdminProfile {
  id: number
  userId: number
  profilePhoto: string | null
  coverPhoto: string | null
  dateOfBirth: string | null
  gender: string | null
  phone: string | null
  address: string | null
  city: string | null
  province: string | null
  postalCode: string | null
  department: string | null
  position: string | null
  bio: string | null
  socialMedia: {
    github?: string
    twitter?: string
    linkedin?: string
    instagram?: string
    website?: string
  } | null
  preferences: {
    notifications: boolean
    twoFactor: boolean
    darkMode: boolean
    emailAlerts: boolean
  } | null
}

interface UserData {
  id: number
  name: string
  email: string
  role: string
  status: string
  lastLogin: string | null
  createdAt: string
}

interface ActivityLog {
  id: number
  action: string
  details: string
  ipAddress: string
  device: string
  location: string
  timestamp: string
  status: 'success' | 'warning' | 'error'
}

interface PerformanceMetric {
  label: string
  value: number
  change: number
  icon: React.ReactNode
  color: string
}

export default function ProfilePage() {
  const { data: session, status, update } = useSession()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [notificationType, setNotificationType] = useState<'success' | 'error' | 'info'>('success')
  
  const [user, setUser] = useState<UserData | null>(null)
  const [profile, setProfile] = useState<AdminProfile | null>(null)
  const [activities, setActivities] = useState<ActivityLog[]>([])
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false
  })
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    dateOfBirth: '',
    gender: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    department: '',
    position: '',
    bio: '',
    socialMedia: {
      github: '',
      twitter: '',
      linkedin: '',
      instagram: '',
      website: ''
    },
    preferences: {
      notifications: true,
      twoFactor: false,
      darkMode: false,
      emailAlerts: true
    }
  })

  // Performance metrics
  const metrics: PerformanceMetric[] = [
    {
      label: 'Total Pengiriman',
      value: 1247,
      change: 12.5,
      icon: <Package className="w-4 h-4" />,
      color: 'from-blue-500 to-cyan-500'
    },
    {
      label: 'Kurir Aktif',
      value: 24,
      change: 8.2,
      icon: <Truck className="w-4 h-4" />,
      color: 'from-green-500 to-emerald-500'
    },
    {
      label: 'Pelanggan Baru',
      value: 156,
      change: -3.1,
      icon: <Users className="w-4 h-4" />,
      color: 'from-purple-500 to-pink-500'
    },
    {
      label: 'Pendapatan',
      value: 45250000,
      change: 15.3,
      icon: <DollarSign className="w-4 h-4" />,
      color: 'from-orange-500 to-red-500'
    }
  ]

  // Chart data
  const activityData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Aktivitas',
        data: [65, 78, 90, 85, 92, 105],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  }

  const distributionData = {
    labels: ['Pengiriman', 'Kurir', 'Pelanggan', 'Laporan'],
    datasets: [
      {
        data: [45, 25, 20, 10],
        backgroundColor: [
          '#6366f1',
          '#10b981',
          '#f59e0b',
          '#ef4444'
        ],
        borderWidth: 0
      }
    ]
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          display: true,
          color: 'rgba(156, 163, 175, 0.1)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  }

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchProfile()
      fetchActivities()
    }
  }, [session])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/auth/me')
      const data = await res.json()
      
      if (res.ok) {
        setUser(data.user)
        setProfile(data.adminProfile)
        
        // Fetch activities after user is set
        fetchActivities(data.user.id)
        
        // Populate form data
        setFormData({
          name: data.user?.name || '',
          phone: data.adminProfile?.phone || '',
          dateOfBirth: data.adminProfile?.dateOfBirth?.split('T')[0] || '',
          gender: data.adminProfile?.gender || '',
          address: data.adminProfile?.address || '',
          city: data.adminProfile?.city || '',
          province: data.adminProfile?.province || '',
          postalCode: data.adminProfile?.postalCode || '',
          department: data.adminProfile?.department || '',
          position: data.adminProfile?.position || '',
          bio: data.adminProfile?.bio || '',
          socialMedia: data.adminProfile?.socialMedia || {
            github: '',
            twitter: '',
            linkedin: '',
            instagram: '',
            website: ''
          },
          preferences: data.adminProfile?.preferences || {
            notifications: true,
            twoFactor: false,
            darkMode: false,
            emailAlerts: true
          }
        })
      }
    } catch (error) {
      console.error('Error fetching profile:', error)
      showNotificationMessage('Gagal memuat profil', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchActivities = async (userId?: number) => {
    try {
      // Ambil aktivitas hanya untuk user yang sedang login
      const id = userId || user?.id
      const url = id ? `/api/admin/activities?userId=${id}` : '/api/admin/activities'
      
      const res = await fetch(url)
      const data = await res.json()
      if (res.ok) {
        setActivities(data)
      }
    } catch (error) {
      console.error('Error fetching activities:', error)
    }
  }

  const showNotificationMessage = (message: string, type: 'success' | 'error' | 'info') => {
    setNotificationMessage(message)
    setNotificationType(type)
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 3000)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    if (name.includes('.')) {
      const [parent, child] = name.split('.')
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: value
        }
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'profilePhoto' | 'coverPhoto') => {
    const file = e.target.files?.[0]
    if (!file) return

    // Validate file
    if (!file.type.startsWith('image/')) {
      showNotificationMessage('File harus berupa gambar', 'error')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      showNotificationMessage('Ukuran file maksimal 5MB', 'error')
      return
    }

    setUploadingPhoto(true)
    setUploadProgress(0)

    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + 10
      })
    }, 100)

    try {
      const formDataUpload = new FormData()
      formDataUpload.append('file', file)
      formDataUpload.append('type', type)

      const res = await fetch('/api/admin/profile/photo', {
        method: 'POST',
        body: formDataUpload,
      })

      clearInterval(interval)
      setUploadProgress(100)

      if (res.ok) {
        const data = await res.json()
        
        setProfile(prev => prev ? { ...prev, [type]: data.url } : null)
        
        await fetch('/api/admin/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [type]: data.url })
        })
        
        showNotificationMessage('Foto berhasil diupload', 'success')
      }
    } catch (error) {
      console.error('Error uploading photo:', error)
      showNotificationMessage('Gagal mengupload foto', 'error')
    } finally {
      setTimeout(() => {
        setUploadingPhoto(false)
        setUploadProgress(0)
      }, 500)
    }
  }

  const handleRemovePhoto = async (type: 'profilePhoto' | 'coverPhoto') => {
    try {
      await fetch('/api/admin/profile/photo', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      })

      setProfile(prev => prev ? { ...prev, [type]: null } : null)
      showNotificationMessage('Foto berhasil dihapus', 'success')
    } catch (error) {
      console.error('Error removing photo:', error)
      showNotificationMessage('Gagal menghapus foto', 'error')
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      // Update user name
      await fetch('/api/users/' + user?.id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name })
      })

      // Update admin profile
      const res = await fetch('/api/admin/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: formData.phone,
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          address: formData.address,
          city: formData.city,
          province: formData.province,
          postalCode: formData.postalCode,
          department: formData.department,
          position: formData.position,
          bio: formData.bio,
          socialMedia: formData.socialMedia,
          preferences: formData.preferences
        })
      })

      if (res.ok) {
        setIsEditing(false)
        await update({ name: formData.name })
        showNotificationMessage('Profil berhasil diperbarui', 'success')
        fetchProfile()
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      showNotificationMessage('Gagal menyimpan profil', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showNotificationMessage('Password baru tidak cocok', 'error')
      return
    }

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        })
      })

      if (res.ok) {
        showNotificationMessage('Password berhasil diubah', 'success')
        setShowPasswordModal(false)
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
      } else {
        showNotificationMessage('Gagal mengubah password', 'error')
      }
    } catch (error) {
      console.error('Error changing password:', error)
      showNotificationMessage('Terjadi kesalahan', 'error')
    }
  }

  const handleExportData = async () => {
    try {
      const res = await fetch('/api/admin/profile/export')
      const blob = await res.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `profile-data-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      showNotificationMessage('Data berhasil diekspor', 'success')
    } catch (error) {
      console.error('Error exporting data:', error)
      showNotificationMessage('Gagal mengekspor data', 'error')
    }
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          {/* Animated loader */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-20 h-20 border-4 border-indigo-200 border-t-indigo-600 rounded-full"
          />
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.5 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-pulse" />
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Notification Toast */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-3 px-6 py-4 rounded-xl shadow-2xl ${
              notificationType === 'success' 
                ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                : notificationType === 'error'
                ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white'
                : 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white'
            }`}
          >
            {notificationType === 'success' ? (
              <CheckCircle className="w-5 h-5" />
            ) : notificationType === 'error' ? (
              <XCircle className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="font-medium">{notificationMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="max-w-7xl mx-auto p-6 space-y-6"
      >
        {/* Header with Tabs */}
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                Profil Saya
              </h1>
              <p className="text-gray-500 dark:text-gray-400 mt-1">
                Kelola informasi profil dan pengaturan akun Anda
              </p>
            </div>
            
            <div className="flex items-center space-x-3 mt-4 md:mt-0">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleExportData}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Ekspor Data</span>
              </motion.button>
              
              {!isEditing ? (
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profil</span>
                </motion.button>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      setIsEditing(false)
                      fetchProfile()
                    }}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Batal
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl shadow-lg hover:shadow-xl disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    <span>{saving ? 'Menyimpan...' : 'Simpan'}</span>
                  </motion.button>
                </>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-6 mt-6 border-b border-gray-200 dark:border-gray-700">
            {[
              { id: 'profile', label: 'Profil', icon: User },
              { id: 'analytics', label: 'Analytics', icon: TrendingUp },
              { id: 'activity', label: 'Aktivitas', icon: Activity },
              { id: 'security', label: 'Keamanan', icon: Shield },
              { id: 'settings', label: 'Pengaturan', icon: Settings }
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <motion.button
                  key={tab.id}
                  whileHover={{ y: -2 }}
                  whileTap={{ y: 0 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </motion.button>
              )
            })}
          </div>
        </motion.div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6"
            >
              {/* Left Column - Profile Card */}
              <div className="lg:col-span-1 space-y-6">
                {/* Profile Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                  {/* Cover Photo */}
                  <div className="relative h-32 bg-gradient-to-r from-indigo-500 to-purple-600">
                    {profile?.coverPhoto ? (
                      <Image 
                        src={profile.coverPhoto} 
                        alt="Cover" 
                        fill
                        className="object-cover"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-white/30 text-sm">Cover Photo</span>
                      </div>
                    )}
                    
                    {isEditing && (
                      <div className="absolute bottom-2 right-2 flex space-x-2">
                        <motion.label
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          className="cursor-pointer p-2 bg-white/90 dark:bg-gray-800/90 rounded-full shadow-lg hover:bg-white transition-colors"
                        >
                          <Camera className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                          <input 
                            ref={coverInputRef}
                            type="file" 
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handlePhotoUpload(e, 'coverPhoto')}
                            disabled={uploadingPhoto}
                          />
                        </motion.label>
                        {profile?.coverPhoto && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleRemovePhoto('coverPhoto')}
                            className="p-2 bg-white/90 dark:bg-gray-800/90 rounded-full shadow-lg hover:bg-white transition-colors"
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </motion.button>
                        )}
                      </div>
                    )}

                    {/* Upload Progress */}
                    {uploadingPhoto && (
                      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/30">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${uploadProgress}%` }}
                          className="h-full bg-white"
                        />
                      </div>
                    )}
                  </div>
                  
                  {/* Profile Photo */}
                  <div className="px-6 pb-6">
                    <div className="relative -mt-16 mb-4">
                      <div className="relative w-32 h-32 mx-auto">
                        <div className="w-32 h-32 rounded-2xl overflow-hidden border-4 border-white dark:border-gray-800 shadow-xl">
                          {profile?.profilePhoto ? (
                            <Image 
                              src={profile.profilePhoto} 
                              alt={user?.name || 'Profile'} 
                              width={128}
                              height={128}
                              className="object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center">
                              <span className="text-white text-4xl font-bold">
                                {user?.name?.charAt(0) || 'A'}
                              </span>
                            </div>
                          )}
                        </div>
                        
                        {isEditing && (
                          <div className="absolute -bottom-2 -right-2 flex space-x-1">
                            <motion.label
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              className="cursor-pointer p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:bg-gray-50 transition-colors"
                            >
                              <Camera className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                              <input 
                                ref={fileInputRef}
                                type="file" 
                                accept="image/*"
                                className="hidden"
                                onChange={(e) => handlePhotoUpload(e, 'profilePhoto')}
                                disabled={uploadingPhoto}
                              />
                            </motion.label>
                            {profile?.profilePhoto && (
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleRemovePhoto('profilePhoto')}
                                className="p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:bg-gray-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4 text-red-500" />
                              </motion.button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                        {user?.name}
                      </h2>
                      <p className="text-gray-500 dark:text-gray-400">{user?.email}</p>
                      
                      <div className="flex items-center justify-center gap-2 mt-3">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          user?.role === 'SUPER_ADMIN'
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                            : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                        }`}>
                          <Shield className="w-3 h-3 mr-1" />
                          {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin'}
                        </span>
                        
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                          user?.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                        }`}>
                          <CheckCircle className="w-3 h-3 mr-1" />
                          {user?.status}
                        </span>
                      </div>
                    </div>
                    
                    {/* Bio */}
                    {profile?.bio && (
                      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                        <p className="text-sm text-gray-600 dark:text-gray-300 italic">
                          "{profile.bio}"
                        </p>
                      </div>
                    )}
                    
                    {/* Contact Info */}
                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                      <div className="space-y-3">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <Mail className="w-4 h-4 mr-3 text-gray-400" />
                          {user?.email}
                        </div>
                        {profile?.phone && (
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <Phone className="w-4 h-4 mr-3 text-gray-400" />
                            {profile.phone}
                          </div>
                        )}
                        {profile?.city && (
                          <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                            <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                            {profile.city}, {profile.province}
                          </div>
                        )}
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <Calendar className="w-4 h-4 mr-3 text-gray-400" />
                          Bergabung {user?.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy', { locale: id }) : '-'}
                        </div>
                      </div>
                    </div>
                    
                    {/* Social Media */}
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                        Social Media
                      </h4>
                      <div className="flex justify-center space-x-3">
                        {formData.socialMedia.github && (
                          <motion.a
                            whileHover={{ y: -2 }}
                            href={formData.socialMedia.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                          >
                            <Github className="w-4 h-4" />
                          </motion.a>
                        )}
                        {formData.socialMedia.twitter && (
                          <motion.a
                            whileHover={{ y: -2 }}
                            href={formData.socialMedia.twitter}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                          >
                            <Twitter className="w-4 h-4" />
                          </motion.a>
                        )}
                        {formData.socialMedia.linkedin && (
                          <motion.a
                            whileHover={{ y: -2 }}
                            href={formData.socialMedia.linkedin}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                          >
                            <Linkedin className="w-4 h-4" />
                          </motion.a>
                        )}
                        {formData.socialMedia.instagram && (
                          <motion.a
                            whileHover={{ y: -2 }}
                            href={formData.socialMedia.instagram}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                          >
                            <Instagram className="w-4 h-4" />
                          </motion.a>
                        )}
                        {formData.socialMedia.website && (
                          <motion.a
                            whileHover={{ y: -2 }}
                            href={formData.socialMedia.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                          >
                            <Globe className="w-4 h-4" />
                          </motion.a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Statistik Cepat
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Login Terakhir</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {user?.lastLogin ? format(new Date(user.lastLogin), 'dd MMM yyyy, HH:mm') : '-'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Total Aktivitas</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {activities.length} kegiatan
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Perangkat Terdaftar</span>
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        3 perangkat
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">2FA Status</span>
                      <span className={`text-sm font-medium ${
                        formData.preferences.twoFactor
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-yellow-600 dark:text-yellow-400'
                      }`}>
                        {formData.preferences.twoFactor ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Forms */}
              <div className="lg:col-span-2 space-y-6">
                {/* Personal Information */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-800/50">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Informasi Pribadi
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {isEditing ? 'Edit data pribadi Anda' : 'Data pribadi Anda'}
                    </p>
                  </div>
                  
                  <div className="p-6 space-y-6">
                    {/* Bio */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Bio
                      </label>
                      <textarea
                        name="bio"
                        value={formData.bio || ''}
                        onChange={handleChange}
                        disabled={!isEditing}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                        placeholder="Ceritakan sedikit tentang diri Anda..."
                      />
                    </div>

                    {/* Basic Info Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Nama Lengkap
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                            placeholder="Nama lengkap Anda"
                          />
                          <User className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Nomor Telepon
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                            placeholder="Nomor telepon"
                          />
                          <Phone className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Tanggal Lahir
                        </label>
                        <div className="relative">
                          <input
                            type="date"
                            name="dateOfBirth"
                            value={formData.dateOfBirth}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                          />
                          <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Jenis Kelamin
                        </label>
                        <select
                          name="gender"
                          value={formData.gender}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                        >
                          <option value="">Pilih jenis kelamin</option>
                          <option value="LAKI_LAKI">Laki-laki</option>
                          <option value="PEREMPUAN">Perempuan</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Address Information */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-800/50">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Alamat
                    </h3>
                  </div>
                  
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Alamat Lengkap
                        </label>
                        <textarea
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          disabled={!isEditing}
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                          placeholder="Alamat lengkap Anda"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Kota
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                          placeholder="Kota"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Provinsi
                        </label>
                        <input
                          type="text"
                          name="province"
                          value={formData.province}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                          placeholder="Provinsi"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Kode Pos
                        </label>
                        <input
                          type="text"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleChange}
                          disabled={!isEditing}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                          placeholder="Kode pos"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Work Information */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-800/50">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      Informasi Pekerjaan
                    </h3>
                  </div>
                  
                  <div className="p-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Departemen
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            name="department"
                            value={formData.department}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                            placeholder="Departemen"
                          />
                          <Building className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Posisi
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            name="position"
                            value={formData.position}
                            onChange={handleChange}
                            disabled={!isEditing}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:bg-gray-100 dark:disabled:bg-gray-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent disabled:cursor-not-allowed"
                            placeholder="Posisi"
                          />
                          <Briefcase className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Social Media */}
                {isEditing && (
                  <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-800/50">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        Social Media
                      </h3>
                    </div>
                    
                    <div className="p-6">
                      <div className="grid grid-cols-1 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            GitHub
                          </label>
                          <div className="relative">
                            <input
                              type="url"
                              name="socialMedia.github"
                              value={formData.socialMedia.github}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="https://github.com/username"
                            />
                            <Github className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Twitter
                          </label>
                          <div className="relative">
                            <input
                              type="url"
                              name="socialMedia.twitter"
                              value={formData.socialMedia.twitter}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="https://twitter.com/username"
                            />
                            <Twitter className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            LinkedIn
                          </label>
                          <div className="relative">
                            <input
                              type="url"
                              name="socialMedia.linkedin"
                              value={formData.socialMedia.linkedin}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="https://linkedin.com/in/username"
                            />
                            <Linkedin className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Instagram
                          </label>
                          <div className="relative">
                            <input
                              type="url"
                              name="socialMedia.instagram"
                              value={formData.socialMedia.instagram}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="https://instagram.com/username"
                            />
                            <Instagram className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Website
                          </label>
                          <div className="relative">
                            <input
                              type="url"
                              name="socialMedia.website"
                              value={formData.socialMedia.website}
                              onChange={handleChange}
                              className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                              placeholder="https://example.com"
                            />
                            <Globe className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Performance Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {metrics.map((metric, index) => (
                  <motion.div
                    key={index}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-r ${metric.color} bg-opacity-10`}>
                        {metric.icon}
                      </div>
                      <span className={`text-sm font-medium ${
                        metric.change >= 0 
                          ? 'text-green-600 dark:text-green-400' 
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {metric.change >= 0 ? '+' : ''}{metric.change}%
                      </span>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {metric.value.toLocaleString()}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {metric.label}
                    </p>
                  </motion.div>
                ))}
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Aktivitas Bulanan
                  </h3>
                  <div className="h-64">
                    <Line data={activityData} options={chartOptions} />
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                    Distribusi Data
                  </h3>
                  <div className="h-64">
                    <Doughnut data={distributionData} options={{
                      ...chartOptions,
                      cutout: '60%'
                    }} />
                  </div>
                </div>
              </div>

              {/* Recent Activity Summary */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
                  Ringkasan Aktivitas
                </h3>
                <div className="space-y-4">
                  {activities.slice(0, 5).map((activity) => (
                    <div key={activity.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          activity.status === 'success' ? 'bg-green-500' :
                          activity.status === 'warning' ? 'bg-yellow-500' : 'bg-red-500'
                        }`} />
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {activity.action}
                        </span>
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-500">
                        {format(new Date(activity.timestamp), 'HH:mm')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-800/50">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Log Aktivitas
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Riwayat aktivitas Anda dalam sistem
                </p>
              </div>
              
              <div className="p-6">
                <div className="space-y-4">
                  {activities.map((activity, index) => (
                    <motion.div
                      key={activity.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="flex items-start space-x-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl"
                    >
                      <div className={`p-2 rounded-lg ${
                        activity.status === 'success' ? 'bg-green-100 dark:bg-green-900/30' :
                        activity.status === 'warning' ? 'bg-yellow-100 dark:bg-yellow-900/30' :
                        'bg-red-100 dark:bg-red-900/30'
                      }`}>
                        {activity.status === 'success' ? (
                          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                        ) : activity.status === 'warning' ? (
                          <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                        ) : (
                          <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                        )}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                            {activity.action}
                          </h4>
                          <span className="text-xs text-gray-500 dark:text-gray-500">
                            {format(new Date(activity.timestamp), 'dd MMM yyyy, HH:mm:ss', { locale: id })}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {activity.details}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 dark:text-gray-500">
                          <span className="flex items-center gap-1">
                            <Smartphone className="w-3 h-3" />
                            {activity.device}
                          </span>
                          <span className="flex items-center gap-1">
                            <Globe className="w-3 h-3" />
                            {activity.ipAddress}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {activity.location}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'security' && (
            <motion.div
              key="security"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Password Change */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Keamanan Akun
                  </h3>
                </div>
                
                <div className="p-6">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Password Saat Ini
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.current ? 'text' : 'password'}
                          value={passwordData.currentPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                          className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Masukkan password saat ini"
                        />
                        <Lock className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, current: !showPassword.current })}
                          className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword.current ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Password Baru
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.new ? 'text' : 'password'}
                          value={passwordData.newPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                          className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Masukkan password baru"
                        />
                        <Key className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, new: !showPassword.new })}
                          className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword.new ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Konfirmasi Password Baru
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword.confirm ? 'text' : 'password'}
                          value={passwordData.confirmPassword}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                          className="w-full pl-10 pr-12 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                          placeholder="Konfirmasi password baru"
                        />
                        <Key className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                        <button
                          type="button"
                          onClick={() => setShowPassword({ ...showPassword, confirm: !showPassword.confirm })}
                          className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword.confirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>
                    
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleChangePassword}
                      className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl shadow-lg hover:shadow-xl"
                    >
                      Ubah Password
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Two Factor Authentication */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        Two-Factor Authentication
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Tambahkan lapisan keamanan ekstra pada akun Anda
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.preferences.twoFactor}
                        onChange={(e) => setFormData({
                          ...formData,
                          preferences: { ...formData.preferences, twoFactor: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>
              </div>

              {/* Active Sessions */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Sesi Aktif
                  </h3>
                </div>
                
                <div className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <Laptop className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            Windows PC - Chrome
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            Jakarta, Indonesia • Aktif sekarang
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">
                        Current
                      </span>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                      <div className="flex items-center gap-4">
                        <Smartphone className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">
                            iPhone 13 - Safari
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-500">
                            Bandung, Indonesia • 2 jam yang lalu
                          </p>
                        </div>
                      </div>
                      <button className="text-sm text-red-600 hover:text-red-700">
                        Revoke
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden shadow-lg"
            >
              <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-gray-50 to-transparent dark:from-gray-800/50">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Pengaturan Aplikasi
                </h3>
              </div>
              
              <div className="p-6">
                <div className="space-y-6">
                  {/* Notifications */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <Bell className="w-5 h-5 text-gray-400 mt-1" />
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          Notifikasi
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Terima notifikasi dari sistem
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.preferences.notifications}
                        onChange={(e) => setFormData({
                          ...formData,
                          preferences: { ...formData.preferences, notifications: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  
                  {/* Email Alerts */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <Mail className="w-5 h-5 text-gray-400 mt-1" />
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          Email Alerts
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Terima pemberitahuan via email
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.preferences.emailAlerts}
                        onChange={(e) => setFormData({
                          ...formData,
                          preferences: { ...formData.preferences, emailAlerts: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                  
                  {/* Dark Mode */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-start gap-4">
                      <Moon className="w-5 h-5 text-gray-400 mt-1" />
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                          Dark Mode
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Gunakan tema gelap
                        </p>
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.preferences.darkMode}
                        onChange={(e) => setFormData({
                          ...formData,
                          preferences: { ...formData.preferences, darkMode: e.target.checked }
                        })}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px]after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}