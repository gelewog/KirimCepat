'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import NextLink from 'next/link'
import { 
  Plus,
  Pencil,
  Trash2,
  Folder,
  X,
  Check,
  Loader2,
  FileText,
  AlertCircle,
  ChevronRight,
  Search,
  ArrowUpDown,
  ChevronLeft,
  ChevronFirst,
  ChevronLast
} from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import * as Dialog from '@radix-ui/react-dialog'
import * as AlertDialog from '@radix-ui/react-alert-dialog'

// Types
interface BlogCategory {
  id: number
  name: string
  slug: string
  description: string | null
  color: string
  icon: string | null
  isActive: boolean
  sortOrder: number
  postsCount: number
  createdAt: string
  updatedAt: string
}

interface CategoryFormData {
  name: string
  description: string
  color: string
  slug: string
  icon: string
  isActive: boolean
  sortOrder: number
}

// Predefined colors for color picker
const PREDEFINED_COLORS = [
  '#3B82F6', // Blue
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#22c55e', // Green
  '#84cc16', // Lime
  '#eab308', // Yellow
  '#f97316', // Orange
  '#ef4444', // Red
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#6366f1', // Indigo
  '#14b8a6', // Teal
]

// Empty State Component
function EmptyState({ onAddCategory }: { onAddCategory: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <Folder className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        Belum ada kategori
      </h3>
      <p className="text-gray-500 dark:text-gray-400 text-center max-w-md mb-6">
        Mulai dengan membuat kategori pertama Anda untuk mengorganisir artikel blog.
      </p>
      <button
        onClick={onAddCategory}
        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
      >
        <Plus className="w-4 h-4" />
        Tambah Kategori
      </button>
    </div>
  )
}

// Category Card Component
function CategoryCard({ 
  category, 
  onEdit, 
  onDelete,
  isSelected,
  onToggleSelect
}: { 
  category: BlogCategory
  onEdit: (category: BlogCategory) => void
  onDelete: (category: BlogCategory) => void
  isSelected: boolean
  onToggleSelect: (id: number) => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4, boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' }}
      className={`bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border transition-all group ${isSelected ? 'border-indigo-500 ring-2 ring-indigo-500/20' : 'border-gray-100 dark:border-gray-700'}`}
    >
      <div className="flex items-start gap-4">
        {/* Checkbox for bulk selection */}
        <button
          onClick={() => onToggleSelect(category.id)}
          className={`mt-1 w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
            isSelected 
              ? 'bg-indigo-600 border-indigo-600' 
              : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400'
          }`}
        >
          {isSelected && <Check className="w-3 h-3 text-white" />}
        </button>

        {/* Color Indicator */}
        <div 
          className="w-4 h-12 rounded-lg flex-shrink-0"
          style={{ backgroundColor: category.color }}
        />
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">
              {category.name}
            </h3>
            <span className={`px-2 py-0.5 text-xs rounded-full ${
              category.isActive 
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
            }`}>
              {category.isActive ? 'Aktif' : 'Nonaktif'}
            </span>
          </div>
          
          {category.description && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
              {category.description}
            </p>
          )}
          
          <div className="flex items-center gap-2 mt-3 text-sm text-gray-400">
            <FileText className="w-4 h-4" />
            <span>{category.postsCount} artikel</span>
          </div>
        </div>
      </div>
      
      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
        <button
          onClick={() => onEdit(category)}
          className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
          title="Edit"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(category)}
          className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          title="Hapus"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  )
}

// Category Form Dialog Component
function CategoryFormDialog({
  open,
  onOpenChange,
  editingCategory,
  onSave,
  saving
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  editingCategory: BlogCategory | null
  onSave: (data: CategoryFormData) => void
  saving: boolean
}) {
  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
    color: '#3B82F6',
    slug: '',
    icon: '',
    isActive: true,
    sortOrder: 0
  })
  const [showCustomColor, setShowCustomColor] = useState(false)

  // Reset form when editing category changes or dialog opens
  useEffect(() => {
    if (open) {
      if (editingCategory) {
        setFormData({
          name: editingCategory.name,
          description: editingCategory.description || '',
          color: editingCategory.color,
          slug: editingCategory.slug,
          icon: editingCategory.icon || '',
          isActive: editingCategory.isActive,
          sortOrder: editingCategory.sortOrder
        })
      } else {
        setFormData({
          name: '',
          description: '',
          color: '#3B82F6',
          slug: '',
          icon: '',
          isActive: true,
          sortOrder: 0
        })
      }
      setShowCustomColor(false)
    }
  }, [open, editingCategory])

  // Auto-generate slug from name
  const handleNameChange = (name: string) => {
    const slug = name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
    setFormData(prev => ({ ...prev, name, slug }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.name.trim()) {
      toast.error('Nama kategori wajib diisi')
      return
    }
    if (!formData.slug.trim()) {
      toast.error('Slug wajib diisi')
      return
    }
    onSave(formData)
  }

  const isPredefinedColor = PREDEFINED_COLORS.includes(formData.color)

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl z-50 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between mb-6">
            <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-white">
              {editingCategory ? 'Edit Kategori' : 'Tambah Kategori'}
            </Dialog.Title>
            <Dialog.Close asChild>
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Nama Kategori <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Contoh: Teknologi"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>

            {/* Slug Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.slug}
                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))}
                placeholder="contoh-teknologi"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                required
              />
            </div>

            {/* Description Textarea */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Deskripsi
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Deskripsi kategori..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Color Picker */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Warna
              </label>
              <div className="flex flex-wrap gap-2 mb-2">
                {PREDEFINED_COLORS.map(color => (
                  <button
                    key={color}
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({ ...prev, color }))
                      setShowCustomColor(false)
                    }}
                    className={`w-8 h-8 rounded-lg transition-transform ${
                      formData.color === color 
                        ? 'ring-2 ring-offset-2 ring-indigo-500 scale-110' 
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setShowCustomColor(!showCustomColor)}
                  className="w-8 h-8 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 hover:border-gray-400"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              
              {/* Custom Color Input */}
              <AnimatePresence>
                {showCustomColor && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                        className="w-10 h-10 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={formData.color}
                        onChange={(e) => setFormData(prev => ({ ...prev, color: e.target.value }))}
                        placeholder="#3B82F6"
                        className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Icon Input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Icon (Opsional)
              </label>
              <input
                type="text"
                value={formData.icon}
                onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                placeholder="Nama icon lucide (contoh: Folder)"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <p className="text-xs text-gray-400">
                Masukkan nama icon dari lucide-react
              </p>
            </div>

            {/* Sort Order */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Urutan
              </label>
              <input
                type="number"
                value={formData.sortOrder}
                onChange={(e) => setFormData(prev => ({ ...prev, sortOrder: parseInt(e.target.value) || 0 }))}
                min="0"
                className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            {/* Active Toggle */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Status
              </label>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, isActive: !prev.isActive }))}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  formData.isActive ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    formData.isActive ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4">
              <Dialog.Close asChild>
                <button
                  type="button"
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  Batal
                </button>
              </Dialog.Close>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}
              </button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// Delete Confirmation Dialog
function DeleteConfirmDialog({
  open,
  onOpenChange,
  category,
  onConfirm,
  deleting
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  category: BlogCategory | null
  onConfirm: () => void
  deleting: boolean
}) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
        <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl z-50">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
              <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <AlertDialog.Title className="text-lg font-semibold text-gray-900 dark:text-white">
                Hapus Kategori
              </AlertDialog.Title>
              <AlertDialog.Description className="text-sm text-gray-500 dark:text-gray-400">
                Apakah Anda yakin ingin menghapus kategori ini?
              </AlertDialog.Description>
            </div>
          </div>
          
          {category && (
            <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg mb-6">
              <div className="flex items-center gap-3">
                <div 
                  className="w-3 h-8 rounded"
                  style={{ backgroundColor: category.color }}
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {category.name}
                  </p>
                  {category.postsCount > 0 && (
                    <p className="text-sm text-amber-600 dark:text-amber-400">
                      ⚠️ Kategori ini memiliki {category.postsCount} artikel
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {category && category.postsCount > 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Anda tidak dapat menghapus kategori yang masih memiliki artikel. 
              Silakan pindahkan atau hapus artikel terlebih dahulu.
            </p>
          ) : (
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Tindakan ini tidak dapat dibatalkan. Kategori akan dihapus secara permanen.
            </p>
          )}
          
          <div className="flex justify-end gap-3">
            <AlertDialog.Cancel asChild>
              <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                Batal
              </button>
            </AlertDialog.Cancel>
            <button
              onClick={onConfirm}
              disabled={deleting || (category && category.postsCount > 0)}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
              Hapus
            </button>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

// Main Component
export default function CategoryManagementPage() {
  // State
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  
  // Pagination state
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(12)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)

  // Sort state
  const [sortBy, setSortBy] = useState('sortOrder')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  // Bulk selection state
  const [selectedCategories, setSelectedCategories] = useState<number[]>([])
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [bulkDeleting, setBulkDeleting] = useState(false)
  
  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<BlogCategory | null>(null)
  const [saving, setSaving] = useState(false)
  
  // Delete dialog state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingCategory, setDeletingCategory] = useState<BlogCategory | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Fetch categories with pagination and sorting
  const fetchCategories = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', String(page))
      params.set('limit', String(limit))
      params.set('sortBy', sortBy)
      params.set('sortOrder', sortOrder)
      if (searchQuery) {
        params.set('search', searchQuery)
      }

      const res = await fetch(`/api/admin/blog/categories?${params.toString()}`)
      const data = await res.json()

      if (data.success) {
        setCategories(data.data || [])
        if (data.pagination) {
          setTotalPages(data.pagination.totalPages)
          setTotal(data.pagination.total)
        }
      } else {
        toast.error('Gagal memuat data kategori')
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
      toast.error('Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
    }
  }, [page, limit, sortBy, sortOrder, searchQuery])

  // Initial fetch
  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  // For server-side filtering, we use the categories directly from API
  const filteredCategories = categories

  // Handle search with debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1)
      fetchCategories()
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Handle sort change
  const handleSortChange = (newSortBy: string) => {
    if (newSortBy === sortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortBy(newSortBy)
      setSortOrder('asc')
    }
    setPage(1)
  }

  // Handle page change
  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  // Toggle category selection for bulk
  const toggleCategorySelection = (categoryId: number) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  // Select all categories
  const selectAllCategories = () => {
    if (selectedCategories.length === categories.length) {
      setSelectedCategories([])
    } else {
      setSelectedCategories(categories.map(cat => cat.id))
    }
  }

  // Bulk delete handler
  const handleBulkDelete = async () => {
    setBulkDeleting(true)
    try {
      const res = await fetch('/api/admin/blog/categories/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedCategories })
      })
      const data = await res.json()

      if (data.success) {
        toast.success(`${selectedCategories.length} kategori berhasil dihapus`)
        setSelectedCategories([])
        setBulkDeleteOpen(false)
        fetchCategories()
      } else {
        toast.error(data.error || 'Gagal menghapus kategori')
      }
    } catch (error) {
      console.error('Error bulk deleting categories:', error)
      toast.error('Terjadi kesalahan saat menghapus')
    } finally {
      setBulkDeleting(false)
    }
  }

  // Open add dialog
  const handleAddCategory = () => {
    setEditingCategory(null)
    setIsDialogOpen(true)
  }

  // Open edit dialog
  const handleEditCategory = (category: BlogCategory) => {
    setEditingCategory(category)
    setIsDialogOpen(true)
  }

  // Open delete dialog
  const handleDeleteCategory = (category: BlogCategory) => {
    setDeletingCategory(category)
    setDeleteDialogOpen(true)
  }

  // Save category (create or update)
  const handleSave = async (formData: CategoryFormData) => {
    setSaving(true)
    try {
      const url = editingCategory 
        ? `/api/admin/blog/categories/${editingCategory.id}`
        : '/api/admin/blog/categories'
      
      const method = editingCategory ? 'PUT' : 'POST'
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })
      
      const data = await res.json()

      if (data.success) {
        toast.success(editingCategory ? 'Kategori berhasil diperbarui' : 'Kategori berhasil ditambahkan')
        setIsDialogOpen(false)
        setEditingCategory(null)
        fetchCategories()
      } else {
        toast.error(data.error || 'Gagal menyimpan kategori')
      }
    } catch (error) {
      console.error('Error saving category:', error)
      toast.error('Terjadi kesalahan saat menyimpan')
    } finally {
      setSaving(false)
    }
  }

  // Confirm delete
  const confirmDelete = async () => {
    if (!deletingCategory) return
    
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/blog/categories/${deletingCategory.id}`, {
        method: 'DELETE'
      })
      const data = await res.json()

      if (data.success) {
        toast.success('Kategori berhasil dihapus')
        setDeleteDialogOpen(false)
        setDeletingCategory(null)
        fetchCategories()
      } else {
        toast.error(data.error || 'Gagal menghapus kategori')
      }
    } catch (error) {
      console.error('Error deleting category:', error)
      toast.error('Terjadi kesalahan saat menghapus')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{ duration: 4000 }}
      />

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
              Kelola Kategori
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-500 dark:text-gray-400">
              <NextLink href="/admin" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                Dashboard
              </NextLink>
              <ChevronRight className="w-4 h-4" />
              <NextLink href="/admin/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                Blog
              </NextLink>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900 dark:text-white">Kelola Kategori</span>
            </div>
          </div>
          <button
            onClick={handleAddCategory}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Tambah Kategori
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Kategori</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{total}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">Kategori Aktif</p>
            <p className="text-2xl font-bold text-green-600 dark:text-green-400">
              {categories.filter(c => c.isActive).length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Artikel</p>
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {categories.reduce((sum, c) => sum + c.postsCount, 0)}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">Halaman</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{page} / {totalPages}</p>
          </div>
        </div>

        {/* Search and Sort Bar */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari kategori..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* Sort Dropdown */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => handleSortChange(e.target.value)}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent cursor-pointer"
            >
              <option value="sortOrder">Urutkan: Urutan</option>
              <option value="name">Urutkan: Nama</option>
              <option value="postsCount">Urutkan: Jumlah Artikel</option>
              <option value="createdAt">Urutkan: Tanggal</option>
            </select>
            <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectedCategories.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                {selectedCategories.length} kategori dipilih
              </span>
              <button
                onClick={() => setSelectedCategories([])}
                className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Batalkan
              </button>
            </div>
            <button
              onClick={() => setBulkDeleteOpen(true)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg flex items-center gap-2 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Hapus Terpilih
            </button>
          </motion.div>
        )}

        {/* Category Grid */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {loading ? (
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-5 h-40" />
                  </div>
                ))}
              </div>
            </div>
          ) : categories.length === 0 ? (
            <EmptyState onAddCategory={handleAddCategory} />
          ) : (
            <div className="p-6">
              {/* Select All Checkbox */}
              {categories.length > 0 && (
                <div className="mb-4 flex items-center gap-2">
                  <button
                    onClick={selectAllCategories}
                    className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                      selectedCategories.length === categories.length && categories.length > 0
                        ? 'bg-indigo-600 border-indigo-600' 
                        : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400'
                    }`}
                  >
                    {selectedCategories.length === categories.length && categories.length > 0 && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Pilih semua
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map(category => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onEdit={handleEditCategory}
                    onDelete={handleDeleteCategory}
                    isSelected={selectedCategories.includes(category.id)}
                    onToggleSelect={toggleCategorySelection}
                  />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-between">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Menampilkan {((page - 1) * limit) + 1} - {Math.min(page * limit, total)} dari {total} kategori
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handlePageChange(1)}
                      disabled={page === 1}
                      className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronFirst className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handlePageChange(page - 1)}
                      disabled={page === 1}
                      className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-sm text-gray-600 dark:text-gray-400 px-2">
                      Halaman {page} dari {totalPages}
                    </span>
                    <button
                      onClick={() => handlePageChange(page + 1)}
                      disabled={page === totalPages}
                      className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handlePageChange(totalPages)}
                      disabled={page === totalPages}
                      className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLast className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      {/* Bulk Delete Confirmation Dialog */}
      <AlertDialog.Root open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialog.Portal>
          <AlertDialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <AlertDialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl z-50">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <AlertDialog.Title className="text-lg font-semibold text-gray-900 dark:text-white">
                  Hapus {selectedCategories.length} Kategori
                </AlertDialog.Title>
                <AlertDialog.Description className="text-sm text-gray-500 dark:text-gray-400">
                  Apakah Anda yakin ingin menghapus kategori yang dipilih?
                </AlertDialog.Description>
              </div>
            </div>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Tindakan ini tidak dapat dibatalkan. Semua kategori akan dihapus secara permanen.
            </p>
            
            <div className="flex justify-end gap-3">
              <AlertDialog.Cancel asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                  Batal
                </button>
              </AlertDialog.Cancel>
              <button
                onClick={handleBulkDelete}
                disabled={bulkDeleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {bulkDeleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Hapus
              </button>
            </div>
          </AlertDialog.Content>
        </AlertDialog.Portal>
      </AlertDialog.Root>

      {/* Add/Edit Form Dialog */}
      <CategoryFormDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editingCategory={editingCategory}
        onSave={handleSave}
        saving={saving}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        category={deletingCategory}
        onConfirm={confirmDelete}
        deleting={deleting}
      />
    </>
  )
}
