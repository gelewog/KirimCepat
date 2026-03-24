'use client'

import { useEffect, useState, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'
import { Delivery, DeliveryLog, ProofOfDelivery } from '@/types'
import { useLocationTracking } from '@/hooks/useLocationTracking'
import { useToast } from '@/components/toast/ToastProvider'
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  MapPin,
  User,
  Phone,
  Navigation,
  Package,
  Truck,
  Camera,
  Image as ImageIcon,
  Upload,
  Download,
  Share2,
  MoreVertical,
  AlertCircle,
  Info,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Weight,
  Box,
  Home,
  Briefcase,
  Star,
  Award,
  Flame,
  Zap,
  Sparkles,
  Gift,
  Trophy,
  Medal,
  Crown,
  MessageCircle,
  Mail,
  Copy,
  Check,
  RefreshCw,
  Wifi,
  WifiOff,
  Battery,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  Navigation2,
  Compass,
  Map,
  Layers,
  Grid,
  List,
  Filter,
  Search,
  Bell,
  Settings,
  HelpCircle,
  LogOut
} from 'lucide-react'

// Simplified status configuration
const getStatusConfig = (status: string) => {
  switch (status) {
    case 'TERKIRIM':
      return { 
        label: 'Selesai', 
        desc: 'Barang sudah diterima',
        color: 'text-green-600 dark:text-green-400', 
        bg: 'bg-green-50 dark:bg-green-900/20',
        border: 'border-green-200 dark:border-green-800',
        lightBg: 'bg-green-100 dark:bg-green-800',
        icon: CheckCircle,
        gradient: 'from-green-500 to-emerald-400',
        step: 4
      }
    case 'DALAM_PERJALANAN':
    case 'SEDANG_DIKIRIM':
    case 'MENUJU_TUJUAN':
      return { 
        label: 'Di Jalan', 
        desc: 'Sedang di perjalanan',
        color: 'text-yellow-600 dark:text-yellow-400', 
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-200 dark:border-yellow-800',
        lightBg: 'bg-yellow-100 dark:bg-yellow-800',
        icon: Truck,
        gradient: 'from-yellow-500 to-orange-400',
        step: 3
      }
    case 'DIAMBIL':
      return { 
        label: 'Ambil Barang', 
        desc: 'Ambil di lokasi pengirim',
        color: 'text-indigo-600 dark:text-indigo-400', 
        bg: 'bg-indigo-50 dark:bg-indigo-900/20',
        border: 'border-indigo-200 dark:border-indigo-800',
        lightBg: 'bg-indigo-100 dark:bg-indigo-800',
        icon: Package,
        gradient: 'from-indigo-500 to-purple-400',
        step: 2
      }
    case 'DITUGASKAN':
    case 'DITERIMA':
      return { 
        label: 'Ditugaskan', 
        desc: 'Job sudah diterima',
        color: 'text-blue-600 dark:text-blue-400', 
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        border: 'border-blue-200 dark:border-blue-800',
        lightBg: 'bg-blue-100 dark:bg-blue-800',
        icon: User,
        gradient: 'from-blue-500 to-cyan-400',
        step: 1
      }
    case 'MENUNGGU':
      return { 
        label: 'Menunggu', 
        desc: 'Belum diambil',
        color: 'text-gray-600 dark:text-gray-400', 
        bg: 'bg-gray-50 dark:bg-gray-900/20',
        border: 'border-gray-200 dark:border-gray-800',
        lightBg: 'bg-gray-100 dark:bg-gray-800',
        icon: Clock,
        gradient: 'from-gray-500 to-slate-400',
        step: 0
      }
    case 'GAGAL':
      return { 
        label: 'Gagal', 
        desc: 'Pengiriman gagal',
        color: 'text-red-600 dark:text-red-400', 
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-200 dark:border-red-800',
        lightBg: 'bg-red-100 dark:bg-red-800',
        icon: XCircle,
        gradient: 'from-red-500 to-rose-400',
        step: -1
      }
    default:
      return { 
        label: status, 
        desc: '',
        color: 'text-gray-600 dark:text-gray-400', 
        bg: 'bg-gray-50 dark:bg-gray-900/20',
        border: 'border-gray-200 dark:border-gray-800',
        lightBg: 'bg-gray-100 dark:bg-gray-800',
        icon: Package,
        gradient: 'from-gray-500 to-slate-400',
        step: 0
      }
  }
}

// Enhanced Camera Modal
function CameraModal({ onCapture, onClose }: { onCapture: (dataUrl: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [flash, setFlash] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')

  useEffect(() => {
    startCamera()
    return () => stopCamera()
  }, [facingMode])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        } 
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setReady(true)
        setError('')
      }
    } catch (err) {
      console.error('Camera error:', err)
      setError('Tidak dapat mengakses kamera')
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(t => t.stop())
    }
  }

  const capture = () => {
    if (videoRef.current) {
      setFlash(true)
      setTimeout(() => setFlash(false), 200)
      
      const canvas = document.createElement('canvas')
      canvas.width = videoRef.current.videoWidth
      canvas.height = videoRef.current.videoHeight
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0)
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9)
      stopCamera()
      onCapture(dataUrl)
    }
  }

  const switchCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment')
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black flex flex-col"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 text-white">
        <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h3 className="font-semibold">Ambil Foto Bukti</h3>
        <button onClick={switchCamera} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      {/* Camera View */}
      <div className="flex-1 relative overflow-hidden">
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted 
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: `scale(${zoom})` }}
        />
        
        {/* Flash Effect */}
        <AnimatePresence>
          {flash && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white"
            />
          )}
        </AnimatePresence>

        {/* Grid Overlay */}
        <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="border border-white/20" />
          ))}
        </div>

        {/* Focus Frame */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border-2 border-white rounded-lg" />

        {/* Loading/Error */}
        {!ready && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white border-t-transparent" />
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50">
            <div className="text-center text-white">
              <AlertCircle className="w-12 h-12 mx-auto mb-2" />
              <p>{error}</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="p-6 pb-8">
        <div className="flex items-center justify-center gap-8">
          {/* Zoom Slider */}
          <input
            type="range"
            min="1"
            max="3"
            step="0.1"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="w-32"
          />
          
          {/* Capture Button */}
          <button
            onClick={capture}
            disabled={!ready}
            className="relative"
          >
            <div className={`w-16 h-16 rounded-full border-4 ${
              ready ? 'border-white' : 'border-gray-600'
            }`}>
              <div className={`w-full h-full rounded-full ${
                ready ? 'bg-white' : 'bg-gray-700'
              }`} />
            </div>
          </button>

          {/* Gallery Button (Placeholder) */}
          <button className="p-2 hover:bg-white/20 rounded-lg transition-colors">
            <ImageIcon className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// Timeline Step Component yang sudah di-redesign
function TimelineStep({ 
  status, 
  currentStatus, 
  index, 
  total, 
  onAction, 
  isActionDisabled 
}: { 
  status: string; 
  currentStatus: string; 
  index: number; 
  total: number; 
  onAction?: (status: string) => void; 
  isActionDisabled?: boolean;
}) {
  const config = getStatusConfig(status)
  const Icon = config.icon
  const isActive = currentStatus === status
  const isPast = config.step < getStatusConfig(currentStatus).step
  const isNext = config.step === getStatusConfig(currentStatus).step + 1
  
  // Status badges untuk tampilan yang lebih informatif
  const statusBadge = {
    isPast: 'Selesai',
    isActive: 'Sedang Berlangsung',
    isNext: 'Tersedia',
    isPending: 'Menunggu'
  }

  const getBadgeText = () => {
    if (isPast) return statusBadge.isPast
    if (isActive) return statusBadge.isActive
    if (isNext && onAction) return statusBadge.isNext
    return statusBadge.isPending
  }

  const getBadgeColor = () => {
    if (isPast) return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    if (isActive) return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    if (isNext && onAction) return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
    return 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
  }

  return (
    <div className="relative flex-1">
      {/* Progress Line Background */}
      {index < total - 1 && (
        <>
          <div className="absolute top-6 left-[calc(50%+1.5rem)] w-[calc(100%-3rem)] h-1 bg-gray-200 dark:bg-gray-700 -translate-y-1/2" />
          <motion.div 
            initial={{ width: "0%" }}
            animate={{ 
              width: isPast ? "100%" : 
                     isActive ? "50%" : "0%" 
            }}
            transition={{ duration: 0.5 }}
            className="absolute top-6 left-[calc(50%+1.5rem)] h-1 bg-gradient-to-r from-green-500 to-blue-500 -translate-y-1/2 z-1"
            style={{ width: isPast ? "calc(100% - 3rem)" : isActive ? "50%" : "0%" }}
          />
        </>
      )}

      {/* Step Container */}
      <div className="flex flex-col items-center">
        {/* Icon Circle with Pulse Effect */}
        <div className="relative">
          {isActive && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: 1.5, opacity: 0 }}
              transition={{ 
                duration: 1.5,
                repeat: Infinity,
                ease: "easeOut"
              }}
              className="absolute inset-0 rounded-full bg-blue-400 dark:bg-blue-600"
            />
          )}
          
          <motion.button
            initial={{ scale: 0.8, y: 20, opacity: 0 }}
            animate={{ 
              scale: 1,
              y: 0,
              opacity: 1,
              boxShadow: isActive || isNext ? '0 0 0 4px rgba(59,130,246,0.2)' : 'none'
            }}
            transition={{ 
              type: "spring",
              stiffness: 300,
              damping: 20,
              delay: index * 0.1
            }}
            whileHover={isNext && onAction && !isActionDisabled ? { 
              scale: 1.1,
              rotate: 5,
              transition: { type: "spring", stiffness: 400 }
            } : {}}
            whileTap={isNext && onAction && !isActionDisabled ? { scale: 0.95 } : {}}
            onClick={() => isNext && onAction && !isActionDisabled ? onAction(status) : null}
            disabled={!isNext || !onAction || isActionDisabled}
            className={`
              relative w-14 h-14 rounded-full flex items-center justify-center
              transition-all duration-300 shadow-lg
              ${isPast ? 'bg-gradient-to-br from-green-500 to-green-600' : 
                isActive ? 'bg-gradient-to-br from-blue-500 to-blue-600 ring-4 ring-blue-200 dark:ring-blue-900' : 
                isNext && onAction ? 'bg-gradient-to-br from-purple-500 to-purple-600 cursor-pointer hover:shadow-xl active:shadow-md' : 
                'bg-gradient-to-br from-gray-300 to-gray-400 dark:from-gray-600 dark:to-gray-700'}
              ${isNext && onAction && !isActionDisabled ? 'cursor-pointer animate-pulse-slow' : ''}
            `}
            title={isNext && onAction ? `Klik untuk melanjutkan ke ${config.label}` : ''}
          >
            {isPast ? (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <CheckCircle className="w-6 h-6 text-white" />
              </motion.div>
            ) : (
              <Icon className={`w-6 h-6 text-white`} />
            )}
          </motion.button>
        </div>

        {/* Label & Badge */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 + 0.2 }}
          className="text-center mt-3 space-y-1"
        >
          <span className={`
            block text-sm font-semibold
            ${isActive ? 'text-blue-600 dark:text-blue-400' : 
              isPast ? 'text-green-600 dark:text-green-400' : 
              isNext ? 'text-purple-600 dark:text-purple-400' : 
              'text-gray-500 dark:text-gray-400'}
          `}>
            {config.label}
          </span>
          
          {/* Status Badge */}
          <span className={`
            inline-block px-2 py-0.5 text-xs font-medium rounded-full
            transition-all duration-300
            ${getBadgeColor()}
          `}>
            {getBadgeText()}
          </span>

          {/* Description with Tooltip */}
          {config.desc && (
            <div className="relative group">
              <p className="text-xs text-gray-400 dark:text-gray-500 line-clamp-1">
                {config.desc}
              </p>
              {/* Tooltip untuk description yang panjang */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-20 pointer-events-none shadow-lg">
                {config.desc}
              </div>
            </div>
          )}
        </motion.div>

       
      </div>
    </div>
  )
}

// Action Button Component
function ActionButton({ icon: Icon, label, onClick, color = 'blue', disabled = false }: any) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 ${
        disabled
          ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
          : `bg-${color}-500 text-white hover:shadow-lg transition-all`
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </motion.button>
  )
}

// Info Card Component
// Info Card Component yang sudah di-redesign
function InfoCard({ icon: Icon, title, children, className = '' }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={`
        bg-white dark:bg-slate-800 
        rounded-2xl shadow-xl 
        border border-gray-100 dark:border-gray-700 
        overflow-hidden
        ${className}
      `}
    >
      {/* Card Header dengan gradient */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 px-6 py-4 border-b border-gray-100 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <motion.div 
            whileHover={{ rotate: 360 }}
            transition={{ duration: 0.5 }}
            className="p-2.5 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg"
          >
            <Icon className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white">{title}</h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Status pengiriman terkini
            </p>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6">
        {children}
      </div>
    </motion.div>
  )
}

export default function JobDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { showSuccess, showError } = useToast()
  const [job, setJob] = useState<Delivery | null>(null)
  const [logs, setLogs] = useState<DeliveryLog[]>([])
  const [proof, setProof] = useState<ProofOfDelivery | null>(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [showCamera, setShowCamera] = useState(false)
  const [showActions, setShowActions] = useState(false)
  const [showMoreMenu, setShowMoreMenu] = useState(false)
  const [copied, setCopied] = useState(false)
  const [showTimeline, setShowTimeline] = useState(true)
  const [showAllLogs, setShowAllLogs] = useState(false)
  const [onlineStatus, setOnlineStatus] = useState(true)
  const [batteryLevel, setBatteryLevel] = useState(85)
  
  // Live Location Tracking
  const isInTransit = job?.status === 'DALAM_PERJALANAN' || job?.status === 'DITERIMA'
  const { 
    currentLocation, 
    lastUpdate, 
    batteryLevel: realBatteryLevel, 
    isOnline, 
    startTracking,
    stopTracking
  } = useLocationTracking({ 
    jobId: params.id as string,
    enabled: isInTransit,
    onLocationUpdate: () => {}
  })
  
  // Use real battery level if available, otherwise fallback to simulated
  const displayBatteryLevel = realBatteryLevel !== null ? realBatteryLevel : batteryLevel
  const displayOnlineStatus = isOnline

  useEffect(() => { fetchJobDetails() }, [])
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.more-menu-dropdown')) {
        setShowMoreMenu(false)
      }
    }
    
    if (showMoreMenu) {
      document.addEventListener('click', handleClickOutside)
    }
    
    return () => {
      document.removeEventListener('click', handleClickOutside)
    }
  }, [showMoreMenu])
  
  // Check rating when job data is loaded and status is TERKIRIM
  useEffect(() => {
    if (job && job.status === 'TERKIRIM') {
      checkExistingRating()
    }
  }, [job])

  const checkExistingRating = async () => {
    try {
      const res = await fetch(`/api/deliveries/${params.id}/rating`)
      if (res.ok) {
        const data = await res.json()
        setExistingRating(data)
      }
    } catch (e) { console.error(e) }
  }

  const handleSubmitIssue = async () => {
    if (!issueType || !issueDescription) {
      showNotification('Pilih jenis masalah dan isi deskripsi', 'error')
      return
    }
    setSubmittingIssue(true)
    try {
      const res = await fetch(`/api/deliveries/${params.id}/issue`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issueType, description: issueDescription })
      })
      if (res.ok) {
        showNotification('Laporan masalah berhasil dikirim', 'success')
        setShowIssueModal(false)
        setIssueType('')
        setIssueDescription('')
      } else {
        const data = await res.json()
        showNotification(data.error || 'Gagal mengirim laporan', 'error')
      }
    } catch (e) { showNotification('Terjadi kesalahan', 'error') }
    finally { setSubmittingIssue(false) }
  }

  const handleSubmitRating = async () => {
    setSubmittingRating(true)
    try {
      const res = await fetch(`/api/deliveries/${params.id}/rating`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, note: ratingNote })
      })
      if (res.ok) {
        showNotification('Terima kasih atas rating Anda!', 'success')
        setShowRatingModal(false)
        setExistingRating({ rating, note: ratingNote })
      } else {
        const data = await res.json()
        showNotification(data.error || 'Gagal mengirim rating', 'error')
      }
    } catch (e) { showNotification('Terjadi kesalahan', 'error') }
    finally { setSubmittingRating(false) }
  }

  const fetchJobDetails = async () => {
    try {
      const res = await fetch(`/api/courier/jobs/${params.id}`)
      const data = await res.json()
      if (res.ok) {
        setJob(data)
        setLogs(data.logs || [])
        setProof(data.proofOfDelivery || null)
      } else {
        // Check if job was taken by another courier
        if (data.error && (data.error.includes('bukan job Anda') || data.error.includes('tidak tersedia'))) {
          showError('Job ini sudah diambil oleh kurir lain')
          router.push('/courier/jobs')
        } else {
          router.push('/courier/jobs')
        }
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const handleAccept = async () => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/courier/jobs/${params.id}/accept`, { method: 'POST' })
      const data = await res.json()
      if (res.ok) { 
        setJob(data)
        fetchJobDetails() // Refresh to get updated status
        showNotification('Job berhasil diambil! Segera lakukan pengambilan paket', 'success')
      } else {
        // Check if job was already taken by another courier
        if (data.error && data.error.includes('sudah')) {
          showError('Job sudah diambil oleh kurir lain')
          router.push('/courier/jobs')
        } else {
          showNotification(data.error || 'Gagal mengambil job', 'error')
        }
      }
    } catch (e) { showNotification('Terjadi kesalahan', 'error') }
    finally { setUpdating(false) }
  }

  const handleUpdateStatus = async (status: string) => {
    setUpdating(true)
    try {
      const res = await fetch(`/api/courier/jobs/${params.id}/status`, { 
        method: 'PUT', 
        headers: {'Content-Type':'application/json'}, 
        body: JSON.stringify({status}) 
      })
      const data = await res.json()
      if (res.ok) { 
        setJob(data)
        fetchJobDetails()
        showNotification(`Status diperbarui menjadi ${getStatusConfig(status).label}`, 'success')
      } else showNotification(data.error, 'error')
    } catch (e) { showNotification('Terjadi kesalahan', 'error') }
    finally { setUpdating(false) }
  }

  const handleCapture = (dataUrl: string) => {
    setPreviewUrl(dataUrl)
    fetch(dataUrl).then(r => r.blob()).then(b => setSelectedFile(new File([b], 'proof.jpg', {type:'image/jpeg'})))
    setShowCamera(false)
    showNotification('Foto berhasil diambil', 'success')
  }

  const handleUpload = async () => {
    if (!selectedFile) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('proof', selectedFile)
      const res = await fetch(`/api/courier/jobs/${params.id}/proof`, { method: 'POST', body: fd })
      if (res.ok) { 
        showNotification('Bukti berhasil diupload!', 'success')
        setPreviewUrl('')
        setSelectedFile(null)
        fetchJobDetails()
      } else showNotification('Gagal upload', 'error')
    } catch (e) { showNotification('Terjadi kesalahan', 'error') }
    finally { setUploading(false) }
  }

  const showNotification = (message: string, type: 'success' | 'error') => {
    if (type === 'success') {
      showSuccess(message)
    } else {
      showError(message)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const openMaps = () => {
    // Navigate to internal maps page
    router.push(`/courier/jobs/${params.id}/maps`)
  }

  const callReceiver = () => { 
    if (job?.receiverPhone) {
      window.open(`tel:${job.receiverPhone}`)
    }
  }

  const openWhatsApp = () => {
    if (job?.receiverPhone) {
      window.open(`https://wa.me/${job.receiverPhone.replace(/[^0-9]/g, '')}`)
    }
  }

  const canPickup = job?.status === 'DITUGASKAN' || job?.status === 'DIAMBIL'
  const canStart = job?.status === 'DIAMBIL' || job?.status === 'DALAM_PERJALANAN'
  const canComplete = job?.status === 'DALAM_PERJALANAN' || job?.status === 'SEDANG_DIKIRIM' || job?.status === 'MENUJU_TUJUAN'
  const needsProof = job?.status === 'DALAM_PERJALANAN' || job?.status === 'TERKIRIM'
  const canAccept = job?.status === 'MENUNGGU'

  // Issue reporting state
  const [showIssueModal, setShowIssueModal] = useState(false)
  const [issueType, setIssueType] = useState('')
  const [issueDescription, setIssueDescription] = useState('')
  const [submittingIssue, setSubmittingIssue] = useState(false)

  // Rating state
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [rating, setRating] = useState(5)
  const [ratingNote, setRatingNote] = useState('')
  const [submittingRating, setSubmittingRating] = useState(false)
  const [existingRating, setExistingRating] = useState<any>(null)

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-400 font-medium">Job tidak ditemukan</p>
        <button 
          onClick={() => router.push('/courier/jobs')}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded-xl"
        >
          Kembali ke Jobs
        </button>
      </div>
    )
  }

  const statusConfig = getStatusConfig(job.status)
  const StatusIcon = statusConfig.icon

  return (
    <div className="pb-32">
      {/* Sticky Header */}
      <div className="sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 z-20 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.back()} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Job Detail</p>
              <p className="font-mono text-sm font-bold text-gray-900 dark:text-white">{job.trackingCode}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 ${statusConfig.bg} ${statusConfig.color} border ${statusConfig.border}`}>
              <StatusIcon className="w-3 h-3" />
              {statusConfig.label}
            </div>
            <div className="relative more-menu-dropdown">
              <button 
                onClick={(e) => {
                  e.stopPropagation()
                  setShowMoreMenu(!showMoreMenu)
                }}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
              >
                <MoreVertical className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              
              {/* Dropdown Menu */}
              <AnimatePresence>
                {showMoreMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="more-menu-dropdown absolute right-0 top-full mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50"
                  >
                    <button
                      onClick={() => {
                        setShowMoreMenu(false)
                        router.push(`/tracking?code=${job.trackingCode}`)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                    >
                      <Share2 className="w-4 h-4" />
                      Lacak Paket
                    </button>
                    <button
                      onClick={() => {
                        setShowMoreMenu(false)
                        copyToClipboard(job.trackingCode)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                    >
                      <Copy className="w-4 h-4" />
                      {copied ? 'Tersalin!' : 'Salin Kode'}
                    </button>
                    <button
                      onClick={() => {
                        setShowMoreMenu(false)
                        fetchJobDetails()
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                    >
                      <RefreshCw className="w-4 h-4" />
                      Refresh
                    </button>
                    {(job.status === 'DALAM_PERJALANAN' || job.status === 'DITERIMA') && (
                      <button
                        onClick={() => {
                          setShowMoreMenu(false)
                          setShowIssueModal(true)
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                      >
                        <AlertCircle className="w-4 h-4" />
                        Laporkan Masalah
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setShowMoreMenu(false)
                        router.push('/courier/settings')
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3"
                    >
                      <Settings className="w-4 h-4" />
                      Pengaturan
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Courier Status */}
        <div className="flex items-center gap-3 mt-2 text-xs">
          {/* Last Location Update */}
          {lastUpdate && (
            <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
              <MapPin className="w-3 h-3 animate-pulse" />
              <span>Lokasi Updated</span>
            </div>
          )}
          <div className="flex items-center gap-1">
            {displayOnlineStatus ? (
              <Wifi className="w-3 h-3 text-green-500" />
            ) : (
              <WifiOff className="w-3 h-3 text-red-500" />
            )}
            <span className="text-gray-600 dark:text-gray-400">
              {displayOnlineStatus ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {displayBatteryLevel > 70 ? (
              <BatteryFull className="w-3 h-3 text-green-500" />
            ) : displayBatteryLevel > 30 ? (
              <BatteryMedium className="w-3 h-3 text-yellow-500" />
            ) : (
              <BatteryLow className="w-3 h-3 text-red-500" />
            )}
            <span className="text-gray-600 dark:text-gray-400">{displayBatteryLevel}%</span>
          </div>
          {/* Last Location Update Time */}
          {lastUpdate && (
            <span className="text-gray-400 dark:text-gray-500">
              • {lastUpdate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
      </div>

      <div className="p-4 space-y-4">
       
{/* Progress Timeline - Redesigned */}
<InfoCard icon={Layers} title="Progress Pengiriman">
  <div className="relative pt-4 pb-8 px-2">
    {/* Timeline Steps - Include MENUNGGU for jobs not yet assigned */}
    <div className="flex items-start justify-between gap-2">
      {['MENUNGGU', 'DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'TERKIRIM'].map((status, index) => (
        <TimelineStep 
          key={status}
          status={status}
          currentStatus={job.status}
          index={index}
          total={5}
          onAction={(targetStatus) => {
            if (targetStatus === 'DITUGASKAN') {
              handleAccept()
            } else if (targetStatus === 'DIAMBIL') {
              handleUpdateStatus('DIAMBIL')
            } else if (targetStatus === 'DALAM_PERJALANAN') {
              handleUpdateStatus('DALAM_PERJALANAN')
            } else if (targetStatus === 'TERKIRIM') {
              handleUpdateStatus('TERKIRIM')
            }
          }}
          isActionDisabled={updating}
        />
      ))}
    </div>

   
  </div>
</InfoCard>

        {/* Route Info */}
        <InfoCard icon={MapPin} title="Rute Pengantaran">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 dark:text-gray-400">Ambil di</p>
                <p className="font-medium text-gray-900 dark:text-white">{job.senderName}</p>
                {job.senderAddress && (
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{job.senderAddress}</p>
                )}
              </div>
            </div>
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center flex-shrink-0">
                <Navigation className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500 dark:text-gray-400">Kirim ke</p>
                <p className="font-medium text-gray-900 dark:text-white">{job.receiverName}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{job.destinationAddress}</p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
            <ActionButton 
              icon={Navigation} 
              label="Maps" 
              onClick={openMaps}
              color="blue"
            />
            <ActionButton 
              icon={Phone} 
              label="Telepon" 
              onClick={callReceiver}
              color="green"
            />
            <ActionButton 
              icon={MessageCircle} 
              label="WhatsApp" 
              onClick={openWhatsApp}
              color="purple"
            />
          </div>
        </InfoCard>

        {/* Accept Job Button - Show when job is available */}
        {canAccept && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleAccept}
            disabled={updating}
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all"
          >
            {updating ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <>
                <Package className="w-5 h-5" />
                Ambil Job Ini
              </>
            )}
          </motion.button>
        )}

        {/* Package Details */}
        <InfoCard icon={Package} title="Detail Paket">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Box className="w-4 h-4 text-gray-400" />
                <p className="text-xs text-gray-500 dark:text-gray-400">Jenis</p>
              </div>
              <p className="font-medium text-gray-900 dark:text-white">{job.itemType}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Weight className="w-4 h-4 text-gray-400" />
                <p className="text-xs text-gray-500 dark:text-gray-400">Berat</p>
              </div>
              <p className="font-medium text-gray-900 dark:text-white">{job.weight} kg</p>
            </div>
            <div className="col-span-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <Phone className="w-4 h-4 text-gray-400" />
                <p className="text-xs text-gray-500 dark:text-gray-400">No. Penerima</p>
              </div>
              <div className="flex items-center justify-between">
                <p className="font-medium text-gray-900 dark:text-white">{job.receiverPhone}</p>
                <button
                  onClick={() => copyToClipboard(job.receiverPhone)}
                  className="p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </InfoCard>

        {/* Proof of Delivery */}
        {needsProof && !proof && (
          <InfoCard icon={Camera} title="Upload Bukti">
            {previewUrl ? (
              <div className="space-y-3">
                <div className="relative">
                  <img 
                    src={previewUrl} 
                    alt="Preview" 
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => setShowCamera(true)}
                    className="absolute top-2 right-2 p-2 bg-black/50 rounded-lg hover:bg-black/70 transition-colors"
                  >
                    <RefreshCw className="w-4 h-4 text-white" />
                  </button>
                </div>
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full py-3 bg-gradient-to-r from-green-500 to-emerald-400 text-white rounded-xl font-medium flex items-center justify-center gap-2"
                >
                  {uploading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                      Mengupload...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Simpan Bukti
                    </>
                  )}
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowCamera(true)}
                className="w-full py-8 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium flex flex-col items-center gap-2"
              >
                <Camera className="w-8 h-8" />
                <span>Ambil Foto</span>
                <span className="text-xs opacity-80">atau upload dari galeri</span>
              </button>
            )}
          </InfoCard>
        )}

        {proof && (
          <InfoCard icon={CheckCircle} title="Bukti Pengiriman">
            <div className="space-y-3">
              <img 
                src={proof.imageUrl} 
                alt="Bukti" 
                className="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
                onClick={() => window.open(proof.imageUrl, '_blank')}
              />
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Dikirim pada: {new Date(proof.deliveredAt).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </InfoCard>
        )}

        {/* Timeline Logs */}
        <InfoCard icon={Clock} title="Riwayat Pengiriman">
          <div className="space-y-3">
            {logs.slice(0, showAllLogs ? logs.length : 5).map((log, index) => {
              const logConfig = getStatusConfig(log.status)
              const LogIcon = logConfig.icon
              
              return (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-3"
                >
                  <div className={`w-8 h-8 ${logConfig.lightBg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <LogIcon className={`w-4 h-4 ${logConfig.color}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className={`text-sm font-medium ${logConfig.color}`}>{logConfig.label}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(log.createdAt).toLocaleTimeString('id-ID', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </p>
                    </div>
                    {log.note && (
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{log.note}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(log.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                </motion.div>
              )
            })}
            
            {logs.length > 5 && (
              <button
                onClick={() => setShowAllLogs(!showAllLogs)}
                className="w-full py-2 text-sm text-blue-600 dark:text-blue-400 font-medium flex items-center justify-center gap-1"
              >
                {showAllLogs ? 'Tampilkan lebih sedikit' : `Tampilkan ${logs.length - 5} riwayat lainnya`}
                <ChevronRight className={`w-4 h-4 transition-transform ${showAllLogs ? 'rotate-90' : ''}`} />
              </button>
            )}
          </div>
        </InfoCard>

        {/* Issue Reporting Button - Show for active deliveries */}
        {(job.status === 'DALAM_PERJALANAN' || job.status === 'DITERIMA') && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => setShowIssueModal(true)}
            className="w-full py-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-xl font-medium flex items-center justify-center gap-2 border border-red-200 dark:border-red-800"
          >
            <AlertCircle className="w-4 h-4" />
            Laporkan Masalah
          </motion.button>
        )}

        {/* Rating Section - Show for completed deliveries */}
        {job?.status === 'TERKIRIM' && (
          <InfoCard icon={Star} title="Rating">
            {existingRating ? (
              <div className="text-center py-4">
                <div className="flex justify-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 ${star <= existingRating.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {existingRating.note || 'Terima kasih atas rating Anda!'}
                </p>
              </div>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                onClick={() => setShowRatingModal(true)}
                className="w-full py-3 bg-gradient-to-r from-yellow-500 to-orange-400 text-white rounded-xl font-medium flex items-center justify-center gap-2"
              >
                <Star className="w-4 h-4" />
                Beri Rating
              </motion.button>
            )}
          </InfoCard>
        )}

        {/* Live Location Button - Show for active deliveries */}
        {(job.status === 'DALAM_PERJALANAN' || job.status === 'DITERIMA') && (
          <motion.div className="space-y-2">
            {/* Current Location Display */}
            {currentLocation && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Lokasi Saya</p>
                    <p className="text-xs font-mono text-gray-900 dark:text-white">
                      {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
                    </p>
                  </div>
                </div>
              </div>
            )}
            <motion.button
              whileHover={{ scale: 1.02 }}
              onClick={openMaps}
              className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              {currentLocation ? 'Buka Navigasi' : 'Lihat Lokasi Tujuan'}
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* Camera Modal */}
      <AnimatePresence>
        {showCamera && (
          <CameraModal 
            onCapture={handleCapture} 
            onClose={() => setShowCamera(false)} 
          />
        )}
      </AnimatePresence>

      {/* Issue Reporting Modal */}
      <AnimatePresence>
        {showIssueModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowIssueModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold mb-4 dark:text-white">Laporkan Masalah</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 dark:text-gray-300">Jenis Masalah</label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl dark:bg-slate-700 dark:text-white"
                  >
                    <option value="">Pilih jenis masalah...</option>
                    <option value="ADDRESS_WRONG">Alamat Salah</option>
                    <option value="RECIPIENT_NOT_FOUND">Penerima Tidak Ditemukan</option>
                    <option value="RECIPIENT_REFUSED">Penerima Menolak</option>
                    <option value="DAMAGED">Barang Rusak</option>
                    <option value="LOST">Barang Hilang</option>
                    <option value="WEATHER">Cuaca Buruk</option>
                    <option value="TRAFFIC">Macet/Lalu Lintas</option>
                    <option value="OTHER">Lainnya</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2 dark:text-gray-300">Deskripsi</label>
                  <textarea
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Jelaskan masalah yang Anda alami..."
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl dark:bg-slate-700 dark:text-white h-24"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowIssueModal(false)}
                    className="flex-1 py-3 border border-gray-300 dark:border-gray-600 rounded-xl font-medium dark:text-white"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSubmitIssue}
                    disabled={submittingIssue}
                    className="flex-1 py-3 bg-red-500 text-white rounded-xl font-medium disabled:opacity-50"
                  >
                    {submittingIssue ? 'Mengirim...' : 'Kirim Laporan'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rating Modal */}
      <AnimatePresence>
        {showRatingModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
            onClick={() => setShowRatingModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold mb-4 dark:text-white text-center">Beri Rating</h3>
              
              <div className="space-y-4">
                <div className="flex justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={() => setRating(star)}
                      className="p-1"
                    >
                      <Star
                        className={`w-10 h-10 transition-colors ${
                          star <= rating 
                            ? 'text-yellow-400 fill-yellow-400' 
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>

                <p className="text-center text-sm text-gray-600 dark:text-gray-400">
                  {rating === 5 ? 'Sangat Puas!' : 
                   rating === 4 ? 'Puas' : 
                   rating === 3 ? 'Cukup' : 
                   rating === 2 ? 'Tidak Puas' : 'Sangat Tidak Puas'}
                </p>

                <div>
                  <label className="block text-sm font-medium mb-2 dark:text-gray-300">Komentar (Opsional)</label>
                  <textarea
                    value={ratingNote}
                    onChange={(e) => setRatingNote(e.target.value)}
                    placeholder="Berikan komentar..."
                    className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl dark:bg-slate-700 dark:text-white h-24"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowRatingModal(false)}
                    className="flex-1 py-3 border border-gray-300 dark:border-gray-600 rounded-xl font-medium dark:text-white"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleSubmitRating}
                    disabled={submittingRating}
                    className="flex-1 py-3 bg-yellow-500 text-white rounded-xl font-medium disabled:opacity-50"
                  >
                    {submittingRating ? 'Mengirim...' : 'Kirim Rating'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}