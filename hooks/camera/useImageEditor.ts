// hooks/camera/useImageEditor.ts
// Hook untuk Image Editor - filter, crop, annotation, transform, undo/redo, share/download

import { useState, useCallback, useRef } from 'react'

export type EditorRotation = 0 | 90 | 180 | 270

export interface Annotation {
  id: string
  type: 'text' | 'arrow' | 'circle' | 'square' | 'highlight'
  content?: string
  position: { x: number; y: number }
  color: string
  size?: number
}

export interface FilterPreset {
  name: string
  filter: string
  brightness: number
  contrast: number
  saturation: number
}

const FILTER_PRESETS_DATA: FilterPreset[] = [
  { name: 'Normal', filter: 'none', brightness: 0, contrast: 0, saturation: 0 },
  { name: 'Vibrant', filter: 'brightness(1.05) contrast(1.1) saturate(1.2)', brightness: 0.05, contrast: 0.1, saturation: 0.2 },
  { name: 'Cool', filter: 'brightness(1) contrast(1) saturate(1.1) hue-rotate(-10deg)', brightness: 0, contrast: 0, saturation: 0.1 },
  { name: 'Warm', filter: 'brightness(1.05) contrast(1.05) saturate(1.1) hue-rotate(10deg)', brightness: 0.05, contrast: 0.05, saturation: 0.1 },
  { name: 'Dramatic', filter: 'brightness(0.9) contrast(1.3) saturate(1.1)', brightness: -0.1, contrast: 0.3, saturation: 0.1 },
  { name: 'Vintage', filter: 'sepia(0.3) brightness(0.95) contrast(1.1)', brightness: -0.05, contrast: 0.1, saturation: 0 },
  { name: 'B&W', filter: 'grayscale(1) brightness(1) contrast(1.1)', brightness: 0, contrast: 0.1, saturation: -1 },
  { name: 'HDR', filter: 'brightness(1.1) contrast(1.2) saturate(1.3)', brightness: 0.1, contrast: 0.2, saturation: 0.3 }
]

const PHOTO_TAGS_DATA = ['paket', 'alamat', 'penerima', 'kendaraan', 'bukti']
const JPEG_QUALITY_EDIT = 0.95
const MAX_HISTORY = 20

export const FILTER_PRESETS = FILTER_PRESETS_DATA
export const PHOTO_TAGS = PHOTO_TAGS_DATA

export function useImageEditor() {
  const [brightness, setBrightness] = useState(0)
  const [contrast, setContrast] = useState(0)
  const [saturation, setSaturation] = useState(0)
  const [selectedFilter, setSelectedFilter] = useState('none')
  const [rotation, setRotation] = useState<EditorRotation>(0)
  const [flipH, setFlipH] = useState(false)
  const [flipV, setFlipV] = useState(false)
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const [selectedColor, setSelectedColor] = useState('#FF0000')
  const [drawingMode, setDrawingMode] = useState<'text' | 'arrow' | 'circle' | 'square' | 'highlight'>('highlight')
  const [isCropping, setIsCropping] = useState(false)
  const [cropRatio, setCropRatio] = useState('full')
  const [cropArea, setCropArea] = useState({ x: 10, y: 10, width: 80, height: 80 })
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const rotateLeft = useCallback(() => setRotation(prev => (prev - 90) as EditorRotation), [])
  const rotateRight = useCallback(() => setRotation(prev => (prev + 90) as EditorRotation), [])
  const toggleFlipH = useCallback(() => setFlipH(prev => !prev), [])
  const toggleFlipV = useCallback(() => setFlipV(prev => !prev), [])
  const addAnnotation = useCallback((annotation: Annotation) => setAnnotations(prev => [...prev, annotation]), [])
  const removeAnnotation = useCallback((id: string) => setAnnotations(prev => prev.filter(a => a.id !== id)), [])
  const clearAnnotations = useCallback(() => setAnnotations([]), [])
  const toggleTag = useCallback((tagId: string) => setSelectedTags(prev => prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]), [])

  const saveToHistory = useCallback((imageData: string) => {
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1)
      newHistory.push(imageData)
      if (newHistory.length > MAX_HISTORY) newHistory.shift()
      return newHistory
    })
    setHistoryIndex(prev => Math.min(prev + 1, MAX_HISTORY - 1))
  }, [historyIndex])

  const undo = useCallback(() => {
    if (historyIndex > 0) setHistoryIndex(prev => prev - 1)
  }, [historyIndex])

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) setHistoryIndex(prev => prev + 1)
  }, [historyIndex, history.length])

  const reset = useCallback(() => {
    setBrightness(0); setContrast(0); setSaturation(0)
    setSelectedFilter('none'); setRotation(0); setFlipH(false); setFlipV(false)
    setAnnotations([]); setIsCropping(false); setSelectedTags([])
    setHistory([]); setHistoryIndex(-1)
  }, [])

  const downloadImage = useCallback((filename?: string) => {
    if (!canvasRef.current) return
    const link = document.createElement('a')
    link.download = filename || `photo-${Date.now()}.jpg`
    link.href = canvasRef.current.toDataURL('image/jpeg', JPEG_QUALITY_EDIT)
    link.click()
  }, [])

  const shareImage = useCallback(async (title = 'Foto Pengiriman', text = 'Dokumentasi'): Promise<boolean> => {
    if (!canvasRef.current || !navigator.share) return false
    try {
      const blob = await new Promise<Blob>((resolve) => {
        canvasRef.current!.toBlob(b => resolve(b!), 'image/jpeg', JPEG_QUALITY_EDIT)
      })
      const file = new File([blob], `photo-${Date.now()}.jpg`, { type: 'image/jpeg' })
      await navigator.share({ files: [file], title, text })
      return true
    } catch { return false }
  }, [])

  const getEditedImage = useCallback((): string | null => {
    if (!canvasRef.current) return null
    return canvasRef.current.toDataURL('image/jpeg', JPEG_QUALITY_EDIT)
  }, [])

  const getMetadata = useCallback(() => ({
    brightness, contrast, saturation, filter: selectedFilter,
    rotation, flipH, flipV, tags: selectedTags
  }), [brightness, contrast, saturation, selectedFilter, rotation, flipH, flipV, selectedTags])

  return {
    brightness, setBrightness, contrast, setContrast, saturation, setSaturation,
    selectedFilter, setSelectedFilter, rotation, setRotation,
    flipH, setFlipH, flipV, setFlipV,
    rotateLeft, rotateRight, toggleFlipH, toggleFlipV,
    annotations, addAnnotation, removeAnnotation, clearAnnotations,
    selectedColor, setSelectedColor, drawingMode, setDrawingMode,
    isCropping, setIsCropping, cropRatio, setCropRatio, cropArea, setCropArea,
    selectedTags, toggleTag, history, historyIndex, canvasRef,
    undo, redo, saveToHistory, reset, downloadImage, shareImage, getEditedImage, getMetadata
  }
}
