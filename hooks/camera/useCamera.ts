// hooks/camera/useCamera.ts
// Hook untuk manajemen kamera - access, streaming, dan kontrol dasar

import { useState, useRef, useCallback, useEffect } from 'react'

export type CameraState = 'idle' | 'starting' | 'active' | 'error' | 'paused'
export type FacingMode = 'user' | 'environment'
export type FlashMode = 'off' | 'on' | 'auto' | 'torch'
export type AspectRatio = '1:1' | '4:3' | '16:9' | 'full'
export type GridMode = 'none' | 'rule-of-thirds' | 'grid' | 'golden-ratio'
export type FocusMode = 'auto' | 'manual' | 'continuous'
export type WhiteBalance = 'auto' | 'daylight' | 'cloudy' | 'shade' | 'fluorescent' | 'incandescent'
export type ImageFormat = 'JPEG' | 'PNG' | 'HEIC'

export interface UseCameraReturn {
  cameraState: CameraState
  facingMode: FacingMode
  flashMode: FlashMode
  aspectRatio: AspectRatio
  gridMode: GridMode
  focusMode: FocusMode
  whiteBalance: WhiteBalance
  zoom: number
  resolution: string
  format: ImageFormat
  burstCount: number
  errorMessage: string
  isFlipping: boolean
  focusPoint: { x: number; y: number } | null
  videoRef: React.RefObject<HTMLVideoElement>
  canvasRef: React.RefObject<HTMLCanvasElement>
  streamRef: React.MutableRefObject<MediaStream | null>
  videoTrackRef: React.MutableRefObject<MediaStreamTrack | null>
  startCamera: () => Promise<void>
  stopCamera: () => void
  flipCamera: () => Promise<void>
  setFlashMode: (mode: FlashMode) => void
  setAspectRatio: (ratio: AspectRatio) => void
  setGridMode: (mode: GridMode) => void
  setFocusMode: (mode: FocusMode) => void
  setWhiteBalance: (wb: WhiteBalance) => void
  setZoom: (zoom: number) => void
  setResolution: (res: string) => void
  setFormat: (format: ImageFormat) => void
  setBurstCount: (count: number) => void
  tapToFocus: (x: number, y: number) => Promise<void>
  capturePhoto: (aspectRatio: AspectRatio, zoom: number) => string | null
  applySettings: () => void
}

const JPEG_QUALITY = 0.95

// White balance to color temperature mapping
const WHITE_BALANCE_TEMPERATURE: Record<WhiteBalance, number> = {
  auto: 5500,
  daylight: 6500,
  cloudy: 7000,
  shade: 7500,
  fluorescent: 4000,
  incandescent: 2700
}

// CSS filter fallback for white balance
const getWhiteBalanceCSSFilter = (wb: WhiteBalance): string => {
  switch (wb) {
    case 'daylight': return 'sepia(0.1) saturate(1.1)'
    case 'cloudy': return 'sepia(0.15) saturate(1.15)'
    case 'shade': return 'sepia(0.2) saturate(1.2)'
    case 'fluorescent': return 'sepia(-0.1) saturate(0.9)'
    case 'incandescent': return 'sepia(0.15) saturate(0.8)'
    default: return 'none'
  }
}

export function useCamera(): UseCameraReturn {
  const [cameraState, setCameraState] = useState<CameraState>('idle')
  const [facingMode, setFacingMode] = useState<FacingMode>('environment')
  const [flashMode, setFlashMode] = useState<FlashMode>('off')
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('full')
  const [gridMode, setGridMode] = useState<GridMode>('rule-of-thirds')
  const [focusMode, setFocusMode] = useState<FocusMode>('auto')
  const [whiteBalance, setWhiteBalance] = useState<WhiteBalance>('auto')
  const [zoom, setZoom] = useState(1)
  const [resolution, setResolution] = useState('4K')
  const [format, setFormat] = useState<ImageFormat>('JPEG')
  const [burstCount, setBurstCount] = useState(5)
  const [errorMessage, setErrorMessage] = useState('')
  const [isFlipping, setIsFlipping] = useState(false)
  const [focusPoint, setFocusPoint] = useState<{ x: number; y: number } | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const videoTrackRef = useRef<MediaStreamTrack | null>(null)
  const startCameraRef = useRef<(() => Promise<void>) | null>(null)
  const stopCameraRef = useRef<(() => void) | null>(null)

  const getResolutionConstraints = useCallback(() => {
    switch (resolution) {
      case '4K': return { width: { ideal: 3840 }, height: { ideal: 2160 } }
      case '1080p': return { width: { ideal: 1920 }, height: { ideal: 1080 } }
      case '720p': return { width: { ideal: 1280 }, height: { ideal: 720 } }
      case 'VGA': return { width: { ideal: 640 }, height: { ideal: 480 } }
      default: return { width: { ideal: 3840 }, height: { ideal: 2160 } }
    }
  }, [resolution])

  // Apply white balance using MediaStreamTrack.applyConstraints()
  const applyWhiteBalance = useCallback((stream: MediaStream) => {
    const track = stream.getVideoTracks()[0]
    if (!track) return

    // Apply CSS filter as fallback
    const wbFilter = getWhiteBalanceCSSFilter(whiteBalance)
    if (videoRef.current) {
      videoRef.current.style.filter = wbFilter
    }

    // Try to apply color temperature if supported
    try {
      const capabilities = track.getCapabilities()
      if (capabilities && 'colorTemperature' in capabilities) {
        track.applyConstraints({
          advanced: [{ 
            colorTemperature: WHITE_BALANCE_TEMPERATURE[whiteBalance] 
          }] as any
        })
      }
    } catch (e) {
      // Fallback to CSS filter
    }
  }, [whiteBalance])

  // Apply focus mode using MediaStreamTrack.applyConstraints()
  const applyFocusMode = useCallback((stream: MediaStream) => {
    const track = stream.getVideoTracks()[0]
    if (!track) return

    try {
      const capabilities = track.getCapabilities()
      
      if (focusMode === 'continuous') {
        if (capabilities && 'focusMode' in capabilities) {
          track.applyConstraints({
            advanced: [{ focusMode: 'continuous' } as any]
          })
        }
      } else if (focusMode === 'auto') {
        if (capabilities && 'focusMode' in capabilities) {
          track.applyConstraints({
            advanced: [{ focusMode: 'auto' } as any]
          })
        }
      } else if (focusMode === 'manual') {
        if (capabilities && 'focusMode' in capabilities) {
          track.applyConstraints({
            advanced: [{ focusMode: 'manual', focusDistance: 0 } as any]
          })
        }
      }
    } catch (e) {
      // Focus mode not supported on this device
    }
  }, [focusMode])

  // Apply zoom using MediaStreamTrack.applyConstraints()
  const applyZoom = useCallback((stream: MediaStream) => {
    const track = stream.getVideoTracks()[0]
    if (!track) return

    try {
      const capabilities = track.getCapabilities()
      if (capabilities && 'zoom' in capabilities) {
        const maxZoom = (capabilities as any).zoom?.max || 10
        const minZoom = (capabilities as any).zoom?.min || 1
        const clampedZoom = Math.min(Math.max(zoom, minZoom), maxZoom)
        
        track.applyConstraints({
          advanced: [{ zoom: clampedZoom } as any]
        })
        
        // Also apply to video element for visual zoom
        if (videoRef.current) {
          videoRef.current.style.transform = `scale(${clampedZoom})`
        }
      }
    } catch (e) {
      // Zoom not supported, use CSS transform as fallback
      if (videoRef.current) {
        videoRef.current.style.transform = `scale(${zoom})`
      }
    }
  }, [zoom])

  // Apply flash/torch mode
  const applyFlashMode = useCallback((stream: MediaStream) => {
    const track = stream.getVideoTracks()[0]
    if (!track) return

    try {
      if (flashMode === 'torch') {
        track.applyConstraints({
          advanced: [{ torch: true } as any]
        })
      } else {
        track.applyConstraints({
          advanced: [{ torch: false } as any]
        })
      }
    } catch (e) {
      // Torch not supported
    }
  }, [flashMode])

  // Apply all settings to the stream
  const applySettings = useCallback(() => {
    if (!streamRef.current) return
    
    applyWhiteBalance(streamRef.current)
    applyFocusMode(streamRef.current)
    applyZoom(streamRef.current)
    applyFlashMode(streamRef.current)
  }, [applyWhiteBalance, applyFocusMode, applyZoom, applyFlashMode])

  // Handle tap to focus - focus on specific point
  const handleTapToFocus = useCallback(async (x: number, y: number) => {
    if (!streamRef.current) return
    
    const track = streamRef.current.getVideoTracks()[0]
    if (!track) return

    try {
      const capabilities = track.getCapabilities()
      
      // Show focus indicator
      setFocusPoint({ x, y })
      setTimeout(() => setFocusPoint(null), 1500)

      // Try to apply manual focus at point
      if (capabilities && 'focusMode' in capabilities) {
        // pointsOfInterest is not widely supported, so we set manual focus
        track.applyConstraints({
          advanced: [{ 
            focusMode: 'manual',
            focusDistance: 0 // Near focus
          } as any]
        })
      }
    } catch (e) {
      // Fallback: just show focus indicator
      setFocusPoint({ x, y })
      setTimeout(() => setFocusPoint(null), 1000)
    }
  }, [])

  const startCamera = useCallback(async () => {
    try {
      setCameraState('starting')
      setErrorMessage('')
      
      let attempts = 0
      const maxAttempts = 10
      while (!videoRef.current && attempts < maxAttempts) {
        await new Promise(resolve => setTimeout(resolve, 100))
        attempts++
      }
      
      if (!videoRef.current) {
        throw new Error('Video element not available')
      }

      const constraints: any = {
        video: {
          facingMode,
          ...getResolutionConstraints()
        },
        audio: false
      }

      const stream = await navigator.mediaDevices.getUserMedia(constraints)
      streamRef.current = stream
      videoTrackRef.current = stream.getVideoTracks()[0] || null
      
      videoRef.current.srcObject = stream
      
      // Apply all settings
      applyWhiteBalance(stream)
      applyFocusMode(stream)
      applyZoom(stream)
      applyFlashMode(stream)

      await new Promise<void>((resolve) => {
        if (videoRef.current) {
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play().then(() => resolve()).catch(() => resolve())
          }
          setTimeout(resolve, 2000)
        } else {
          resolve()
        }
      })

      setCameraState('active')
    } catch (err) {
      console.error('Error accessing camera:', err)
      setCameraState('error')
      if (err instanceof DOMException) {
        switch (err.name) {
          case 'NotAllowedError':
            setErrorMessage('Izin kamera ditolak.')
            break
          case 'NotFoundError':
            setErrorMessage('Kamera tidak ditemukan.')
            break
          case 'NotReadableError':
            setErrorMessage('Kamera sedang digunakan aplikasi lain.')
            break
          case 'OverconstrainedError':
            setErrorMessage('Kamera tidak mendukung konfigurasi.')
            break
          default:
            setErrorMessage('Tidak dapat mengakses kamera.')
        }
      }
    }
  }, [facingMode, resolution, applyWhiteBalance, applyFocusMode, applyZoom, applyFlashMode, getResolutionConstraints])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    setCameraState('idle')
  }, [])

  const flipCamera = useCallback(async () => {
    setIsFlipping(true)
    stopCamera()
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
    await new Promise(resolve => setTimeout(resolve, 100))
    await startCamera()
    setIsFlipping(false)
  }, [stopCamera, startCamera])

  // Get MIME type based on format
  const getMimeType = useCallback((): string => {
    switch (format) {
      case 'PNG': return 'image/png'
      case 'HEIC': return 'image/heic'
      default: return 'image/jpeg'
    }
  }, [format])

  const capturePhoto = useCallback((captureAspectRatio: AspectRatio, captureZoom: number): string | null => {
    if (!videoRef.current || !canvasRef.current) return null

    const video = videoRef.current
    const canvas = canvasRef.current
    const context = canvas.getContext('2d')
    if (!context) return null

    let width = video.videoWidth
    let height = video.videoHeight

    switch (captureAspectRatio) {
      case '1:1': width = height = Math.min(width, height); break
      case '4:3': height = (width * 3) / 4; break
      case '16:9': height = (width * 9) / 16; break
    }

    canvas.width = width
    canvas.height = height

    const sourceX = (video.videoWidth - width / captureZoom) / 2
    const sourceY = (video.videoHeight - height / captureZoom) / 2
    const sourceWidth = width / captureZoom
    const sourceHeight = height / captureZoom

    context.drawImage(video, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height)

    // Use selected format
    const mimeType = getMimeType()
    return canvas.toDataURL(mimeType, JPEG_QUALITY)
  }, [getMimeType])

  startCameraRef.current = startCamera
  stopCameraRef.current = stopCamera

  // Apply settings when they change (after camera is active)
  useEffect(() => {
    if (cameraState === 'active' && streamRef.current) {
      applySettings()
    }
  }, [whiteBalance, focusMode, zoom, flashMode, cameraState, applySettings])

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
    }
  }, [])

  return {
    cameraState, facingMode, flashMode, aspectRatio, gridMode, focusMode,
    whiteBalance, zoom, resolution, format, burstCount, errorMessage, isFlipping, focusPoint,
    videoRef, canvasRef, streamRef, videoTrackRef, startCamera, stopCamera,
    flipCamera, setFlashMode, setAspectRatio, setGridMode, setFocusMode,
    setWhiteBalance, setZoom, setResolution, setFormat, setBurstCount,
    tapToFocus: handleTapToFocus, capturePhoto, applySettings
  }
}
