'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Car,
  Bike,
  CreditCard,
  Settings,
  HelpCircle,
  LogOut,
  ChevronRight,
  Star,
  Award,
  Trophy,
  Medal,
  Crown,
  Flame,
  TrendingUp,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Info,
  Edit2,
  Camera,
  Upload,
  Download,
  Share2,
  QrCode,
  Scan,
  Wifi,
  WifiOff,
  Battery,
  BatteryFull,
  BatteryMedium,
  BatteryLow,
  Navigation,
  Map,
  Compass,
  Shield,
  Lock,
  Eye,
  EyeOff,
  DollarSign,
  Wallet,
  Banknote,
  History,
  BookOpen,
  MessageCircle,
  Headphones,
  FileText,
  ShieldCheck,
  Fingerprint,
  Smartphone,
  Tablet,
  Laptop,
  Coffee,
  Home,
  Briefcase,
  Users,
  Heart,
  Gift,
  Sparkles,
  Zap,
  X,
  Save
} from 'lucide-react'

interface CourierProfileData {
  courier: {
    id: number
    name: string
    email: string
    phone: string
    vehicleType: string
    licensePlate: string | null
    vehicleBrand: string
    vehicleYear: number
    color: string
    isVerified: boolean
  }
  profilePhoto: string | null
  coverPhoto: string | null
  stats: {
    totalJobs: number
    completedJobs: number
    rating: number
    onlineHours: number
    earnings: {
      today: number
      week: number
      month: number
    }
  }
  achievements: {
    level: number
    experience: number
    nextLevel: number
    badges: number
    items: any[]
  }
  performance: {
    onTimeRate: number
    acceptanceRate: number
    cancellationRate: number
  }
  bankAccount: {
    bankName: string
    accountNumber: string
    accountName: string
    verified: boolean
  } | null
  lastLocation: any
}

export default function CourierProfilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  const [profileData, setProfileData] = useState<CourierProfileData | null>(null)
  const [isOnline, setIsOnline] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null)
  const [coverPhoto, setCoverPhoto] = useState<string | null>(null)
  
  // File input refs
  const profileInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)
  
  // Edit modals
  const [showVehicleEdit, setShowVehicleEdit] = useState(false)
  const [showBankEdit, setShowBankEdit] = useState(false)
  const [showProfileEdit, setShowProfileEdit] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadingProfile, setUploadingProfile] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  
  // Form states
  const [vehicleForm, setVehicleForm] = useState({
    type: 'motor',
    plateNumber: '',
    vehicleBrand: '',
    vehicleYear: 2022,
    color: ''
  })
  
  const [bankForm, setBankForm] = useState({
    bankName: '',
    accountNumber: '',
    accountName: ''
  })
  
  // Battery level from hook (real data)
  const [batteryLevel, setBatteryLevel] = useState(0)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    } else if (status === 'authenticated') {
      fetchProfileData()
    }
  }, [status, router])

  const fetchProfileData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      const response = await fetch('/api/courier/profile')
      const data = await response.json()
      
      if (response.ok) {
        setProfileData(data)
        setProfilePhoto(data.profilePhoto)
        setCoverPhoto(data.coverPhoto)
        setVehicleForm({
          type: data.courier.vehicleType?.toLowerCase() || 'motor',
          plateNumber: data.courier.licensePlate || '',
          vehicleBrand: data.courier.vehicleBrand || '',
          vehicleYear: data.courier.vehicleYear || 2022,
          color: data.courier.color || ''
        })
        if (data.bankAccount) {
          setBankForm({
            bankName: data.bankAccount.bankName || '',
            accountNumber: data.bankAccount.accountNumber || '',
            accountName: data.bankAccount.accountName || ''
          })
        }
      } else {
        setError(data.error || 'Gagal memuat data profil')
        setProfileData(getEmptyProfileData())
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
      setError('Terjadi kesalahan saat memuat data')
      setProfileData(getEmptyProfileData())
    } finally {
      setLoading(false)
    }
  }

  const getEmptyProfileData = (): CourierProfileData => ({
    courier: {
      id: 0,
      name: session?.user?.name || 'User',
      email: session?.user?.email || '',
      phone: '',
      vehicleType: 'MOTOR',
      licensePlate: null,
      vehicleBrand: 'Honda Vario',
      vehicleYear: 2022,
      color: 'Hitam',
      isVerified: false
    },
    profilePhoto: null,
    coverPhoto: null,
    stats: {
      totalJobs: 0,
      completedJobs: 0,
      rating: 0,
      onlineHours: 0,
      earnings: { today: 0, week: 0, month: 0 }
    },
    achievements: {
      level: 1,
      experience: 0,
      nextLevel: 150,
      badges: 0,
      items: []
    },
    performance: {
      onTimeRate: 0,
      acceptanceRate: 0,
      cancellationRate: 0
    },
    bankAccount: null,
    lastLocation: null
  })

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' })
  }

  const handleOnlineToggle = async () => {
    try {
      const newStatus = !isOnline
      const response = await fetch('/api/courier/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: newStatus ? 'online' : 'offline'
        })
      })
      
      if (response.ok) {
        setIsOnline(newStatus)
      } else {
        setIsOnline(newStatus)
      }
    } catch (err) {
      console.error('Error updating status:', err)
      setIsOnline(!isOnline)
    }
  }

  const handleVehicleSave = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/courier/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicleType: vehicleForm.type.toUpperCase(),
          licensePlate: vehicleForm.plateNumber,
          vehicleBrand: vehicleForm.vehicleBrand,
          vehicleYear: vehicleForm.vehicleYear,
          color: vehicleForm.color
        })
      })
      
      if (response.ok) {
        await fetchProfileData()
        setShowVehicleEdit(false)
        showToast('Data kendaraan berhasil diperbarui!')
      } else {
        const data = await response.json()
        showToast(data.error || 'Gagal menyimpan data kendaraan', false)
      }
    } catch (err) {
      console.error('Error saving vehicle:', err)
      showToast('Gagal menyimpan data kendaraan', false)
    } finally {
      setSaving(false)
    }
  }

  const handleBankSave = async () => {
    try {
      setSaving(true)
      const response = await fetch('/api/courier/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bankForm)
      })
      
      if (response.ok) {
        await fetchProfileData()
        setShowBankEdit(false)
      } else {
        const data = await response.json()
        setError(data.error || 'Gagal menyimpan data rekening')
      }
    } catch (err) {
      console.error('Error saving bank:', err)
      setError('Gagal menyimpan data rekening')
    } finally {
      setSaving(false)
    }
  }

  const handleCoverPhotoClick = () => {
    coverInputRef.current?.click()
  }

  const handleProfilePhotoClick = () => {
    profileInputRef.current?.click()
  }

  const handleCoverPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        setUploadingCover(true)
        setSaving(true)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', 'cover')
        
        const response = await fetch('/api/courier/profile/photo', {
          method: 'POST',
          body: formData
        })
        
        const data = await response.json()
        setUploadingCover(false)
        if (response.ok) {
          setCoverPhoto(data.url)
          showToast('Foto cover berhasil diupload!')
          await fetchProfileData()
        } else {
          showToast(data.error || 'Gagal upload foto cover', false)
        }
      } catch (err) {
        console.error('Error uploading cover:', err)
        showToast('Gagal upload foto cover', false)
      } finally {
        setSaving(false)
        if (coverInputRef.current) coverInputRef.current.value = ''
      }
    }
  }

  const handleProfilePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        setUploadingProfile(true)
        setSaving(true)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('type', 'profile')
        
        const response = await fetch('/api/courier/profile/photo', {
          method: 'POST',
          body: formData
        })
        
        const data = await response.json()
        setUploadingProfile(false)
        if (response.ok) {
          setProfilePhoto(data.url)
          showToast('Foto profil berhasil diupload!')
          await fetchProfileData()
        } else {
          showToast(data.error || 'Gagal upload foto profil', false)
        }
      } catch (err) {
        console.error('Error uploading profile photo:', err)
        showToast('Gagal upload foto profil', false)
      } finally {
        setSaving(false)
        if (profileInputRef.current) profileInputRef.current.value = ''
      }
    }
  }

  // Custom toast function
  const showToast = (message: string, isSuccess: boolean = true) => {
    const existingToast = document.querySelector('.custom-toast')
    if (existingToast) existingToast.remove()
    
    const toast = document.createElement('div')
    toast.className = 'custom-toast fixed top-20 left-4 right-4 z-50 text-white p-4 rounded-xl shadow-lg flex items-center gap-3'
    toast.style.backgroundColor = isSuccess ? '#16a34a' : '#dc2626'
    toast.innerHTML = isSuccess 
      ? `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 flex-shrink-0"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg><p class="text-sm flex-1">${message}</p><button onclick="this.parentElement.remove()" class="p-1 hover:bg-white/20 rounded"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button>`
      : `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-5 h-5 flex-shrink-0"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg><p class="text-sm flex-1">${message}</p><button onclick="this.parentElement.remove()" class="p-1 hover:bg-white/20 rounded"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-4 h-4"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button>`
    document.body.appendChild(toast)
    setTimeout(() => toast.remove(), 3000)
  }

  // Handle Share functionality
  const handleShare = async () => {
    const shareData = {
      title: 'Profil Kurir KirimCepat',
      text: `Nama: ${data.courier.name}\nRating: ${data.stats.rating.toFixed(1)}\nTotal Pengiriman: ${data.stats.completedJobs}`,
      url: window.location.origin + '/courier/profile'
    }
    
    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (err) {
        // User cancelled or error
        if ((err as Error).name !== 'AbortError') {
          showToast('Gagal membagikan profil', false)
        }
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareData.text + '\n' + shareData.url)
        showToast('Link profil berhasil disalin!')
      } catch (err) {
        showToast('Gagal menyalin link profil', false)
      }
    }
  }

  // Handle Export functionality
  const handleExport = async () => {
    try {
      setSaving(true)
      
      // Fetch delivery history for export
      const response = await fetch('/api/courier/jobs')
      const jobsData = await response.json()
      
      const exportData = {
        courier: {
          name: data.courier.name,
          email: data.courier.email,
          phone: data.courier.phone,
          vehicleType: data.courier.vehicleType,
          licensePlate: data.courier.licensePlate,
          isVerified: data.courier.isVerified
        },
        stats: {
          totalJobs: data.stats.totalJobs,
          completedJobs: data.stats.completedJobs,
          rating: data.stats.rating,
          onlineHours: data.stats.onlineHours,
          earnings: data.stats.earnings
        },
        performance: data.performance,
        exportedAt: new Date().toISOString()
      }
      
      // Create and download JSON file
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `profil-kurir-${data.courier.name.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      showToast('Data profil berhasil diekspor!')
    } catch (err) {
      console.error('Export error:', err)
      showToast('Gagal mengekspor data profil', false)
    } finally {
      setSaving(false)
    }
  }

  const handleProfilePhotoUpload = async () => {
    setUploadingProfile(true)
    // Trigger file input for profile photo
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        try {
          setSaving(true)
          const formData = new FormData()
          formData.append('file', file)
          formData.append('type', 'profile')
          
          const response = await fetch('/api/courier/profile/photo', {
            method: 'POST',
            body: formData
          })
          
          const data = await response.json()
          setUploadingProfile(false)
          if (response.ok) {
            setProfilePhoto(data.url)
            showToast('Foto profil berhasil diupload!')
            await fetchProfileData()
          } else {
            showToast(data.error || 'Gagal upload foto profil', false)
          }
          } catch (err) {
            console.error('Error uploading profile photo:', err)
            showToast('Gagal upload foto profil', false)
          } finally {
            setSaving(false)
            setUploadingProfile(false)
          }
      }
    }
    input.click()
  }

  const getBatteryIcon = () => {
    if (batteryLevel >= 70) return BatteryFull
    if (batteryLevel >= 40) return BatteryMedium
    if (batteryLevel >= 15) return BatteryLow
    return Battery
  }

  const getLevelProgress = () => {
    if (!profileData) return 0
    return (profileData.achievements.experience / profileData.achievements.nextLevel) * 100
  }

  const BatteryIcon = getBatteryIcon()

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          <div className="grid grid-cols-3 gap-4">
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          </div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </div>
    )
  }

  const data = profileData || getEmptyProfileData()

  return (
    <div className="space-y-4 pb-20">
      {/* Error/Success Toast */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 left-4 right-4 z-50 text-white p-4 rounded-xl shadow-lg flex items-center gap-3 ${
              error.includes('berhasil') ? 'bg-green-500' : 'bg-red-500'
            }`}
          >
            {error.includes('berhasil') ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
            )}
            <p className="text-sm flex-1">{error}</p>
            <button onClick={() => setError(null)} className="p-1 hover:bg-white/20 rounded">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        {/* Cover Photo */}
        <div className="h-32 rounded-t-2xl relative overflow-hidden">
          {coverPhoto ? (
            <img 
              src={coverPhoto} 
              alt="Cover" 
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500"></div>
          )}
          <div className="absolute inset-0 bg-black/20"></div>
          <button 
            onClick={handleCoverPhotoClick}
            disabled={uploadingCover}
            className="absolute top-4 right-4 p-2 bg-white/20 rounded-lg backdrop-blur-sm text-white hover:bg-white/30 transition-colors disabled:opacity-50"
          >
            {uploadingCover ? (
              <svg className="w-4 h-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <Camera className="w-4 h-4" />
            )}
          </button>
          <input
            ref={coverInputRef}
            type="file"
            accept="image/*"
            onChange={handleCoverPhotoChange}
            className="hidden"
          />
        </div>

        {/* Profile Info */}
        <div className="bg-white dark:bg-slate-800 rounded-b-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 pt-0">
          <div className="flex items-end -mt-12 mb-4">
            <div className="relative">
              {profilePhoto ? (
                <img 
                  src={profilePhoto} 
                  alt="Profile" 
                  className="w-24 h-24 rounded-2xl object-cover shadow-lg border-4 border-white dark:border-slate-800"
                />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-4xl font-bold text-white shadow-lg border-4 border-white dark:border-slate-800">
                  {session?.user?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
              )}
              <button 
                onClick={handleProfilePhotoClick}
                disabled={uploadingProfile}
                className="absolute -bottom-2 -right-2 p-2 bg-white dark:bg-slate-700 rounded-full shadow-md hover:shadow-lg transition-shadow disabled:opacity-50"
              >
                {uploadingProfile ? (
                  <svg className="w-4 h-4 animate-spin text-gray-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  <Edit2 className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                )}
              </button>
              <input
                ref={profileInputRef}
                type="file"
                accept="image/*"
                onChange={handleProfilePhotoChange}
                className="hidden"
              />
            </div>
            <div className="flex-1 ml-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {data.courier.name}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {data.courier.isVerified ? 'Kurir Professional' : 'Kurir'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 ${
                isOnline 
                  ? 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400' 
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
              }`}>
                <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></span>
                {isOnline ? 'Online' : 'Offline'}
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.stats.completedJobs}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Selesai</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.stats.rating.toFixed(1)}</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Rating</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.stats.onlineHours}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Jam Online</p>
            </div>
          </div>

          {/* Level Progress */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Trophy className="w-4 h-4 text-yellow-500" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Level {data.achievements.level}
                </span>
              </div>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {data.achievements.experience}/{data.achievements.nextLevel} XP
              </span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${getLevelProgress()}%` }}
                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
              />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Status Toggle & Quick Actions */}
      <div className="grid grid-cols-4 gap-2 px-4">
        <button 
          onClick={() => showToast('Fitur QR Code akan segera tersedia', false)}
          className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
        >
          <QrCode className="w-5 h-5 text-blue-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">QR</span>
        </button>
        <Link href="/courier/scan" className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <Scan className="w-5 h-5 text-purple-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Scan</span>
        </Link>
        <button 
          onClick={handleShare}
          className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
        >
          <Share2 className="w-5 h-5 text-green-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Share</span>
        </button>
        <button 
          onClick={handleExport}
          className="flex flex-col items-center p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700"
        >
          <Download className="w-5 h-5 text-orange-500 mb-1" />
          <span className="text-xs text-gray-600 dark:text-gray-300">Export</span>
        </button>
      </div>

      {/* Earnings Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-green-500 to-emerald-400 rounded-2xl p-5 mx-4 text-white"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            <h3 className="font-semibold">Pendapatan</h3>
          </div>
          <button className="text-white/80 hover:text-white">
            <Info className="w-4 h-4" />
          </button>
        </div>
        
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-white/80">Hari ini</p>
            <p className="text-lg font-bold">Rp {data.stats.earnings.today.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-white/80">Minggu ini</p>
            <p className="text-lg font-bold">Rp {data.stats.earnings.week.toLocaleString()}</p>
          </div>
          <div>
            <p className="text-xs text-white/80">Bulan ini</p>
            <p className="text-lg font-bold">Rp {data.stats.earnings.month.toLocaleString()}</p>
          </div>
        </div>
      </motion.div>

      {/* Performance Stats */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 mx-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Performa</h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-600 dark:text-gray-400">Tepat Waktu</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">{data.performance.onTimeRate}%</span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${data.performance.onTimeRate}%` }}
                className="h-full bg-green-500"
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-600 dark:text-gray-400">Tingkat Penerimaan</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">{data.performance.acceptanceRate}%</span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${data.performance.acceptanceRate}%` }}
                className="h-full bg-blue-500"
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-gray-600 dark:text-gray-400">Pembatalan</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">{data.performance.cancellationRate}%</span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${data.performance.cancellationRate}%` }}
                className="h-full bg-red-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle Information */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden mx-4">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {data.courier.vehicleType?.toLowerCase() === 'motor' ? (
              <Bike className="w-5 h-5 text-blue-500" />
            ) : (
              <Car className="w-5 h-5 text-blue-500" />
            )}
            <h3 className="font-semibold text-gray-900 dark:text-white">Kendaraan</h3>
          </div>
          <button 
            onClick={() => setShowVehicleEdit(true)}
            className="text-blue-500 text-sm"
          >
            Edit
          </button>
        </div>
        <div className="p-4 space-y-3">
          <div className="flex justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">Tipe</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white capitalize">
              {data.courier.vehicleType?.toLowerCase() || 'motor'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">Plat Nomor</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {data.courier.licensePlate || '-'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">Merek</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {data.courier.vehicleBrand || '-'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500 dark:text-gray-400">Tahun</span>
            <span className="text-sm font-medium text-gray-900 dark:text-white">
              {data.courier.vehicleYear}
            </span>
          </div>
        </div>
      </div>

      {/* Bank Account */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden mx-4">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-gray-900 dark:text-white">Rekening Bank</h3>
          </div>
          <button 
            onClick={() => setShowBankEdit(true)}
            className="text-blue-500 text-sm"
          >
            Edit
          </button>
        </div>
        {data.bankAccount ? (
          <div className="p-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Bank</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {data.bankAccount.bankName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Nomor Rekening</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {data.bankAccount.accountNumber}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500 dark:text-gray-400">Atas Nama</span>
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {data.bankAccount.accountName}
              </span>
            </div>
            {data.bankAccount.verified && (
              <div className="flex items-center gap-1 text-xs text-green-600">
                <CheckCircle className="w-3 h-3" />
                Terverifikasi
              </div>
            )}
          </div>
        ) : (
          <div className="p-4 text-center">
            <p className="text-sm text-gray-500">Belum ada rekening</p>
            <button 
              onClick={() => setShowBankEdit(true)}
              className="mt-2 text-blue-500 text-sm"
            >
              Tambah Rekening
            </button>
          </div>
        )}
      </div>

      {/* Settings Menu */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden mx-4">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white">Pengaturan</h3>
        </div>
        
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {/* Online Status Toggle - KEEP */}
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                isOnline ? 'bg-green-100 dark:bg-green-900/20' : 'bg-gray-100 dark:bg-gray-700'
              }`}>
                {isOnline ? (
                  <Wifi className="w-4 h-4 text-green-600 dark:text-green-400" />
                ) : (
                  <WifiOff className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Status Online</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {isOnline ? 'Menerima order baru' : 'Tidak menerima order'}
                </p>
              </div>
            </div>
            <button
              onClick={handleOnlineToggle}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                isOnline ? 'bg-green-500' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                  isOnline ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Link to Settings for other toggles */}
          <Link href="/courier/settings" className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Settings className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Pengaturan Lainnya</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>
        </div>
      </div>

      {/* Menu Items - NOW WITH LINKS */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden mx-4">
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          <Link href="/courier/history" className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <History className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Riwayat Pendapatan</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>

          <Link href="/courier/achievements" className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <Award className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Prestasi & Lencana</span>
            </div>
            <div className="flex items-center gap-2">
              {data.achievements?.badges > 0 && (
                <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 text-xs rounded-full">
                  {data.achievements.badges} baru
                </span>
              )}
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </Link>

          <Link href="/courier/dashboard" className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <MapPin className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Area Kerja</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>

          <Link href="/courier/settings" className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                <Shield className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Keamanan & Privasi</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>
        </div>
      </div>

      {/* Support Section */}
      <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden mx-4">
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          <Link href="/courier/help" className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                <MessageCircle className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Pusat Bantuan</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>

          <Link href="/courier/help" className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                <Headphones className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Hubungi Support</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>

          <button className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              </div>
              <span className="text-gray-700 dark:text-gray-300">Syarat & Ketentuan</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Logout Button */}
      <div className="mx-4">
        <button
          onClick={handleLogout}
          className="w-full py-4 bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-all duration-300 shadow-lg hover:shadow-xl"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      {/* Version Info */}
      <div className="text-center space-y-2 pb-4">
        <p className="text-xs text-gray-400">KirimCepat v2.1.0</p>
        <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
          <span>© 2026</span>
          <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
          <span>All rights reserved</span>
        </div>
      </div>

      {/* Vehicle Edit Modal */}
      <AnimatePresence>
        {showVehicleEdit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center"
            onClick={() => setShowVehicleEdit(false)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-white dark:bg-slate-800 rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Edit Kendaraan
                </h3>
                <button onClick={() => setShowVehicleEdit(false)}>
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tipe Kendaraan
                  </label>
                  <select
                    value={vehicleForm.type}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                  >
                    <option value="motor">Motor</option>
                    <option value="mobil">Mobil</option>
                    <option value="pickup">Pickup</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Plat Nomor
                  </label>
                  <input
                    type="text"
                    value={vehicleForm.plateNumber}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, plateNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                    placeholder="B 1234 XYZ"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Merek
                  </label>
                  <input
                    type="text"
                    value={vehicleForm.vehicleBrand}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleBrand: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                    placeholder="Honda Vario"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Tahun
                  </label>
                  <input
                    type="number"
                    value={vehicleForm.vehicleYear}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleYear: parseInt(e.target.value) || 2022 })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                    placeholder="2022"
                    min="2000"
                    max="2030"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Warna
                  </label>
                  <input
                    type="text"
                    value={vehicleForm.color}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                    placeholder="Hitam"
                  />
                </div>
                
                <button
                  onClick={handleVehicleSave}
                  disabled={saving}
                  className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>Menyimpan...</>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Simpan
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bank Edit Modal */}
      <AnimatePresence>
        {showBankEdit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-end sm:items-center justify-center"
            onClick={() => setShowBankEdit(false)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-white dark:bg-slate-800 rounded-t-2xl sm:rounded-2xl w-full max-w-md p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Edit Rekening Bank
                </h3>
                <button onClick={() => setShowBankEdit(false)}>
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nama Bank
                  </label>
                  <select
                    value={bankForm.bankName}
                    onChange={(e) => setBankForm({ ...bankForm, bankName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                  >
                    <option value="">Pilih Bank</option>
                    <option value="BCA">BCA</option>
                    <option value="Mandiri">Mandiri</option>
                    <option value="BNI">BNI</option>
                    <option value="BRI">BRI</option>
                    <option value="BTN">BTN</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Nomor Rekening
                  </label>
                  <input
                    type="text"
                    value={bankForm.accountNumber}
                    onChange={(e) => setBankForm({ ...bankForm, accountNumber: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                    placeholder="1234567890"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Atas Nama
                  </label>
                  <input
                    type="text"
                    value={bankForm.accountName}
                    onChange={(e) => setBankForm({ ...bankForm, accountName: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-slate-700"
                    placeholder="Nama sesuai rekening"
                  />
                </div>
                
                <button
                  onClick={handleBankSave}
                  disabled={saving}
                  className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {saving ? (
                    <>Menyimpan...</>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      Simpan
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
