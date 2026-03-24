'use client'

import { useState, useRef, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Camera, Check, RefreshCw, ImageIcon, Upload, AlertCircle, RotateCw, ZoomIn, ZoomOut, Sun, Sparkles } from 'lucide-react'

interface PhotoCaptureModalProps {
  isOpen: boolean
  onClose: () => void
  onPhotoCapture: (photo: string, metadata: PhotoMetadata) => void
  jobId: string
}

interface PhotoMetadata {
  timestamp: string
  location?: { lat: number; lng: number }
  size: { width: number; height: number }
  type: string
}

const JPEG_QUALITY = 0.95

export default function PhotoCaptureModal({ isOpen, onClose, onPhotoCapture, jobId }: PhotoCaptureModalProps) {
  const [currentImage, setCurrentImage] = useState<string | null>(null)
  const [cameraState, setCameraState] = useState<'idle' | 'starting' | 'active' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment')
  const [isFlipping, setIsFlipping] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [flashMode, setFlashMode] = useState<'off' | 'on'>('off')

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const locationRef = useRef<{ lat: number; lng: number } | undefined>(undefined)

  // Get location
  useEffect(() => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => { locationRef.current = { lat: pos.coords.latitude, lng: pos.coords.longitude } },
        () => {}
      )
    }
  }, [])

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      setCameraState('starting')
      setErrorMessage('')

      const constraints: MediaStreamConstraints = {
        video: { facingMode, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }

      setCameraState('active')
    } catch (err) {
      console.error('Error accessing camera:', err)
      setCameraState('error')
      if (err instanceof DOMException) {
        switch (err.name) {
          case 'NotAllowedError': setErrorMessage('Izin kamera ditolak.'); break
          case 'NotFoundError': setErrorMessage('Kamera tidak ditemukan.'); break
          default: setErrorMessage('Tidak dapat mengakses kamera.')
        }
      }
    }
  }, [facingMode])

  // Stop camera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setCameraState('idle')
  }, [])

  // Flip camera
  const flipCamera = useCallback(async () => {
    setIsFlipping(true)
    stopCamera()
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
    await new Promise(resolve => setTimeout(resolve, 100))
    await startCamera()
    setIsFlipping(false)
  }, [stopCamera, startCamera])

  // Capture photo
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    context.drawImage(video, 0, 0)

    const imageData = canvas.toDataURL('image/jpeg', JPEG_QUALITY)
    setCurrentImage(imageData)
  }, [])

  // File upload
  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || !files[0]) return

    const reader = new FileReader()
    reader.onload = () => {
      setCurrentImage(reader.result as string)
    }
    reader.readAsDataURL(files[0])
  }, [])

  // Confirm photo
  const handleConfirm = useCallback(() => {
    if (currentImage) {
      onPhotoCapture(currentImage, {
        timestamp: new Date().toISOString(),
        location: locationRef.current,
        size: { width: 0, height: 0 },
        type: 'capture'
      })
      onClose()
    }
  }, [currentImage, onPhotoCapture, onClose])

  // Cleanup
  useEffect(() => {
    return () => { if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()) }
  }, [])

  useEffect(() => {
    if (!isOpen) {
      stopCamera()
      setCurrentImage(null)
    } else {
      const timer = setTimeout(() => { if (cameraState === 'idle') startCamera() }, 500)
      return () => clearTimeout(timer)
    }
  }, [isOpen, cameraState, startCamera, stopCamera])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[2000]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-4 md:inset-8 bg-slate-900 rounded-3xl shadow-2xl z-[2001] overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center">
                  <Camera className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-white font-semibold">Dokumentasi Pengiriman</h2>
                  <p className="text-xs text-slate-400">Job #{jobId.slice(-8)}</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-xl">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {/* Camera/Preview */}
            <div className="flex-1 relative bg-black overflow-hidden">
              {!currentImage ? (
                <>
                  {/* Camera View */}
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ visibility: cameraState === 'active' ? 'visible' : 'hidden' }}
                  />

                  {/* Loading */}
                  {cameraState === 'starting' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black">
                      <div className="text-center">
                        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-white text-sm">Mengaktifkan kamera...</p>
                      </div>
                    </div>
                  )}

                  {/* Error */}
                  {cameraState === 'error' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/90">
                      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 max-w-sm text-center">
                        <AlertCircle className="w-12 h-12 text-red-400 mx-auto mb-3" />
                        <p className="text-red-400 mb-4">{errorMessage}</p>
                        <button onClick={startCamera} className="px-4 py-2 bg-red-500 text-white rounded-lg">Coba Lagi</button>
                      </div>
                    </div>
                  )}

                  {/* Idle - Start Camera / Upload */}
                  {cameraState === 'idle' && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900">
                      <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mb-4">
                        <Camera className="w-10 h-10 text-slate-400" />
                      </div>
                      <p className="text-slate-400 text-center mb-6 max-w-xs">Ambil foto sebagai bukti pengiriman</p>
                      <div className="flex gap-3">
                        <button onClick={() => fileInputRef.current?.click()} className="px-6 py-3 bg-blue-500 text-white rounded-xl font-medium">Pilih File</button>
                        <button onClick={startCamera} className="px-6 py-3 bg-slate-700 text-white rounded-xl font-medium">Buka Kamera</button>
                      </div>
                    </div>
                  )}

                  {/* Controls */}
                  {cameraState === 'active' && (
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent">
                      {/* Zoom */}
                      <div className="flex items-center gap-2 px-4 mb-4">
                        <ZoomOut className="w-4 h-4 text-white/60" />
                        <input
                          type="range"
                          min="1"
                          max="5"
                          step="0.1"
                          value={zoom}
                          onChange={(e) => setZoom(parseFloat(e.target.value))}
                          className="flex-1 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer"
                        />
                        <ZoomIn className="w-4 h-4 text-white/60" />
                        <span className="text-white text-xs min-w-[40px]">{zoom.toFixed(1)}x</span>
                      </div>

                      {/* Main Controls */}
                      <div className="flex items-center justify-between">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="p-3 bg-white/10 rounded-xl text-white hover:bg-white/20"
                        >
                          <ImageIcon className="w-6 h-6" />
                        </button>

                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setFlashMode(prev => prev === 'off' ? 'on' : 'off')}
                            className={`p-3 rounded-xl ${flashMode === 'on' ? 'bg-yellow-500 text-white' : 'bg-white/10 text-white/60'}`}
                          >
                            {flashMode === 'on' ? <Sun className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
                          </button>

                          <button
                            onClick={capturePhoto}
                            className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg hover:scale-105 transition-transform"
                          >
                            <div className="w-16 h-16 border-4 border-slate-900 rounded-full" />
                          </button>

                          <button
                            onClick={flipCamera}
                            disabled={isFlipping}
                            className="p-3 bg-white/10 rounded-xl text-white hover:bg-white/20 disabled:opacity-50"
                          >
                            <RotateCw className={`w-6 h-6 ${isFlipping ? 'animate-spin' : ''}`} />
                          </button>
                        </div>

                        <button
                          onClick={onClose}
                          className="p-3 bg-white/10 rounded-xl text-white hover:bg-white/20"
                        >
                          <X className="w-6 h-6" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                /* Preview */
                <div className="relative w-full h-full">
                  <img src={currentImage} alt="Preview" className="w-full h-full object-contain" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 flex items-center justify-center gap-4 bg-gradient-to-t from-black/80 to-transparent">
                    <button
                      onClick={() => { setCurrentImage(null); startCamera() }}
                      className="px-6 py-3 bg-white/20 text-white rounded-xl font-medium flex items-center gap-2"
                    >
                      <RefreshCw className="w-5 h-5" /> Ulangi
                    </button>
                    <button
                      onClick={handleConfirm}
                      className="px-6 py-3 bg-green-500 text-white rounded-xl font-medium flex items-center gap-2"
                    >
                      <Check className="w-5 h-5" /> Kirim
                    </button>
                  </div>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              className="hidden"
            />
            <canvas ref={canvasRef} className="hidden" />
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
