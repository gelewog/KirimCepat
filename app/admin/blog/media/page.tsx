'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import NextLink from 'next/link'
import { 
  Plus,
  Search,
  Trash2,
  Loader2,
  Image as ImageIcon,
  Folder,
  Upload,
  X,
  Grid,
  List,
  Eye,
  Copy,
  Check,
  AlertCircle,
  Filter,
  Calendar
} from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import * as Dialog from '@radix-ui/react-dialog'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

// Types
interface MediaFile {
  id: number
  url: string
  filename: string
  type: string
  size: number
  width?: number
  height?: number
  createdAt: string
}

// Since we don't have a media library model, we'll simulate with localStorage
// In a real app, this would connect to an S3 or similar storage

const STORAGE_KEY = 'blog_media_library'

// Helper to get/set media from localStorage
function getMediaFiles(): MediaFile[] {
  if (typeof window === 'undefined') return []
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored ? JSON.parse(stored) : []
}

function saveMediaFiles(files: MediaFile[]) {
  if (typeof window === 'undefined') return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(files))
}

// Sample placeholder images for demo
const PLACEHOLDER_IMAGES = [
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800',
  'https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=800',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
  'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=800',
  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800',
  'https://images.unsplash.com/photo-1504639725590-34d0984388bd?w=800',
  'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=800',
  'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=800',
  'https://images.unsplash.com/photo-1522542550221-31fd8575f5f?w=800',
  'https://images.unsplash.com/photo-1587620962725-abab7fe55159?w=800',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800',
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800',
]

// Empty State
function EmptyState({ onAddMedia }: { onAddMedia: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <ImageIcon className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        Media library kosong
      </h3>
      <p className="text-gray-500 dark:text-gray-400 text-center max-w-md mb-6">
        Upload gambar pertama Anda untuk digunakan di artikel blog.
      </p>
      <button
        onClick={onAddMedia}
        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
      >
        <Upload className="w-4 h-4" />
        Upload Media
      </button>
    </div>
  )
}

// Loading Skeleton
function GridSkeleton() {
  return (
    <div className="animate-pulse grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg" />
      ))}
    </div>
  )
}

// Main Component
export default function MediaLibraryPage() {
  const [files, setFiles] = useState<MediaFile[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [filteredFiles, setFilteredFiles] = useState<MediaFile[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [copiedId, setCopiedId] = useState<number | null>(null)
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load media files
  useEffect(() => {
    // Initialize with sample images if empty
    const stored = getMediaFiles()
    if (stored.length === 0) {
      // Add sample placeholder images
      const samples: MediaFile[] = PLACEHOLDER_IMAGES.map((url, index) => ({
        id: index + 1,
        url,
        filename: `sample-${index + 1}.jpg`,
        type: 'image/jpeg',
        size: Math.floor(Math.random() * 500000) + 100000,
        width: 800,
        height: 600,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString()
      }))
      saveMediaFiles(samples)
      setFiles(samples)
    } else {
      setFiles(stored)
    }
    setLoading(false)
  }, [])

  // Filter files
  useEffect(() => {
    if (!searchInput.trim()) {
      setFilteredFiles(files)
    } else {
      const search = searchInput.toLowerCase()
      setFilteredFiles(files.filter(file => 
        file.filename.toLowerCase().includes(search)
      ))
    }
  }, [searchInput, files])

  // Upload file
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files
    if (!uploadedFiles || uploadedFiles.length === 0) return

    setUploading(true)
    try {
      const newFiles: MediaFile[] = []
      
      for (let i = 0; i < uploadedFiles.length; i++) {
        const file = uploadedFiles[i]
        
        // Create object URL for preview
        const url = URL.createObjectURL(file)
        
        // Get image dimensions
        let width = 0
        let height = 0
        if (file.type.startsWith('image/')) {
          const img = new Image()
          await new Promise<void>((resolve) => {
            img.onload = () => {
              width = img.width
              height = img.height
              resolve()
            }
            img.onerror = () => resolve()
            img.src = url
          })
        }

        const newFile: MediaFile = {
          id: Date.now() + i,
          url,
          filename: file.name,
          type: file.type,
          size: file.size,
          width,
          height,
          createdAt: new Date().toISOString()
        }
        
        newFiles.push(newFile)
      }

      const updatedFiles = [...newFiles, ...files]
      setFiles(updatedFiles)
      saveMediaFiles(updatedFiles)
      
      toast.success(`${newFiles.length} file berhasil diupload`)
      setUploadDialogOpen(false)
    } catch (error) {
      console.error('Error uploading:', error)
      toast.error('Gagal mengupload file')
    } finally {
      setUploading(false)
    }
  }

  // Delete file
  const handleDelete = (file: MediaFile) => {
    if (!confirm(`Hapus "${file.filename}"?`)) return
    
    const updatedFiles = files.filter(f => f.id !== file.id)
    setFiles(updatedFiles)
    saveMediaFiles(updatedFiles)
    toast.success('File dihapus')
  }

  // Copy URL
  const handleCopyUrl = (file: MediaFile) => {
    navigator.clipboard.writeText(file.url)
    setCopiedId(file.id)
    setTimeout(() => setCopiedId(null), 2000)
    toast.success('URL copied to clipboard')
  }

  // Add sample images
  const handleAddSamples = () => {
    const newSamples: MediaFile[] = PLACEHOLDER_IMAGES.slice(0, 6).map((url, index) => ({
      id: Date.now() + index,
      url,
      filename: `sample-${Date.now()}-${index + 1}.jpg`,
      type: 'image/jpeg',
      size: Math.floor(Math.random() * 500000) + 100000,
      width: 800,
      height: 600,
      createdAt: new Date().toISOString()
    }))
    
    const updatedFiles = [...newSamples, ...files]
    setFiles(updatedFiles)
    saveMediaFiles(updatedFiles)
    toast.success('Sample images added')
  }

  // Format file size
  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 p-6"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Media Library
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500 dark:text-gray-400">
              <NextLink href="/admin" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                Dashboard
              </NextLink>
              <span>/</span>
              <NextLink href="/admin/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                Blog
              </NextLink>
              <span>/</span>
              <span className="text-gray-900 dark:text-white">Media</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {/* View Toggle */}
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
              >
                <Grid className={`w-4 h-4 ${viewMode === 'grid' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
              >
                <List className={`w-4 h-4 ${viewMode === 'list' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`} />
              </button>
            </div>
            <button
              onClick={() => setUploadDialogOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <ImageIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {files.length}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Files</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <Folder className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {files.filter(f => f.type.startsWith('image/')).length}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Images</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <AlertCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {formatSize(files.reduce((acc, f) => acc + f.size, 0))}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Size</p>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari media..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Media Grid/List */}
        {loading ? (
          <GridSkeleton />
        ) : filteredFiles.length === 0 ? (
          <EmptyState onAddMedia={() => setUploadDialogOpen(true)} />
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <AnimatePresence>
              {filteredFiles.map(file => (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group relative aspect-square rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 hover:border-indigo-500 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedFile(file)
                    setPreviewOpen(true)
                  }}
                >
                  {file.type.startsWith('image/') ? (
                    <img 
                      src={file.url} 
                      alt={file.filename}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Folder className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleCopyUrl(file)
                      }}
                      className="p-2 bg-white/20 hover:bg-white/30 rounded-lg"
                      title="Copy URL"
                    >
                      {copiedId === file.id ? (
                        <Check className="w-4 h-4 text-green-400" />
                      ) : (
                        <Copy className="w-4 h-4 text-white" />
                      )}
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleDelete(file)
                      }}
                      className="p-2 bg-white/20 hover:bg-red-500 rounded-lg"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Preview</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Filename</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Size</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Dimensions</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Date</th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredFiles.map(file => (
                  <tr key={file.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                    <td className="px-4 py-3">
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                        {file.type.startsWith('image/') ? (
                          <img src={file.url} alt={file.filename} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Folder className="w-6 h-6 text-gray-400" />
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">
                        {file.filename}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      {formatSize(file.size)}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      {file.width && file.height ? `${file.width}x${file.height}` : '-'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                      {format(new Date(file.createdAt), 'dd MMM yyyy', { locale: id })}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleCopyUrl(file)}
                          className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg"
                          title="Copy URL"
                        >
                          {copiedId === file.id ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(file)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Upload Dialog */}
      <Dialog.Root open={uploadDialogOpen} onOpenChange={setUploadDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl z-50">
            <Dialog.Title className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Upload Media
            </Dialog.Title>
            
            <div 
              className="border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-lg p-8 text-center hover:border-indigo-500 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,video/*"
                className="hidden"
                onChange={handleUpload}
              />
              {uploading ? (
                <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto" />
              ) : (
                <>
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    Klik untuk upload atau drag & drop
                  </p>
                  <p className="text-xs text-gray-400">
                    PNG, JPG, GIF, MP4 up to 10MB
                  </p>
                </>
              )}
            </div>

            <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                Butuh contoh gambar? 
              </p>
              <button
                onClick={handleAddSamples}
                className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Tambah contoh gambar dari Unsplash
              </button>
            </div>
            
            <div className="flex justify-end gap-3 mt-4">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                  Tutup
                </button>
              </Dialog.Close>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Preview Dialog */}
      <Dialog.Root open={previewOpen} onOpenChange={setPreviewOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/80 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl max-h-[90vh] p-0 shadow-xl z-50">
            {selectedFile && (
              <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden">
                <div className="relative">
                  {selectedFile.type.startsWith('image/') ? (
                    <img 
                      src={selectedFile.url} 
                      alt={selectedFile.filename}
                      className="w-full max-h-[70vh] object-contain"
                    />
                  ) : (
                    <div className="w-full h-64 flex items-center justify-center bg-gray-100 dark:bg-gray-900">
                      <Folder className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  <Dialog.Close asChild>
                    <button className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white">
                      <X className="w-5 h-5" />
                    </button>
                  </Dialog.Close>
                </div>
                <div className="p-4">
                  <p className="font-medium text-gray-900 dark:text-white mb-2">
                    {selectedFile.filename}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span>{formatSize(selectedFile.size)}</span>
                    {selectedFile.width && selectedFile.height && (
                      <span>{selectedFile.width}x{selectedFile.height}</span>
                    )}
                    <span>{format(new Date(selectedFile.createdAt), 'dd MMM yyyy HH:mm', { locale: id })}</span>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleCopyUrl(selectedFile)}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm"
                    >
                      {copiedId === selectedFile.id ? (
                        <>
                          <Check className="w-4 h-4" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          Copy URL
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        handleDelete(selectedFile)
                        setPreviewOpen(false)
                      }}
                      className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
