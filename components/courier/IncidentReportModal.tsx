'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  AlertTriangle, 
  Camera, 
  MapPin, 
  Send, 
  Loader2,
  ChevronDown,
  ChevronUp,
  Clock,
  Shield,
  Upload,
  Trash2,
  Maximize2,
  Minimize2,
  Mic,
  MicOff,
  Volume2,
  Navigation,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  Info,
  CheckCircle2,
  HelpCircle,
  FileText,
  Image as ImageIcon,
  Video,
  Paperclip,
  Download,
  Share2,
  Copy,
  ExternalLink,
  Check,
  AlertCircle,
  MessageSquare,
  Phone,
  Users,
  Package,
  Truck,
  Car,
  Home,
  Building,
  Store,
  Briefcase,
  Zap,
  TrendingUp,
  ArrowUpRight,
  ArrowDownLeft,
  Circle,
  CircleDot,
  Radio,
  Activity,
  Layers,
  Compass,
  Thermometer,
  Wind,
  Cloud,
  Droplets,
  Gauge,
  Eye,
  Sun,
  Moon,
  Star,
  Award,
  ZapOff,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Lock,
  Unlock,
  Key,
  Fingerprint,
  Scan,
  QrCode,
  Barcode,
  CreditCard,
  Wallet,
  DollarSign,
  Percent,
  BadgeCheck,
  BadgeX,
  BadgeAlert,
  BadgeInfo,
  BadgeMinus,
  BadgePlus,
  BadgePercent,
  Sparkles
} from 'lucide-react'

interface IncidentReportModalProps {
  isOpen: boolean
  onClose: () => void
  jobId: string
  trackingCode: string
  currentLocation?: { lat: number; lng: number }
}

type IncidentType = 
  | 'ACCIDENT' 
  | 'TRAFFIC_JAM' 
  | 'VEHICLE_ISSUE' 
  | 'RECIPIENT_NOT_AVAILABLE' 
  | 'PACKAGE_DAMAGED' 
  | 'WEATHER_ISSUE' 
  | 'ROAD_CLOSURE' 
  | 'SECURITY_CONCERN' 
  | 'ADDRESS_ISSUE' 
  | 'DELAYED_PICKUP' 
  | 'CUSTOMER_REQUEST' 
  | 'OTHER'

type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
type IncidentStatus = 'REPORTED' | 'IN_REVIEW' | 'IN_PROGRESS' | 'RESOLVED' | 'ESCALATED'

interface Attachment {
  id: string
  type: 'image' | 'video' | 'document' | 'audio'
  url: string
  thumbnail?: string
  name: string
  size: number
  uploadedAt: Date
}

interface Comment {
  id: string
  text: string
  author: string
  authorRole: 'courier' | 'dispatcher' | 'admin'
  timestamp: Date
  attachments?: Attachment[]
}

interface SimilarIncident {
  id: string
  type: IncidentType
  location: string
  timeAgo: string
  resolution: string
}

const INCIDENT_TYPES: { 
  value: IncidentType; 
  label: string; 
  icon: any; 
  color: string;
  bgColor: string;
  description: string;
  examples: string[];
}[] = [
  { 
    value: 'ACCIDENT', 
    label: 'Kecelakaan', 
    icon: AlertTriangle,
    color: 'red',
    bgColor: 'bg-red-50 dark:bg-red-500/10',
    description: 'Kecelakaan lalu lintas yang menghambat perjalanan',
    examples: ['Tabrakan beruntun', 'Kecelakaan tunggal', 'Kendaraan terguling']
  },
  { 
    value: 'TRAFFIC_JAM', 
    label: 'Kemacetan', 
    icon: Car,
    color: 'orange',
    bgColor: 'bg-orange-50 dark:bg-orange-500/10',
    description: 'Kemacetan parah yang menyebabkan keterlambatan',
    examples: ['Macet total', 'Padat merayap', 'Rekayasa lalu lintas']
  },
  { 
    value: 'VEHICLE_ISSUE', 
    label: 'Kendala Kendaraan', 
    icon: Truck,
    color: 'yellow',
    bgColor: 'bg-yellow-50 dark:bg-yellow-500/10',
    description: 'Masalah teknis pada kendaraan',
    examples: ['Ban bocor', 'Mesin mati', 'Kehabisan BBM']
  },
  { 
    value: 'RECIPIENT_NOT_AVAILABLE', 
    label: 'Penerima Tidak Ada', 
    icon: Home,
    color: 'blue',
    bgColor: 'bg-blue-50 dark:bg-blue-500/10',
    description: 'Penerima tidak berada di lokasi',
    examples: ['Tidak di rumah', 'Nomor tidak aktif', 'Alamat salah']
  },
  { 
    value: 'PACKAGE_DAMAGED', 
    label: 'Paket Rusak', 
    icon: Package,
    color: 'purple',
    bgColor: 'bg-purple-50 dark:bg-purple-500/10',
    description: 'Kondisi paket tidak sesuai standar',
    examples: ['Sobek', 'Basah', 'Penyok']
  },
  { 
    value: 'WEATHER_ISSUE', 
    label: 'Cuaca Buruk', 
    icon: Cloud,
    color: 'indigo',
    bgColor: 'bg-indigo-50 dark:bg-indigo-500/10',
    description: 'Kondisi cuaca ekstrem menghambat perjalanan',
    examples: ['Hujan deras', 'Banjir', 'Angin kencang']
  },
  { 
    value: 'ROAD_CLOSURE', 
    label: 'Jalan Tutup', 
    icon: MapPin,
    color: 'pink',
    bgColor: 'bg-pink-50 dark:bg-pink-500/10',
    description: 'Akses jalan tertutup atau diblokir',
    examples: ['Demonstrasi', 'Perbaikan jalan', 'Bencana alam']
  },
  { 
    value: 'SECURITY_CONCERN', 
    label: 'Keamanan', 
    icon: Shield,
    color: 'rose',
    bgColor: 'bg-rose-50 dark:bg-rose-500/10',
    description: 'Potensi ancaman keamanan',
    examples: ['Daerah rawan', 'Kriminalitas', 'Ancaman']
  },
  { 
    value: 'ADDRESS_ISSUE', 
    label: 'Alamat Bermasalah', 
    icon: Building,
    color: 'emerald',
    bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
    description: 'Kesulitan menemukan alamat tujuan',
    examples: ['Alamat tidak jelas', 'GPS error', 'Lokasi tersembunyi']
  },
  { 
    value: 'DELAYED_PICKUP', 
    label: 'Pickup Tertunda', 
    icon: Clock,
    color: 'cyan',
    bgColor: 'bg-cyan-50 dark:bg-cyan-500/10',
    description: 'Pengambilan paket mengalami keterlambatan',
    examples: ['Pengirim belum siap', 'Paket belum selesai', 'Toko tutup']
  },
  { 
    value: 'CUSTOMER_REQUEST', 
    label: 'Permintaan Khusus', 
    icon: MessageSquare,
    color: 'violet',
    bgColor: 'bg-violet-50 dark:bg-violet-500/10',
    description: 'Ada permintaan khusus dari customer',
    examples: ['Reschedule', 'Ganti alamat', 'Titip tetangga']
  },
  { 
    value: 'OTHER', 
    label: 'Lainnya', 
    icon: HelpCircle,
    color: 'slate',
    bgColor: 'bg-slate-50 dark:bg-slate-500/10',
    description: 'Insiden di luar kategori di atas',
    examples: ['Lain-lain']
  }
]

const SEVERITY_OPTIONS: { value: IncidentSeverity; label: string; color: string; icon: any }[] = [
  { value: 'LOW', label: 'Rendah', color: 'green', icon: CircleDot },
  { value: 'MEDIUM', label: 'Sedang', color: 'yellow', icon: Activity },
  { value: 'HIGH', label: 'Tinggi', color: 'orange', icon: Zap },
  { value: 'CRITICAL', label: 'Kritis', color: 'red', icon: AlertCircle }
]

const QUICK_ACTIONS = [
  { label: 'Request Bantuan', icon: Phone, color: 'red' },
  { label: 'Hubungi Dispatcher', icon: Users, color: 'blue' },
  { label: 'Cari Rute Alternatif', icon: Navigation, color: 'green' },
  { label: 'Update Status', icon: TrendingUp, color: 'purple' }
]

const SIMILAR_INCIDENTS: SimilarIncident[] = [
  {
    id: '1',
    type: 'TRAFFIC_JAM',
    location: 'Jl. Sudirman',
    timeAgo: '30 menit lalu',
    resolution: 'Rute alternatif via Gatot Subroto'
  },
  {
    id: '2',
    type: 'VEHICLE_ISSUE',
    location: 'Area Cawang',
    timeAgo: '2 jam lalu',
    resolution: 'Bantuan derek dikirim'
  },
  {
    id: '3',
    type: 'WEATHER_ISSUE',
    location: 'Jakarta Selatan',
    timeAgo: '1 jam lalu',
    resolution: 'Menunggu cuaca membaik'
  }
]

export default function IncidentReportModal({ 
  isOpen, 
  onClose, 
  jobId, 
  trackingCode,
  currentLocation 
}: IncidentReportModalProps) {
  // State untuk form utama
  const [incidentType, setIncidentType] = useState<IncidentType | ''>('')
  const [severity, setSeverity] = useState<IncidentSeverity>('MEDIUM')
  const [description, setDescription] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [error, setError] = useState('')
  const [estimatedDelay, setEstimatedDelay] = useState<number>(30)
  const [additionalNotes, setAdditionalNotes] = useState('')
  
  // State untuk UI/UX
  const [activeStep, setActiveStep] = useState(1)
  const [expandedSection, setExpandedSection] = useState<string | null>('type')
  const [showSimilarIncidents, setShowSimilarIncidents] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [isFullScreen, setIsFullScreen] = useState(false)
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})
  const [batteryLevel, setBatteryLevel] = useState<number>(100)
  const [isOnline, setIsOnline] = useState(true)
  const [signalStrength, setSignalStrength] = useState<'weak' | 'medium' | 'strong'>('strong')
  const [showGuidelines, setShowGuidelines] = useState(false)
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([])
  const [estimatedResponse, setEstimatedResponse] = useState<string>('')
  const [priority, setPriority] = useState<'normal' | 'urgent'>('normal')
  const [escalationLevel, setEscalationLevel] = useState(0)

  // Refs
  const fileInputRef = useRef<HTMLInputElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const audioChunksRef = useRef<Blob[]>([])
  const modalRef = useRef<HTMLDivElement>(null)
  const commentsEndRef = useRef<HTMLDivElement>(null)

  // Effects
  useEffect(() => {
    getBatteryLevel()
    setupNetworkListener()
    generateAISuggestions()
    calculateEstimatedResponse()
    
    const interval = setInterval(() => {
      if (isRecording) {
        setRecordingTime(prev => prev + 1)
      }
    }, 1000)
    
    return () => clearInterval(interval)
  }, [isRecording, incidentType])

  useEffect(() => {
    if (commentsEndRef.current) {
      commentsEndRef.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [comments])

  const getBatteryLevel = async () => {
    if ('getBattery' in navigator) {
      try {
        const battery = await (navigator as any).getBattery()
        setBatteryLevel(battery.level * 100)
      } catch (e) {}
    }
  }

  const setupNetworkListener = () => {
    setIsOnline(navigator.onLine)
    setSignalStrength(Math.random() > 0.5 ? 'strong' : 'medium')
    window.addEventListener('online', () => setIsOnline(true))
    window.addEventListener('offline', () => setIsOnline(false))
  }

  const generateAISuggestions = () => {
    if (incidentType) {
      const type = INCIDENT_TYPES.find(t => t.value === incidentType)
      if (type) {
        setAiSuggestions([
          `Sertakan foto kondisi ${type.label.toLowerCase()} untuk dokumentasi`,
          `Catat waktu kejadian untuk referensi`,
          `Laporkan jika ada saksi mata`,
          `Update status setiap 15 menit`
        ])
      }
    }
  }

  const calculateEstimatedResponse = () => {
    const now = new Date()
    const responseTime = new Date(now.getTime() + 15 * 60000)
    setEstimatedResponse(responseTime.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }))
  }

  // Handlers untuk attachments
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach(async (file) => {
      const id = Math.random().toString(36).substring(7)
      setUploadProgress(prev => ({ ...prev, [id]: 0 }))

      // Simulasi upload progress
      const interval = setInterval(() => {
        setUploadProgress(prev => {
          const current = prev[id] || 0
          if (current >= 100) {
            clearInterval(interval)
            return prev
          }
          return { ...prev, [id]: current + 10 }
        })
      }, 200)

      const reader = new FileReader()
      reader.onloadend = () => {
        clearInterval(interval)
        setUploadProgress(prev => ({ ...prev, [id]: 100 }))
        
        const attachment: Attachment = {
          id,
          type: file.type.startsWith('image/') ? 'image' : 
                file.type.startsWith('video/') ? 'video' : 
                file.type.startsWith('audio/') ? 'audio' : 'document',
          url: reader.result as string,
          name: file.name,
          size: file.size,
          uploadedAt: new Date()
        }
        setAttachments(prev => [...prev, attachment])
      }
      reader.readAsDataURL(file)
    })
  }

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id))
  }

  // Handlers untuk voice recording
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      audioChunksRef.current = []

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data)
      }

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' })
        const audioUrl = URL.createObjectURL(audioBlob)
        
        const attachment: Attachment = {
          id: Math.random().toString(36).substring(7),
          type: 'audio',
          url: audioUrl,
          name: `Recording_${new Date().toISOString()}.wav`,
          size: audioBlob.size,
          uploadedAt: new Date()
        }
        setAttachments(prev => [...prev, attachment])
        
        // Cleanup
        stream.getTracks().forEach(track => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)
      setRecordingTime(0)
    } catch (err) {
      console.error('Failed to start recording:', err)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
    }
  }

  // Handler untuk comment
  const addComment = () => {
    if (!newComment.trim()) return
    
    const comment: Comment = {
      id: Math.random().toString(36).substring(7),
      text: newComment,
      author: 'Anda (Kurir)',
      authorRole: 'courier',
      timestamp: new Date()
    }
    setComments(prev => [...prev, comment])
    setNewComment('')
  }

  // Format waktu rekaman
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  // Format ukuran file
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  // Handle submit
  const handleSubmit = async () => {
    if (!incidentType) {
      setError('Pilih jenis insiden terlebih dahulu')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const response = await fetch('/api/courier/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deliveryId: parseInt(jobId),
          type: incidentType,
          severity,
          description,
          additionalNotes,
          attachments: attachments.map(a => ({ type: a.type, url: a.url })),
          estimatedDelay,
          location: currentLocation,
          priority,
          reportedAt: new Date().toISOString()
        }),
      })

      if (response.ok) {
        setSubmitSuccess(true)
        
        // Auto close after success
        setTimeout(() => {
          onClose()
          resetForm()
        }, 3000)
      } else {
        const data = await response.json()
        setError(data.error || 'Gagal mengirim laporan')
      }
    } catch (err) {
      setError('Terjadi kesalahan jaringan. Laporan akan disimpan secara offline.')
      // Simpan ke localStorage untuk dikirim nanti
      saveOfflineReport()
    } finally {
      setIsSubmitting(false)
    }
  }

  const saveOfflineReport = () => {
    const offlineReports = JSON.parse(localStorage.getItem('offlineReports') || '[]')
    offlineReports.push({
      jobId,
      type: incidentType,
      severity,
      description,
      timestamp: new Date().toISOString()
    })
    localStorage.setItem('offlineReports', JSON.stringify(offlineReports))
    setSubmitSuccess(true)
  }

  const resetForm = () => {
    setIncidentType('')
    setSeverity('MEDIUM')
    setDescription('')
    setAdditionalNotes('')
    setAttachments([])
    setComments([])
    setActiveStep(1)
    setSubmitSuccess(false)
    setError('')
  }

  // Handle fullscreen
  const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
      modalRef.current?.requestFullscreen()
      setIsFullScreen(true)
    } else {
      document.exitFullscreen()
      setIsFullScreen(false)
    }
  }

  // Get current type data
  const currentType = INCIDENT_TYPES.find(t => t.value === incidentType)

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[2000]"
          />

          {/* Modal */}
          <motion.div
            ref={modalRef}
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className={`fixed inset-x-0 bottom-0 md:inset-auto md:bottom-1/2 md:left-1/2 md:-translate-x-1/2 md:translate-y-1/2 
              bg-white dark:bg-slate-900 rounded-t-3xl md:rounded-3xl shadow-2xl z-[2001] 
              overflow-hidden flex flex-col
              ${isFullScreen ? 'w-full h-full rounded-none' : 'w-full md:max-w-2xl max-h-[90vh] md:max-h-[80vh]'}`}
          >
            {/* Header - Gradient dengan status */}
            <div className={`bg-gradient-to-r ${
              severity === 'CRITICAL' ? 'from-red-600 to-rose-600' :
              severity === 'HIGH' ? 'from-orange-500 to-red-500' :
              severity === 'MEDIUM' ? 'from-yellow-500 to-orange-500' :
              'from-green-500 to-emerald-500'
            } p-4 text-white flex-shrink-0`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Laporkan Insiden</h2>
                    <div className="flex items-center gap-2">
                      <p className="text-white/80 text-xs">{trackingCode}</p>
                      <span className="w-1 h-1 bg-white/40 rounded-full" />
                      <p className="text-white/80 text-xs">{jobId}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {/* Status Online/Offline */}
                  <div className="px-2 py-1 bg-white/20 rounded-lg flex items-center gap-1">
                    {isOnline ? (
                      <Wifi className="w-3 h-3" />
                    ) : (
                      <WifiOff className="w-3 h-3" />
                    )}
                  </div>
                  
                  {/* Battery Level */}
                  <div className="px-2 py-1 bg-white/20 rounded-lg flex items-center gap-1">
                    {batteryLevel > 20 ? (
                      <Battery className="w-3 h-3" />
                    ) : (
                      <BatteryCharging className="w-3 h-3" />
                    )}
                    <span className="text-xs">{Math.round(batteryLevel)}%</span>
                  </div>
                  
                  {/* Fullscreen Toggle */}
                  <button
                    onClick={toggleFullScreen}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    {isFullScreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                  
                  {/* Close Button */}
                  <button
                    onClick={onClose}
                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Progress Steps */}
              <div className="flex items-center gap-2 mt-3">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex-1">
                    <div className={`h-1 rounded-full transition-all ${
                      step <= activeStep ? 'bg-white' : 'bg-white/30'
                    }`} />
                  </div>
                ))}
              </div>
              <div className="flex justify-between text-xs text-white/80 mt-1">
                <span>Identifikasi</span>
                <span>Detail</span>
                <span>Konfirmasi</span>
              </div>
            </div>

            {/* Content - Scrollable dengan padding bottom untuk footer */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4 pb-24">
              {submitSuccess ? (
                // Success State
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8"
                >
                  <div className="relative inline-block mb-6">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', damping: 10 }}
                      className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center"
                    >
                      <CheckCircle2 className="w-12 h-12 text-green-500" />
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    >
                      ✨
                    </motion.div>
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
                    Laporan Terkirim!
                  </h3>
                  <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">
                    Terima kasih atas laporan Anda. Tim kami akan segera menindaklanjuti.
                  </p>
                  
                  {/* Tracking Info */}
                  <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 mb-4">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="text-slate-500 dark:text-slate-400">ID Laporan</span>
                      <span className="font-mono text-slate-900 dark:text-white">INC-{Date.now().toString().slice(-8)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Estimasi Respon</span>
                      <span className="text-green-600 dark:text-green-400 font-medium">{estimatedResponse}</span>
                    </div>
                  </div>
                  
                  {/* Quick Actions */}
                  <div className="grid grid-cols-2 gap-2">
                    {QUICK_ACTIONS.map((action, index) => (
                      <button
                        key={index}
                        className={`p-3 bg-${action.color}-50 dark:bg-${action.color}-900/20 rounded-xl flex flex-col items-center gap-1`}
                      >
                        <action.icon className={`w-5 h-5 text-${action.color}-500`} />
                        <span className={`text-xs text-${action.color}-700 dark:text-${action.color}-300`}>
                          {action.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <>
                  {/* Step 1: Identifikasi */}
                  {activeStep === 1 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      {/* Incident Type Grid */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                          Jenis Insiden <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {INCIDENT_TYPES.map((type) => {
                            const Icon = type.icon
                            const isSelected = incidentType === type.value
                            
                            return (
                              <button
                                key={type.value}
                                onClick={() => {
                                  setIncidentType(type.value)
                                  setExpandedSection('details')
                                  generateAISuggestions()
                                }}
                                className={`relative p-3 rounded-xl text-left transition-all ${
                                  isSelected
                                    ? `${type.bgColor} ring-2 ring-${type.color}-500`
                                    : 'bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700'
                                }`}
                              >
                                <div className="flex flex-col items-center text-center gap-1">
                                  <Icon className={`w-6 h-6 ${
                                    isSelected ? `text-${type.color}-500` : 'text-slate-500 dark:text-slate-400'
                                  }`} />
                                  <span className={`text-xs font-medium ${
                                    isSelected ? `text-${type.color}-700 dark:text-${type.color}-300` : 'text-slate-700 dark:text-slate-300'
                                  }`}>
                                    {type.label}
                                  </span>
                                </div>
                                
                                {/* Badge untuk urgent */}
                                {type.value === 'ACCIDENT' && (
                                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                                    <Zap className="w-2 h-2 text-white" />
                                  </span>
                                )}
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* AI Suggestions */}
                      {aiSuggestions.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-3"
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="w-4 h-4 text-blue-500" />
                            <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                              Saran AI
                            </span>
                          </div>
                          <ul className="space-y-1">
                            {aiSuggestions.map((suggestion, index) => (
                              <li key={index} className="text-xs text-blue-600 dark:text-blue-400 flex items-start gap-2">
                                <span className="w-1 h-1 bg-blue-400 rounded-full mt-1.5 flex-shrink-0" />
                                {suggestion}
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}

                      {/* Severity Level */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                          Tingkat Keparahan
                        </label>
                        <div className="flex gap-2">
                          {SEVERITY_OPTIONS.map((sev) => {
                            const Icon = sev.icon
                            return (
                              <button
                                key={sev.value}
                                onClick={() => setSeverity(sev.value)}
                                className={`flex-1 p-3 rounded-xl border-2 transition-all ${
                                  severity === sev.value
                                    ? `border-${sev.color}-500 bg-${sev.color}-50 dark:bg-${sev.color}-500/10`
                                    : 'border-transparent bg-slate-50 dark:bg-slate-800'
                                }`}
                              >
                                <Icon className={`w-5 h-5 mx-auto mb-1 text-${sev.color}-500`} />
                                <span className={`text-xs font-medium text-${sev.color}-700 dark:text-${sev.color}-300`}>
                                  {sev.label}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Priority Toggle */}
                      <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-slate-500" />
                          <span className="text-sm text-slate-700 dark:text-slate-300">Prioritas</span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            onClick={() => setPriority('normal')}
                            className={`px-3 py-1 rounded-lg text-xs ${
                              priority === 'normal'
                                ? 'bg-blue-500 text-white'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            Normal
                          </button>
                          <button
                            onClick={() => setPriority('urgent')}
                            className={`px-3 py-1 rounded-lg text-xs ${
                              priority === 'urgent'
                                ? 'bg-red-500 text-white'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            Urgent
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 2: Detail */}
                  {activeStep === 2 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      {/* Description */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Deskripsi Kejadian
                        </label>
                        <textarea
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Jelaskan detail kejadian secara lengkap..."
                          rows={4}
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                        />
                      </div>

                      {/* Examples */}
                      {currentType && (
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
                          <p className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                            Contoh kejadian:
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {currentType.examples.map((example, index) => (
                              <span
                                key={index}
                                onClick={() => setDescription(example)}
                                className="px-2 py-1 bg-white dark:bg-slate-700 rounded-lg text-xs text-slate-600 dark:text-slate-400 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-600"
                              >
                                {example}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Estimated Delay */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Estimasi Keterlambatan
                        </label>
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min="0"
                            max="180"
                            step="15"
                            value={estimatedDelay}
                            onChange={(e) => setEstimatedDelay(parseInt(e.target.value))}
                            className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                          />
                          <span className="text-lg font-bold text-slate-900 dark:text-white min-w-[60px]">
                            {estimatedDelay} menit
                          </span>
                        </div>
                      </div>

                      {/* Additional Notes */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                          Catatan Tambahan
                        </label>
                        <input
                          type="text"
                          value={additionalNotes}
                          onChange={(e) => setAdditionalNotes(e.target.value)}
                          placeholder="Contoh: Jalan berlubang, penerima meminta ditunda"
                          className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                      </div>

                      {/* Location Info */}
                      {currentLocation && (
                        <div className="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <MapPin className="w-4 h-4 text-blue-500" />
                            <span className="text-xs font-medium text-blue-700 dark:text-blue-300">
                              Lokasi Saat Ini
                            </span>
                          </div>
                          <p className="text-xs text-blue-600 dark:text-blue-400 font-mono">
                            {currentLocation.lat.toFixed(6)}, {currentLocation.lng.toFixed(6)}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <button className="text-xs bg-white dark:bg-blue-900/30 px-2 py-1 rounded-lg text-blue-700 dark:text-blue-300">
                              Copy Koordinat
                            </button>
                            <button className="text-xs bg-white dark:bg-blue-900/30 px-2 py-1 rounded-lg text-blue-700 dark:text-blue-300">
                              Lihat di Maps
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Attachments */}
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                          Lampiran
                        </label>
                        
                        {/* Attachment Grid */}
                        {attachments.length > 0 && (
                          <div className="grid grid-cols-2 gap-2 mb-3">
                            {attachments.map((attachment) => (
                              <div key={attachment.id} className="relative group">
                                {attachment.type === 'image' && (
                                  <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                                    <img
                                      src={attachment.url}
                                      alt={attachment.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                )}
                                {attachment.type === 'audio' && (
                                  <div className="aspect-video rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center p-2">
                                    <Mic className="w-6 h-6 text-blue-500 mb-1" />
                                    <audio controls className="w-full h-8">
                                      <source src={attachment.url} type="audio/wav" />
                                    </audio>
                                  </div>
                                )}
                                {attachment.type === 'document' && (
                                  <div className="aspect-video rounded-xl bg-slate-100 dark:bg-slate-800 flex flex-col items-center justify-center p-2">
                                    <FileText className="w-6 h-6 text-orange-500 mb-1" />
                                    <p className="text-xs truncate w-full text-center">{attachment.name}</p>
                                  </div>
                                )}
                                
                                {/* Upload Progress */}
                                {uploadProgress[attachment.id] < 100 && (
                                  <div className="absolute inset-0 bg-black/50 rounded-xl flex items-center justify-center">
                                    <div className="text-center">
                                      <Loader2 className="w-6 h-6 text-white animate-spin mx-auto mb-1" />
                                      <span className="text-xs text-white">{uploadProgress[attachment.id]}%</span>
                                    </div>
                                  </div>
                                )}
                                
                                {/* Delete Button */}
                                <button
                                  onClick={() => removeAttachment(attachment.id)}
                                  className="absolute top-1 right-1 w-6 h-6 bg-red-500 text-white rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                                
                                {/* File Info */}
                                <div className="absolute bottom-1 left-1 right-1 bg-black/50 text-white text-[10px] px-1 py-0.5 rounded flex items-center justify-between">
                                  <span className="truncate">{attachment.name}</span>
                                  <span>{formatFileSize(attachment.size)}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Upload Buttons */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            className="flex-1 py-3 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                          >
                            <Camera className="w-4 h-4" />
                            <span className="text-sm">Foto/Video</span>
                          </button>
                          
                          <button
                            onClick={isRecording ? stopRecording : startRecording}
                            className={`flex-1 py-3 border-2 border-dashed rounded-xl flex items-center justify-center gap-2 transition-colors ${
                              isRecording 
                                ? 'border-red-500 bg-red-50 dark:bg-red-500/10 text-red-500'
                                : 'border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            {isRecording ? (
                              <>
                                <MicOff className="w-4 h-4" />
                                <span className="text-sm">Stop ({formatTime(recordingTime)})</span>
                              </>
                            ) : (
                              <>
                                <Mic className="w-4 h-4" />
                                <span className="text-sm">Rekam Suara</span>
                              </>
                            )}
                          </button>
                        </div>
                        
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*,video/*"
                          multiple
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </div>

                      {/* Similar Incidents */}
                      <div>
                        <button
                          onClick={() => setShowSimilarIncidents(!showSimilarIncidents)}
                          className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-xl"
                        >
                          <div className="flex items-center gap-2">
                            <Info className="w-4 h-4 text-slate-500" />
                            <span className="text-sm text-slate-700 dark:text-slate-300">
                              Insiden Serupa di Sekitar
                            </span>
                          </div>
                          {showSimilarIncidents ? (
                            <ChevronUp className="w-4 h-4 text-slate-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-slate-500" />
                          )}
                        </button>
                        
                        <AnimatePresence>
                          {showSimilarIncidents && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-2 mt-2">
                                {SIMILAR_INCIDENTS.map((incident) => (
                                  <div key={incident.id} className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                                        {incident.type}
                                      </span>
                                      <span className="text-[10px] text-slate-500">{incident.timeAgo}</span>
                                    </div>
                                    <p className="text-xs text-slate-500 mb-1">{incident.location}</p>
                                    <p className="text-xs text-green-600 dark:text-green-400">
                                      Solusi: {incident.resolution}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 3: Konfirmasi */}
                  {activeStep === 3 && (
                    <motion.div
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="space-y-4"
                    >
                      {/* Summary Card */}
                      <div className="bg-gradient-to-br from-slate-50 to-white dark:from-slate-800 dark:to-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">
                          Ringkasan Laporan
                        </h3>
                        
                        <div className="space-y-3">
                          {/* Jenis Insiden */}
                          {currentType && (
                            <div className="flex items-start gap-2">
                              <div className={`w-6 h-6 rounded-lg ${currentType.bgColor} flex items-center justify-center flex-shrink-0`}>
                                <currentType.icon className={`w-3 h-3 text-${currentType.color}-500`} />
                              </div>
                              <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Jenis Insiden</p>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                  {currentType.label}
                                </p>
                                <p className="text-xs text-slate-500 mt-0.5">{currentType.description}</p>
                              </div>
                            </div>
                          )}
                          
                          {/* Severity */}
                          <div className="flex items-start gap-2">
                            <div className={`w-6 h-6 rounded-lg bg-${SEVERITY_OPTIONS.find(s => s.value === severity)?.color}-100 dark:bg-${SEVERITY_OPTIONS.find(s => s.value === severity)?.color}-500/20 flex items-center justify-center`}>
                              {SEVERITY_OPTIONS.find(s => s.value === severity) && (
                                (() => {
                                  const SevIcon = SEVERITY_OPTIONS.find(s => s.value === severity)!.icon
                                  return <SevIcon className={`w-3 h-3 text-${SEVERITY_OPTIONS.find(s => s.value === severity)?.color}-500`} />
                                })()
                              )}
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Tingkat Keparahan</p>
                              <p className={`text-sm font-medium text-${SEVERITY_OPTIONS.find(s => s.value === severity)?.color}-600 dark:text-${SEVERITY_OPTIONS.find(s => s.value === severity)?.color}-400`}>
                                {SEVERITY_OPTIONS.find(s => s.value === severity)?.label}
                              </p>
                            </div>
                          </div>
                          
                          {/* Deskripsi */}
                          {description && (
                            <div className="flex items-start gap-2">
                              <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                <FileText className="w-3 h-3 text-slate-500" />
                              </div>
                              <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Deskripsi</p>
                                <p className="text-sm text-slate-900 dark:text-white">{description}</p>
                              </div>
                            </div>
                          )}
                          
                          {/* Estimasi Delay */}
                          <div className="flex items-start gap-2">
                            <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                              <Clock className="w-3 h-3 text-slate-500" />
                            </div>
                            <div>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Estimasi Keterlambatan</p>
                              <p className="text-sm font-medium text-slate-900 dark:text-white">{estimatedDelay} menit</p>
                            </div>
                          </div>
                          
                          {/* Lampiran */}
                          {attachments.length > 0 && (
                            <div className="flex items-start gap-2">
                              <div className="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
                                <Paperclip className="w-3 h-3 text-slate-500" />
                              </div>
                              <div>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Lampiran</p>
                                <p className="text-sm text-slate-900 dark:text-white">
                                  {attachments.length} file ({attachments.filter(a => a.type === 'image').length} foto, {attachments.filter(a => a.type === 'audio').length} rekaman)
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Comments Section */}
                      <div>
                        <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-3">
                          Komentar & Update
                        </h4>
                        
                        <div className="space-y-3 max-h-40 overflow-y-auto mb-3">
                          {comments.map((comment) => (
                            <div key={comment.id} className="flex gap-2">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                                comment.authorRole === 'courier' ? 'bg-blue-100 dark:bg-blue-500/20' :
                                comment.authorRole === 'dispatcher' ? 'bg-purple-100 dark:bg-purple-500/20' :
                                'bg-green-100 dark:bg-green-500/20'
                              }`}>
                                {comment.authorRole === 'courier' && <User className="w-3 h-3 text-blue-500" />}
                                {comment.authorRole === 'dispatcher' && <Users className="w-3 h-3 text-purple-500" />}
                                {comment.authorRole === 'admin' && <Shield className="w-3 h-3 text-green-500" />}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-xs font-medium text-slate-900 dark:text-white">
                                    {comment.author}
                                  </span>
                                  <span className="text-[10px] text-slate-500">
                                    {comment.timestamp.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600 dark:text-slate-400">{comment.text}</p>
                              </div>
                            </div>
                          ))}
                          <div ref={commentsEndRef} />
                        </div>
                        
                        {/* Add Comment */}
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Tambah komentar..."
                            className="flex-1 px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            onKeyPress={(e) => e.key === 'Enter' && addComment()}
                          />
                          <button
                            onClick={addComment}
                            className="px-3 py-2 bg-blue-500 text-white rounded-xl text-xs font-medium"
                          >
                            Kirim
                          </button>
                        </div>
                      </div>
                      
                      {/* Disclaimer */}
                      <div className="bg-yellow-50 dark:bg-yellow-500/10 rounded-xl p-3">
                        <div className="flex items-start gap-2">
                          <ShieldAlert className="w-4 h-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-medium text-yellow-800 dark:text-yellow-200 mb-1">
                              Perhatian
                            </p>
                            <p className="text-[10px] text-yellow-700 dark:text-yellow-300">
                              Dengan mengirimkan laporan ini, Anda menyatakan bahwa informasi yang diberikan adalah benar dan dapat dipertanggungjawabkan. Laporan palsu dapat dikenakan sanksi.
                            </p>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Error */}
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-red-50 dark:bg-red-500/10 rounded-xl"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xs font-medium text-red-800 dark:text-red-200 mb-1">
                            Error
                          </p>
                          <p className="text-[10px] text-red-700 dark:text-red-300">{error}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </>
              )}
            </div>

            {/* Footer - Fixed dengan tombol aksi */}
            {!submitSuccess && (
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700">
                {/* Guidelines Toggle */}
                <button
                  onClick={() => setShowGuidelines(!showGuidelines)}
                  className="flex items-center gap-1 mb-3 mx-auto"
                >
                  <HelpCircle className="w-3 h-3 text-slate-400" />
                  <span className="text-[10px] text-slate-400">
                    {showGuidelines ? 'Sembunyikan' : 'Lihat'} Panduan Pelaporan
                  </span>
                </button>
                
                {/* Guidelines */}
                <AnimatePresence>
                  {showGuidelines && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden mb-3"
                    >
                      <div className="bg-blue-50 dark:bg-blue-500/10 rounded-xl p-3 text-[10px] text-blue-700 dark:text-blue-300 space-y-1">
                        <p>• Sertakan foto/video jika memungkinkan</p>
                        <p>• Catat waktu kejadian dengan akurat</p>
                        <p>• Jelaskan kronologi secara detail</p>
                        <p>• Update jika ada perkembangan</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                
                {/* Navigation Buttons */}
                <div className="flex gap-2">
                  {activeStep > 1 && (
                    <button
                      onClick={() => setActiveStep(prev => prev - 1)}
                      className="flex-1 py-3 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300"
                    >
                      Kembali
                    </button>
                  )}
                  
                  {activeStep < 3 ? (
                    <button
                      onClick={() => {
                        if (activeStep === 1 && !incidentType) {
                          setError('Pilih jenis insiden terlebih dahulu')
                          return
                        }
                        setError('')
                        setActiveStep(prev => prev + 1)
                      }}
                      className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl text-sm font-medium"
                    >
                      Lanjut
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="flex-1 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Mengirim...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Kirim Laporan
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}