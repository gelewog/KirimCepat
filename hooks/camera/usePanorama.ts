// hooks/camera/usePanorama.ts
// =============================================================================
// Hook untuk Panorama Mode - pengambilan dan penggabungan foto panorama
// =============================================================================

import { useState, useCallback, useRef } from 'react'

export interface UsePanoramaReturn {
  panoramaImages: string[]
  isCapturingPanorama: boolean
  panoramaProgress: number
  isStitching: boolean
  startPanoramaCapture: () => void
  capturePanoramaFrame: (getFrame: () => string | null) => void
  stitchPanorama: () => Promise<string | null>
  resetPanorama: () => void
  setPanoramaImages: React.Dispatch<React.SetStateAction<string[]>>
}

const PANORAMA_FRAME_COUNT = 5
const JPEG_QUALITY = 0.95

export function usePanorama(): UsePanoramaReturn {
  const [panoramaImages, setPanoramaImages] = useState<string[]>([])
  const [isCapturingPanorama, setIsCapturingPanorama] = useState(false)
  const [panoramaProgress, setPanoramaProgress] = useState(0)
  const [isStitching, setIsStitching] = useState(false)

  const frameCountRef = useRef(0)
  const captureTimerRef = useRef<NodeJS.Timeout | null>(null)

  const startPanoramaCapture = useCallback(() => {
    setIsCapturingPanorama(true)
    setPanoramaImages([])
    setPanoramaProgress(0)
    frameCountRef.current = 0
  }, [])

  const capturePanoramaFrame = useCallback((getFrame: () => string | null) => {
    if (!isCapturingPanorama) return

    const frame = getFrame()
    if (frame) {
      setPanoramaImages(prev => [...prev, frame])
      frameCountRef.current += 1

      const progress = Math.min((frameCountRef.current / PANORAMA_FRAME_COUNT) * 100, 100)
      setPanoramaProgress(progress)

      if (frameCountRef.current < PANORAMA_FRAME_COUNT) {
        captureTimerRef.current = setTimeout(() => {
          capturePanoramaFrame(getFrame)
        }, 300)
      } else {
        setIsCapturingPanorama(false)
        setIsStitching(true)
      }
    }
  }, [isCapturingPanorama])

  const stitchPanorama = useCallback(async (): Promise<string | null> => {
    if (panoramaImages.length === 0) return null

    try {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return null

      const firstImg = new Image()
      firstImg.src = panoramaImages[0]
      await new Promise<void>(resolve => { firstImg.onload = resolve })

      const frameWidth = firstImg.width
      const frameHeight = firstImg.height
      const panoramaWidth = frameWidth * panoramaImages.length
      const panoramaHeight = frameHeight

      canvas.width = panoramaWidth
      canvas.height = panoramaHeight

      const loadPromises = panoramaImages.map((imgSrc, index) => {
        return new Promise<void>((resolve) => {
          const img = new Image()
          img.onload = () => {
            ctx.drawImage(img, index * frameWidth, 0)
            resolve()
          }
          img.onerror = () => resolve()
          img.src = imgSrc
        })
      })

      await Promise.all(loadPromises)

      const result = canvas.toDataURL('image/jpeg', JPEG_QUALITY)
      setIsStitching(false)
      setPanoramaProgress(100)

      return result
    } catch (error) {
      console.error('Error stitching panorama:', error)
      setIsStitching(false)
      return null
    }
  }, [panoramaImages])

  const resetPanorama = useCallback(() => {
    if (captureTimerRef.current) {
      clearTimeout(captureTimerRef.current)
    }
    setPanoramaImages([])
    setIsCapturingPanorama(false)
    setPanoramaProgress(0)
    setIsStitching(false)
    frameCountRef.current = 0
  }, [])

  return {
    panoramaImages,
    isCapturingPanorama,
    panoramaProgress,
    isStitching,
    startPanoramaCapture,
    capturePanoramaFrame,
    stitchPanorama,
    resetPanorama,
    setPanoramaImages
  }
}

export default usePanorama
