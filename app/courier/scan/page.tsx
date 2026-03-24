'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Delivery } from '@/types'
import { BrowserMultiFormatReader, NotFoundException } from '@zxing/library'
import {
  Camera,
  CameraOff,
  Flashlight,
  FlashlightOff,
  X,
  Check,
  AlertCircle,
  Info,
  HelpCircle,
  Settings,
  RotateCw,
  QrCode,
  Scan,
  ScanLine,
  Smartphone,
  FileText,
  Package,
  Truck,
  MapPin,
  User,
  Phone,
  Navigation,
  Clock,
  Calendar,
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  Wifi,
  WifiOff,
  Battery,
  BatteryFull,
  BatteryMedium,
  BatteryLow,
  Volume2,
  VolumeX,
  Vibrate,
  Sun,
  Moon,
  History,
  Bookmark,
  Share2,
  Download,
  Copy,
  CheckCircle,
  XCircle
} from 'lucide-react'

// Types
type ScanState = 'idle' | 'scanning' | 'success' | 'error' | 'not_found'
type CameraPermission = 'pending' | 'granted' | 'denied'

// QR Scanner Modal Component
interface CameraModalProps {
  onScan: (data: string) => void
  onClose: () => void
  flashOn: boolean
  toggleFlash: () => void
  cameraPermission: CameraPermission
  startCamera: () => void
  stopCamera: () => void
  videoRef: React.RefObject<HTMLVideoElement>
}

function CameraModal({ 
  onScan, 
  onClose, 
  flashOn, 
  toggleFlash,
  cameraPermission,
  startCamera,
  stopCamera,
  videoRef 
}: CameraModalProps) {
  const [zoom, setZoom] = useState(1)
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment')
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null)
  const [isOnline, setIsOnline] = useState(true)
  const [streamReady, setStreamReady] = useState(false)

  // Get real battery level
  useEffect(() => {
    // Check if Battery API is available
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setBatteryLevel(Math.round(battery.level * 100))
        
        battery.addEventListener('levelchange', () => {
          setBatteryLevel(Math.round(battery.level * 100))
        })
      }).catch(() => {
        setBatteryLevel(null)
      })
    } else {
      setBatteryLevel(null)
    }

    // Monitor online status
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    setIsOnline(navigator.onLine)
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Check if video stream is ready
  useEffect(() => {
    const videoElement = videoRef.current
    if (!videoElement) return
    
    const checkStream = () => {
      if (videoElement && videoElement.srcObject) {
        setStreamReady(true)
      } else {
        setStreamReady(false)
      }
    }
    
    // Check immediately
    checkStream()
    
    // Also listen for loadedmetadata event
    videoElement.addEventListener('loadedmetadata', checkStream)
    
    // Check periodically in case stream is set after mount
    const interval = setInterval(checkStream, 100)
    return () => {
      clearInterval(interval)
      videoElement.removeEventListener('loadedmetadata', checkStream)
    }
  }, [videoRef])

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
      <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-black/80 to-transparent p-4">
        <div className="flex items-center justify-between">
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/20 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-white" />
          </button>
          
          <div className="flex items-center gap-2">
            {/* Battery & Status */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-black/50 rounded-full backdrop-blur-sm">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-green-400" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-400" />
              )}
              {batteryLevel !== null ? (
                <>
                  {batteryLevel > 70 ? (
                    <BatteryFull className="w-4 h-4 text-green-400" />
                  ) : batteryLevel > 30 ? (
                    <BatteryMedium className="w-4 h-4 text-yellow-400" />
                  ) : (
                    <BatteryLow className="w-4 h-4 text-red-400" />
                  )}
                  <span className="text-xs text-white">{batteryLevel}%</span>
                </>
              ) : (
                <Battery className="w-4 h-4 text-gray-400" />
              )}
            </div>

            <button
              onClick={toggleFlash}
              className={`p-2 rounded-full transition-colors ${
                flashOn ? 'bg-yellow-500' : 'bg-black/50 hover:bg-white/20'
              }`}
            >
              {flashOn ? (
                <Flashlight className="w-5 h-5 text-white" />
              ) : (
                <FlashlightOff className="w-5 h-5 text-white" />
              )}
            </button>

            <button
              onClick={switchCamera}
              className="p-2 bg-black/50 hover:bg-white/20 rounded-full transition-colors"
            >
              <RotateCw className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>

      {/* Camera View */}
      <div className="flex-1 relative overflow-hidden bg-black">
        {/* Always show video element when scanning */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="absolute inset-0 w-full h-full object-cover"
          style={{ transform: `scale(${zoom})` }}
        />

        {/* Show overlay only if video not ready */}
        {!streamReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-black">
            <div className="text-center text-white">
              <Camera className="w-16 h-16 mx-auto mb-4 text-gray-400 animate-pulse" />
              <p className="text-lg font-medium mb-2">Memuat Kamera...</p>
            </div>
          </div>
        )}

        {/* Scanner Overlay */}
        {streamReady && (
          <>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-64 h-64">
                {/* Corner Markers */}
                <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-blue-500 rounded-tl-2xl"></div>
                <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-blue-500 rounded-tr-2xl"></div>
                <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-blue-500 rounded-bl-2xl"></div>
                <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-blue-500 rounded-br-2xl"></div>

                {/* Scanning Line */}
                <motion.div
                  animate={{
                    top: ['10%', '90%']
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                  className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-cyan-400 to-blue-500"
                />
              </div>
            </div>

            {/* Instructions */}
            <div className="absolute bottom-20 left-0 right-0 text-center">
              <p className="text-white/90 text-sm bg-black/50 px-4 py-2 rounded-full inline-flex items-center gap-2 backdrop-blur-sm">
                <ScanLine className="w-4 h-4 text-blue-400" />
                Arahkan QR Code ke dalam bingkai
              </p>
            </div>

            {/* Zoom Control */}
            <div className="absolute bottom-4 left-4 right-4">
              <input
                type="range"
                min="1"
                max="3"
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </>
        )}
      </div>
    </motion.div>
  )
}

// Job Found Card Component
function JobFoundCard({ job, onAccept, onReject }: { job: Delivery; onAccept: () => void; onReject: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden"
    >
      {/* Success Header */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-400 p-4 text-white">
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle className="w-6 h-6" />
          <h2 className="text-lg font-semibold">Job Ditemukan!</h2>
        </div>
        <p className="text-white/80 text-sm">Scan berhasil, job tersedia untuk diambil</p>
      </div>

      {/* Job Details */}
      <div className="p-4">
        {/* Tracking Code */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Kode Tracking</p>
            <p className="font-mono text-lg font-bold text-gray-900 dark:text-white">{job.trackingCode}</p>
          </div>
          <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full text-sm font-medium">
            {job.status}
          </span>
        </div>

        {/* Package Info */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
            <Package className="w-4 h-4 text-gray-400 mb-1" />
            <p className="text-xs text-gray-500 dark:text-gray-400">Jenis</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{job.itemType}</p>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
            <Truck className="w-4 h-4 text-gray-400 mb-1" />
            <p className="text-xs text-gray-500 dark:text-gray-400">Berat</p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{job.weight} kg</p>
          </div>
        </div>

        {/* Route Info */}
        <div className="space-y-3 mb-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <MapPin className="w-4 h-4 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Pengirim</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{job.senderName}</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
              <Navigation className="w-4 h-4 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Penerima</p>
              <p className="text-sm font-medium text-gray-900 dark:text-white">{job.receiverName}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{job.destinationAddress}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onReject}
            className="py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onAccept}
            className="py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium hover:shadow-lg transition-all"
          >
            Terima Job
          </button>
        </div>
      </div>
    </motion.div>
  )
}

// Manual Input Component
function ManualInput({ onSubmit, onCancel }: { onSubmit: (code: string) => void; onCancel: () => void }) {
  const [code, setCode] = useState('')
  const [recentScans, setRecentScans] = useState<string[]>([])

  // Load recent scans from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentScans')
    if (saved) {
      try {
        setRecentScans(JSON.parse(saved))
      } catch {
        setRecentScans([])
      }
    }
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (code.trim()) {
      // Save to recent scans
      const newRecent = [code.trim(), ...recentScans.filter(s => s !== code.trim()).slice(0, 4)]
      setRecentScans(newRecent)
      localStorage.setItem('recentScans', JSON.stringify(newRecent))
      onSubmit(code.trim())
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden"
    >
      <div className="p-4 border-b border-gray-100 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Input Kode Manual</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Masukkan kode tracking job</p>
      </div>

      <form onSubmit={handleSubmit} className="p-4">
        <div className="mb-4">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="Contoh: KRM123456"
            className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
            autoFocus
          />
        </div>

        {/* Recent Scans */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Scan Terakhir</p>
          <div className="flex flex-wrap gap-2">
            {recentScans.map((scan) => (
              <button
                key={scan}
                type="button"
                onClick={() => setCode(scan)}
                className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                {scan}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={!code.trim()}
            className="py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cari Job
          </button>
        </div>
      </form>
    </motion.div>
  )
}

// Main Component
export default function ScanQRPage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null)
  
  const [scanState, setScanState] = useState<ScanState>('idle')
  const [cameraPermission, setCameraPermission] = useState<CameraPermission>('pending')
  const [flashOn, setFlashOn] = useState(false)
  const [scannedData, setScannedData] = useState<Delivery | null>(null)
  const [errorMessage, setErrorMessage] = useState('')
  const [showManualInput, setShowManualInput] = useState(false)
  const [scanHistory, setScanHistory] = useState<{code: string; timestamp: number}[]>([])
  const [isProcessing, setIsProcessing] = useState(false)

  // Start camera with QR decoding
  const startCamera = useCallback(async () => {
    try {
      // First set scanning state to render video element
      setScanState('scanning')
      
      // Initialize QR code reader
      const codeReader = new BrowserMultiFormatReader()
      codeReaderRef.current = codeReader
      
      // Get video stream directly
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      })
      
      // Give a small delay to ensure video element is rendered
      await new Promise(resolve => setTimeout(resolve, 100))
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        
        // Wait for video to be ready
        await new Promise<void>((resolve) => {
          if (videoRef.current) {
            videoRef.current.onloadedmetadata = () => {
              videoRef.current?.play()
              resolve()
            }
            // Fallback timeout
            setTimeout(resolve, 2000)
          } else {
            resolve()
          }
        })
        
        setCameraPermission('granted')
        
        // Start QR code decoding from the video element
        codeReader.decodeFromVideoDevice(undefined, videoRef.current, (result, error) => {
          if (result) {
            // QR Code detected!
            const qrText = result.getText()
            console.log('QR Code detected:', qrText)
            // Use the ref to call handleQRScan
            if (handleQRScanRef.current) {
              handleQRScanRef.current(qrText)
            }
          }
          if (error && !(error instanceof NotFoundException)) {
            console.error('QR Scan error:', error)
          }
        })
      }
    } catch (err: any) {
      console.error('Camera error:', err)
      setScanState('idle')
      if (err.name === 'NotAllowedError') {
        setCameraPermission('denied')
        setErrorMessage('Izin kamera ditolak. Silakan izinkan akses kamera di pengaturan browser.')
      } else if (err.name === 'NotFoundError') {
        setCameraPermission('denied')
        setErrorMessage('Kamera tidak ditemukan. Pastikan perangkat memiliki kamera.')
      } else {
        setCameraPermission('denied')
        setErrorMessage('Tidak dapat mengakses kamera: ' + err.message)
      }
    }
  }, [])

  // Stop camera and QR reader
  const stopCamera = useCallback(() => {
    if (codeReaderRef.current) {
      codeReaderRef.current.reset()
      codeReaderRef.current = null
    }
    // Also try to stop stream from video element directly
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream
      stream.getTracks().forEach(track => track.stop())
      videoRef.current.srcObject = null
    }
  }, [])

  // Handle manual code submission
  const handleManualSubmit = async (code: string) => {
    // Prevent multiple API calls at the same time
    if (isProcessing) return
    setIsProcessing(true)
    
    try {
      const response = await fetch(`/api/deliveries/track/${code}`)
      const data = await response.json()

      if (response.ok && data) {
        // Check job status (case insensitive)
        // Valid statuses: MENUNGGU, DITUGASKAN, DITERIMA, DIAMBIL, DALAM_PERJALANAN, SEDANG_DIKIRIM, TERKIRIM, GAGAL
        // Only MENUNGGU can be accepted via QR scan
        const status = (data.status || '').toUpperCase()
        
        // Only allow accepting jobs with MENUNGGU status
        if (status === 'MENUNGGU') {
          setScannedData(data)
          setScanState('success')
          // Add to scan history with timestamp to ensure uniqueness
          const timestamp = Date.now()
          setScanHistory(prev => {
            const newHistory = [{ code, timestamp }, ...prev.filter(item => item.code !== code).slice(0, 4)]
            return newHistory
          })
        } else {
          // Show appropriate message based on status
          if (status === 'DITUGASKAN') {
            setErrorMessage('Job sudah ditugaskan ke kurir lain')
          } else if (status === 'DITERIMA' || status === 'DIAMBIL' || status === 'DALAM_PERJALANAN' || status === 'SEDANG_DIKIRIM' || status === 'MENUJU_TUJUAN') {
            setErrorMessage('Job sedang dalam pengiriman')
          } else if (status === 'TERKIRIM') {
            setErrorMessage('Job sudah selesai. Silakan lihat riwayat pengiriman.')
          } else if (status === 'GAGAL') {
            setErrorMessage('Job gagal dikirim. Silakan hubungi admin.')
          } else {
            setErrorMessage('Job tidak tersedia untuk diterima')
          }
          setScanState('error')
        }
      } else {
        setScanState('error')
        setErrorMessage('Job tidak ditemukan. Periksa kode lagi.')
      }
    } catch (error) {
      setScanState('error')
      setErrorMessage('Gagal mencari job. Coba lagi.')
    } finally {
      setIsProcessing(false)
    }
  }

  // Handle QR scan result - using ref to avoid dependency issues
  const handleQRScanRef = useRef<((qrData: string) => Promise<void>) | null>(null)

  // Handle QR scan result
  const handleQRScan = async (qrData: string) => {
    // Prevent multiple API calls at the same time
    if (isProcessing) return
    setIsProcessing(true)
    
    try {
      const trackingCode = qrData.trim()
      console.log('Scanning QR code:', trackingCode)
      
      const response = await fetch(`/api/deliveries/track/${trackingCode}`)
      const data = await response.json()
      
      console.log('API Response:', response.status, data)

      // Check if response is OK and has data
      if (response.ok && data && !data.error) {
        // Check job status (case insensitive)
        // Valid statuses: MENUNGGU, DITUGASKAN, DITERIMA, DIAMBIL, DALAM_PERJALANAN, SEDANG_DIKIRIM, TERKIRIM, GAGAL
        // Only MENUNGGU can be accepted via QR scan
        const status = (data.status || '').toUpperCase()
        console.log('Job status:', status)
        
        // Only allow accepting jobs with MENUNGGU status
        if (status === 'MENUNGGU') {
          setScannedData(data)
          setScanState('success')
          // Add to scan history with timestamp to ensure uniqueness
          const timestamp = Date.now()
          setScanHistory(prev => {
            const newHistory = [{ code: trackingCode, timestamp }, ...prev.filter(item => item.code !== trackingCode).slice(0, 4)]
            return newHistory
          })
          stopCamera()
        } else {
          // Stop camera for other statuses
          stopCamera()
          
          // Show appropriate message based on status
          if (status === 'DITUGASKAN') {
            setErrorMessage('Job sudah ditugaskan ke kurir lain')
          } else if (status === 'DITERIMA' || status === 'DIAMBIL' || status === 'DALAM_PERJALANAN' || status === 'SEDANG_DIKIRIM' || status === 'MENUJU_TUJUAN') {
            setErrorMessage('Job sedang dalam pengiriman')
          } else if (status === 'TERKIRIM') {
            setErrorMessage('Job sudah selesai. Silakan lihat riwayat pengiriman.')
          } else if (status === 'GAGAL') {
            setErrorMessage('Job gagal dikirim. Silakan hubungi admin.')
          } else {
            setErrorMessage('Job tidak tersedia untuk diterima')
          }
          setScanState('error')
        }
      } else {
        // Stop camera when delivery not found
        stopCamera()
        setScanState('error')
        setErrorMessage(data?.error || 'QR Code tidak valid atau job tidak ditemukan.')
      }
    } catch (error) {
      // Stop camera on error
      stopCamera()
      setScanState('error')
      setErrorMessage('Gagal memproses QR Code.')
      console.error('Scan error:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  // Store handleQRScan in ref for use in startCamera
  useEffect(() => {
    handleQRScanRef.current = handleQRScan
  }, [handleQRScan])

  // Toggle flash
  const toggleFlash = async () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const track = (videoRef.current.srcObject as MediaStream).getVideoTracks()[0]
      try {
        await track.applyConstraints({
          // @ts-ignore
          advanced: [{ torch: !flashOn }]
        })
        setFlashOn(!flashOn)
      } catch (e) {
        console.log('Flash not supported')
      }
    }
  }

  // Accept job
  const acceptJob = async () => {
    if (!scannedData) return

    try {
      const response = await fetch(`/api/courier/jobs/available/${scannedData.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      const data = await response.json()
      
      if (response.ok) {
        router.push(`/courier/jobs/${scannedData.id}`)
      } else {
        setErrorMessage(data.error || 'Gagal menerima job. Job mungkin sudah diambil.')
        setScanState('error')
      }
    } catch (error) {
      setErrorMessage('Terjadi kesalahan. Coba lagi.')
      setScanState('error')
    }
  }

  // Cleanup
  useEffect(() => {
    return () => {
      stopCamera()
    }
  }, [stopCamera])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800">
      <AnimatePresence mode="wait">
        {/* Camera Permission Denied */}
        {cameraPermission === 'denied' && (
          <motion.div
            key="permission-denied"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex flex-col items-center justify-center p-6"
          >
            <div className="text-center">
              <div className="w-24 h-24 bg-red-500/20 rounded-3xl flex items-center justify-center mx-auto mb-6">
                <CameraOff className="w-12 h-12 text-red-500" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Kamera Tidak Tersedia</h2>
              <p className="text-gray-400 mb-8 max-w-sm">{errorMessage}</p>
              
              <div className="space-y-3 w-full max-w-sm">
                <button
                  onClick={startCamera}
                  className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium"
                >
                  Coba Lagi
                </button>
                <button
                  onClick={() => setShowManualInput(true)}
                  className="w-full py-3 bg-gray-800 text-white rounded-xl font-medium border border-gray-700"
                >
                  Input Manual
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Idle State */}
        {scanState === 'idle' && cameraPermission !== 'denied' && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="min-h-screen flex flex-col items-center justify-center p-6"
          >
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-xl">
                <QrCode className="w-16 h-16 text-white" />
              </div>
              
              <h2 className="text-3xl font-bold text-white mb-3">Scan QR Code</h2>
              <p className="text-gray-400 mb-8 max-w-sm">
                Arahkan kamera ke QR Code untuk menerima job pengiriman
              </p>
              
              <div className="space-y-3 w-full max-w-sm">
                <button
                  onClick={startCamera}
                  className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium text-lg flex items-center justify-center gap-2 hover:shadow-lg transition-all"
                >
                  <Camera className="w-5 h-5" />
                  Buka Kamera
                </button>
                
                <button
                  onClick={() => setShowManualInput(true)}
                  className="w-full py-3 bg-gray-800 text-white rounded-xl font-medium border border-gray-700 hover:bg-gray-700 transition-colors"
                >
                  Input Kode Manual
                </button>
              </div>

              {/* Recent Scans */}
              {scanHistory.length > 0 && (
                <div className="mt-8 pt-8 border-t border-gray-700">
                  <p className="text-sm text-gray-400 mb-3">Scan Terakhir</p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {scanHistory.map((item) => (
                      <button
                        key={item.timestamp}
                        onClick={() => handleManualSubmit(item.code)}
                        className="px-3 py-1.5 bg-gray-800 rounded-lg text-sm text-gray-300 hover:bg-gray-700 transition-colors"
                      >
                        {item.code}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Scanning State */}
        {scanState === 'scanning' && (
          <CameraModal
            key="camera"
            onScan={handleQRScan}
            onClose={() => {
              stopCamera()
              setScanState('idle')
            }}
            flashOn={flashOn}
            toggleFlash={toggleFlash}
            cameraPermission={cameraPermission}
            startCamera={startCamera}
            stopCamera={stopCamera}
            videoRef={videoRef}
          />
        )}

        {/* Success State */}
        {scanState === 'success' && scannedData && (
          <motion.div
            key="success"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center p-4"
          >
            <JobFoundCard
              job={scannedData}
              onAccept={acceptJob}
              onReject={() => {
                setScannedData(null)
                setScanState('idle')
              }}
            />
          </motion.div>
        )}

        {/* Error State */}
        {scanState === 'error' && (
          <motion.div
            key="error"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="min-h-screen flex items-center justify-center p-4"
          >
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden max-w-sm w-full">
              <div className="bg-red-500 p-4 text-white">
                <div className="flex items-center gap-2 mb-2">
                  <XCircle className="w-6 h-6" />
                  <h2 className="text-lg font-semibold">Scan Gagal</h2>
                </div>
                <p className="text-white/80 text-sm">{errorMessage}</p>
              </div>
              
              <div className="p-4 space-y-3">
                <button
                  onClick={() => {
                    setScanState('idle')
                    setErrorMessage('')
                  }}
                  className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium"
                >
                  Coba Lagi
                </button>
                
                <button
                  onClick={() => router.back()}
                  className="w-full py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium"
                >
                  Kembali
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Manual Input Modal */}
        {showManualInput && (
          <motion.div
            key="manual"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          >
            <ManualInput
              onSubmit={handleManualSubmit}
              onCancel={() => setShowManualInput(false)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}