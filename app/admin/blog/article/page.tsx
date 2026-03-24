'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import NextLink from 'next/link'
import { 
  Plus,
  Search,
  Filter,
  Grid3X3,
  List,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Pencil,
  Trash2,
  MoreHorizontal,
  Check,
  X,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  LayoutGrid,
  Table as TableIcon,
  Loader2,
  FileText,
  MessageCircle,
  Heart,
  User,
  Tags,
  Folder,
  AlertCircle,
  Download,
  Copy
} from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import * as Dialog from '@radix-ui/react-dialog'
import * as Select from '@radix-ui/react-select'
import * as Checkbox from '@radix-ui/react-checkbox'
import { format, parseISO, isValid } from 'date-fns'
import { id } from 'date-fns/locale'

// Types
interface BlogPost {
  id: number
  title: string
  slug: string
  excerpt: string | null
  content: string
  coverImage: string | null
  coverImageAlt: string | null
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  isFeatured: boolean
  isTrending: boolean
  isPopular: boolean
  isSponsored: boolean
  views: number
  likes: number
  commentsCount: number
  shares: number
  readTime: number
  wordCount: number
  language: string
  difficulty: string | null
  estimatedValue: string | null
  license: string | null
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  seoTitle: string | null
  seoDescription: string | null
  seoKeywords: string | null
  author: {
    id: number
    name: string
    avatar: string | null
  }
  category: {
    id: number
    name: string
    slug: string
    color: string
  } | null
  tags: Array<{
    id: number
    tag: {
      id: number
      name: string
      slug: string
      color: string
    }
  }>
}

interface BlogCategory {
  id: number
  name: string
  slug: string
  color: string
  postsCount: number
}

interface BlogTag {
  id: number
  name: string
  slug: string
  color: string
  postsCount: number
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface Filters {
  search: string
  status: string[]
  category: string[]
  tag: string[]
  dateRange: {
    start: string | null
    end: string | null
  }
  sortBy: string
  sortOrder: 'asc' | 'desc'
  isFeatured: boolean | null
  isTrending: boolean | null
}

interface Column {
  key: string
  label: string
  visible: boolean
}

// Status Badge Component
function StatusBadge({ status }: { status: string }) {
  const statusConfig = {
    DRAFT: { bg: 'bg-yellow-100 dark:bg-yellow-900/30', text: 'text-yellow-700 dark:text-yellow-400', label: 'Draf' },
    PUBLISHED: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', label: 'Dipublikasikan' },
    ARCHIVED: { bg: 'bg-gray-100 dark:bg-gray-700/30', text: 'text-gray-700 dark:text-gray-400', label: 'Diarsipkan' }
  }
  
  const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.DRAFT
  
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  )
}

// Loading Skeleton
function TableSkeleton() {
  return (
    <div className="animate-pulse">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 border-b border-gray-100 dark:border-gray-800">
          <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="w-20 h-12 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
            <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
          </div>
          <div className="w-20 h-6 bg-gray-200 dark:bg-gray-700 rounded-full" />
          <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      ))}
    </div>
  )
}

// Empty State
function EmptyState({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <FileText className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        Tidak ada artikel ditemukan
      </h3>
      <p className="text-gray-500 dark:text-gray-400 text-center max-w-md mb-6">
        {onClearFilters ? 'Tidak ada artikel yang sesuai dengan filter yang Anda terapkan.' : 'Belum ada artikel. Mulai dengan membuat artikel pertama Anda.'}
      </p>
      {onClearFilters && (
        <button
          onClick={onClearFilters}
          className="px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
        >
          Hapus Filter
        </button>
      )}
    </div>
  )
}

// Main Component
export default function ArticleManagementPage() {
  const router = useRouter()
  
  // State
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [tags, setTags] = useState<BlogTag[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState<Filters>({
    search: '',
    status: [],
    category: [],
    tag: [],
    dateRange: { start: null, end: null },
    sortBy: 'date',
    sortOrder: 'desc',
    isFeatured: null,
    isTrending: null
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [selectedRows, setSelectedRows] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })
  const [showFilters, setShowFilters] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  
  // Column visibility
  const [columns, setColumns] = useState<Column[]>([
    { key: 'checkbox', label: '', visible: true },
    { key: 'title', label: 'Judul', visible: true },
    { key: 'category', label: 'Kategori', visible: true },
    { key: 'status', label: 'Status', visible: true },
    { key: 'views', label: 'Dilihat', visible: true },
    { key: 'likes', label: 'Suka', visible: true },
    { key: 'comments', label: 'Komentar', visible: true },
    { key: 'date', label: 'Tanggal', visible: true },
    { key: 'author', label: 'Penulis', visible: true },
    { key: 'actions', label: 'Aksi', visible: true },
  ])

  // Delete confirmation dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  // Bulk status dialog
  const [bulkStatusDialogOpen, setBulkStatusDialogOpen] = useState(false)
  const [bulkStatus, setBulkStatus] = useState<string>('')

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchInput }))
    }, 500)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Fetch posts
  const fetchPosts = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('page', currentPage.toString())
      params.append('limit', pageSize.toString())
      params.append('sortBy', filters.sortBy)
      params.append('sortOrder', filters.sortOrder)
      
      if (filters.search) params.append('search', filters.search)
      if (filters.status.length > 0) params.append('status', filters.status.join(','))
      if (filters.category.length > 0) params.append('categoryId', filters.category.join(','))
      if (filters.tag.length > 0) params.append('tagId', filters.tag.join(','))
      if (filters.dateRange.start) params.append('startDate', filters.dateRange.start)
      if (filters.dateRange.end) params.append('endDate', filters.dateRange.end)
      if (filters.isFeatured !== null) params.append('featured', filters.isFeatured.toString())
      if (filters.isTrending !== null) params.append('trending', filters.isTrending.toString())

      const res = await fetch(`/api/admin/blog?${params.toString()}`)
      const data = await res.json()

      if (data.success) {
        setPosts(data.data || [])
        setPagination(data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 })
        setTotalItems(data.pagination?.total || 0)
        setTotalPages(data.pagination?.totalPages || 1)
      } else {
        toast.error('Gagal memuat data artikel')
      }
    } catch (error) {
      console.error('Error fetching posts:', error)
      toast.error('Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, filters])

  // Fetch categories and tags
  const fetchCategoriesAndTags = useCallback(async () => {
    try {
      const [catRes, tagRes] = await Promise.all([
        fetch('/api/admin/blog/categories'),
        fetch('/api/admin/blog/tags')
      ])
      const catData = await catRes.json()
      const tagData = await tagRes.json()

      if (catData.success) setCategories(catData.data || [])
      if (tagData.success) setTags(tagData.data || [])
    } catch (error) {
      console.error('Error fetching categories/tags:', error)
    }
  }, [])

  // Initial fetch
  useEffect(() => {
    fetchPosts()
    fetchCategoriesAndTags()
  }, [fetchPosts, fetchCategoriesAndTags])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters.search, filters.status, filters.category, filters.tag, filters.dateRange, filters.sortBy, filters.sortOrder, filters.isFeatured, filters.isTrending, pageSize])

  // Handle select all
  const handleSelectAll = () => {
    if (selectedRows.length === posts.length) {
      setSelectedRows([])
    } else {
      setSelectedRows(posts.map(p => p.id.toString()))
    }
  }

  // Handle row select
  const handleRowSelect = (id: string) => {
    setSelectedRows(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    )
  }

  // Handle single delete
  const handleDelete = async (id: number) => {
    setDeleteItemId(id)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!deleteItemId) return
    
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/blog/${deleteItemId}`, {
        method: 'DELETE'
      })
      const data = await res.json()

      if (data.success) {
        toast.success('Artikel berhasil dihapus')
        fetchPosts()
      } else {
        toast.error(data.error || 'Gagal menghapus artikel')
      }
    } catch (error) {
      console.error('Error deleting post:', error)
      toast.error('Terjadi kesalahan saat menghapus')
    } finally {
      setDeleting(false)
      setDeleteDialogOpen(false)
      setDeleteItemId(null)
    }
  }

  // Handle bulk delete
  const handleBulkDelete = async () => {
    if (selectedRows.length === 0) return

    setDeleting(true)
    try {
      const res = await fetch('/api/admin/blog/bulk-delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedRows })
      })
      const data = await res.json()

      if (data.success) {
        toast.success(`${selectedRows.length} artikel berhasil dihapus`)
        setSelectedRows([])
        fetchPosts()
      } else {
        toast.error(data.error || 'Gagal menghapus artikel')
      }
    } catch (error) {
      console.error('Error bulk deleting:', error)
      toast.error('Terjadi kesalahan saat menghapus')
    } finally {
      setDeleting(false)
    }
  }

  // Handle bulk status change
  const handleBulkStatusChange = async () => {
    if (selectedRows.length === 0 || !bulkStatus) return

    setDeleting(true)
    try {
      const res = await fetch('/api/admin/blog/bulk-status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedRows, status: bulkStatus })
      })
      const data = await res.json()

      if (data.success) {
        toast.success(`Status ${selectedRows.length} artikel berhasil diperbarui`)
        setSelectedRows([])
        setBulkStatusDialogOpen(false)
        setBulkStatus('')
        fetchPosts()
      } else {
        toast.error(data.error || 'Gagal memperbarui status')
      }
    } catch (error) {
      console.error('Error bulk status change:', error)
      toast.error('Terjadi kesalahan saat memperbarui status')
    } finally {
      setDeleting(false)
    }
  }

  // Handle duplicate article
  const handleDuplicate = async (post: BlogPost) => {
    try {
      // Get the tag IDs from the post
      const tagIds = post.tags.map(t => t.tag.id)

      const res = await fetch('/api/admin/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `${post.title} (Copy)`,
          slug: `${post.slug}-copy-${Date.now()}`,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage,
          coverImageAlt: post.coverImageAlt,
          categoryId: post.category?.id,
          authorId: post.author.id,
          status: 'DRAFT',
          isFeatured: false,
          isTrending: false,
          isPopular: post.isPopular,
          isSponsored: post.isSponsored,
          readTime: post.readTime,
          wordCount: post.wordCount,
          language: post.language,
          difficulty: post.difficulty,
          estimatedValue: post.estimatedValue,
          license: post.license,
          seoTitle: post.seoTitle,
          seoDescription: post.seoDescription,
          seoKeywords: post.seoKeywords,
          tags: tagIds
        })
      })
      const data = await res.json()

      if (data.success) {
        toast.success('Artikel berhasil diduplikasi')
        fetchPosts()
      } else {
        toast.error(data.error || 'Gagal menduplikasi artikel')
      }
    } catch (error) {
      console.error('Error duplicating post:', error)
      toast.error('Terjadi kesalahan saat menduplikasi')
    }
  }

  // Clear filters
  const clearFilters = () => {
    setFilters({
      search: '',
      status: [],
      category: [],
      tag: [],
      dateRange: { start: null, end: null },
      sortBy: 'date',
      sortOrder: 'desc',
      isFeatured: null,
      isTrending: null
    })
    setSearchInput('')
  }

  // Toggle column visibility
  const toggleColumn = (key: string) => {
    setColumns(prev => prev.map(col => 
      col.key === key ? { ...col, visible: !col.visible } : col
    ))
  }

  // Pagination helpers
  const startItem = (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)

  // Sort options
  const sortOptions = [
    { value: 'date', label: 'Tanggal' },
    { value: 'title', label: 'Judul' },
    { value: 'views', label: 'Dilihat' },
    { value: 'likes', label: 'Suka' },
  ]

  const statusOptions = [
    { value: 'DRAFT', label: 'Draf' },
    { value: 'PUBLISHED', label: 'Dipublikasikan' },
    { value: 'ARCHIVED', label: 'Diarsipkan' },
  ]

  // Filter active count
  const activeFilterCount = useMemo(() => {
    let count = 0
    if (filters.status.length > 0) count++
    if (filters.category.length > 0) count++
    if (filters.tag.length > 0) count++
    if (filters.dateRange.start || filters.dateRange.end) count++
    if (filters.isFeatured !== null) count++
    if (filters.isTrending !== null) count++
    return count
  }, [filters])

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
              Kelola Artikel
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
              <span className="text-gray-900 dark:text-white">Kelola Artikel</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'table' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
              >
                <TableIcon className={`w-4 h-4 ${viewMode === 'table' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm' : 'hover:bg-gray-200 dark:hover:bg-gray-700'}`}
              >
                <Grid3X3 className={`w-4 h-4 ${viewMode === 'grid' ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-500'}`} />
              </button>
            </div>
            <button
              onClick={() => {
                // Export to CSV
                const headers = ['ID', 'Judul', 'Slug', 'Status', 'Kategori', 'Penulis', 'Views', 'Likes', 'Tanggal']
                const rows = posts.map(p => [
                  p.id,
                  p.title,
                  p.slug,
                  p.status,
                  p.category?.name || '',
                  p.author.name,
                  p.views,
                  p.likes,
                  p.createdAt
                ])
                const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
                const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
                const url = URL.createObjectURL(blob)
                const link = document.createElement('a')
                link.href = url
                link.download = `artikel-${new Date().toISOString().split('T')[0]}.csv`
                link.click()
                URL.revokeObjectURL(url)
                toast.success('Data berhasil diekspor')
              }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              Ekspor
            </button>
            <NextLink
              href="/admin/blog/create"
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              Buat Artikel Baru
            </NextLink>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          <div 
            className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between cursor-pointer"
            onClick={() => setShowFilters(!showFilters)}
          >
            <div className="flex items-center gap-3">
              <Filter className="w-5 h-5 text-gray-500" />
              <span className="font-medium text-gray-900 dark:text-white">Filter & Pencarian</span>
              {activeFilterCount > 0 && (
                <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium rounded-full">
                  {activeFilterCount} aktif
                </span>
              )}
            </div>
            <ChevronLeft className={`w-5 h-5 text-gray-400 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
          </div>
          
          {showFilters && (
            <motion.div
              className="overflow-hidden"
            >
              <div className="p-4 space-y-4">
                  {/* Search */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Cari artikel..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    />
                  </div>

                  {/* Filters Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {/* Status Filter */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Status</label>
                      <div className="flex flex-wrap gap-2">
                        {statusOptions.map(option => (
                          <button
                            key={option.value}
                            onClick={() => {
                              setFilters(prev => ({
                                ...prev,
                                status: prev.status.includes(option.value)
                                  ? prev.status.filter(s => s !== option.value)
                                  : [...prev.status, option.value]
                              }))
                            }}
                            className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                              filters.status.includes(option.value)
                                ? 'bg-indigo-100 dark:bg-indigo-900/30 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-400'
                                : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                            }`}
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Category Filter */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Kategori</label>
                      <select
                        value={filters.category[0] || ''}
                        onChange={(e) => setFilters(prev => ({ ...prev, category: e.target.value ? [e.target.value] : [] }))}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Semua Kategori</option>
                        {categories.map(cat => (
                          <option key={cat.id} value={cat.id}>{cat.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Tag Filter */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tag</label>
                      <select
                        value={filters.tag[0] || ''}
                        onChange={(e) => setFilters(prev => ({ ...prev, tag: e.target.value ? [e.target.value] : [] }))}
                        className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="">Semua Tag</option>
                        {tags.map(tag => (
                          <option key={tag.id} value={tag.id}>{tag.name}</option>
                        ))}
                      </select>
                    </div>

                    {/* Date Range */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tanggal</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="date"
                          value={filters.dateRange.start || ''}
                          onChange={(e) => setFilters(prev => ({ 
                            ...prev, 
                            dateRange: { ...prev.dateRange, start: e.target.value || null } 
                          }))}
                          className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                        <span className="text-gray-400">-</span>
                        <input
                          type="date"
                          value={filters.dateRange.end || ''}
                          onChange={(e) => setFilters(prev => ({ 
                            ...prev, 
                            dateRange: { ...prev.dateRange, end: e.target.value || null } 
                          }))}
                          className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Featured/Trending Filter Row */}
                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured & Trending:</label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => setFilters(prev => ({ ...prev, isFeatured: prev.isFeatured === true ? null : true }))}
                          className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                            filters.isFeatured === true
                              ? 'bg-amber-100 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400'
                              : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            Featured
                          </span>
                        </button>
                        <button
                          onClick={() => setFilters(prev => ({ ...prev, isTrending: prev.isTrending === true ? null : true }))}
                          className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                            filters.isTrending === true
                              ? 'bg-rose-100 dark:bg-rose-900/30 border-rose-300 dark:border-rose-700 text-rose-700 dark:text-rose-400'
                              : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300 dark:hover:border-gray-600'
                          }`}
                        >
                          <span className="flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                            </svg>
                            Trending
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Sort Row */}
                  <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-2">
                      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Urutkan:</label>
                      <select
                        value={filters.sortBy}
                        onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                        className="px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {sortOptions.map(opt => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => setFilters(prev => ({ 
                          ...prev, 
                          sortOrder: prev.sortOrder === 'asc' ? 'desc' : 'asc' 
                        }))}
                        className="p-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                      >
                        {filters.sortOrder === 'asc' ? (
                          <ArrowUp className="w-4 h-4" />
                        ) : (
                          <ArrowDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    
                    {activeFilterCount > 0 && (
                      <button
                        onClick={clearFilters}
                        className="ml-auto text-sm text-red-600 dark:text-red-400 hover:underline"
                      >
                        Hapus semua filter
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
        </div>

        {/* Bulk Actions Bar */}
        {selectedRows.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                {selectedRows.length} item dipilih
              </span>
              <button
                onClick={() => setSelectedRows([])}
                className="text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                Batalkan
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setBulkStatusDialogOpen(true)}
                className="px-3 py-1.5 text-sm font-medium text-indigo-700 dark:text-indigo-300 bg-white dark:bg-gray-800 border border-indigo-300 dark:border-indigo-700 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/30"
              >
                Ubah Status
              </button>
              <button
                onClick={handleBulkDelete}
                disabled={deleting}
                className="px-3 py-1.5 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Hapus'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Data Table */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
          {/* Column Visibility Toggle */}
          <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {totalItems > 0 ? `Menampilkan ${startItem}-${endItem} dari ${totalItems}` : 'Tidak ada data'}
              </span>
            </div>
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="p-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                  <LayoutGrid className="w-4 h-4" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-2 min-w-[180px]" sideOffset={5}>
                  <DropdownMenu.Label className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1">
                    Tampilkan Kolom
                  </DropdownMenu.Label>
                  {columns.filter(c => c.key !== 'checkbox' && c.key !== 'actions').map(col => (
                    <DropdownMenu.CheckboxItem
                      key={col.key}
                      checked={col.visible}
                      onCheckedChange={() => toggleColumn(col.key)}
                      className="flex items-center gap-2 px-2 py-1.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer"
                    >
                      <Checkbox.Root
                        checked={col.visible}
                        className="w-4 h-4 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 flex items-center justify-center"
                      >
                        {col.visible && <Check className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />}
                      </Checkbox.Root>
                      {col.label}
                    </DropdownMenu.CheckboxItem>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </div>

          {loading ? (
            <TableSkeleton />
          ) : posts.length === 0 ? (
            <EmptyState onClearFilters={activeFilterCount > 0 ? clearFilters : undefined} />
          ) : viewMode === 'table' ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-100 dark:border-gray-700">
                  <tr>
                    {columns.find(c => c.key === 'checkbox')?.visible && (
                      <th className="px-4 py-3 w-10">
                        <Checkbox.Root
                          checked={selectedRows.length === posts.length && posts.length > 0}
                          onCheckedChange={handleSelectAll}
                          className="w-4 h-4 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 flex items-center justify-center"
                        >
                          {selectedRows.length === posts.length && posts.length > 0 && (
                            <Check className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                          )}
                        </Checkbox.Root>
                      </th>
                    )}
                    {columns.find(c => c.key === 'title')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Judul
                      </th>
                    )}
                    {columns.find(c => c.key === 'category')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Kategori
                      </th>
                    )}
                    {columns.find(c => c.key === 'status')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Status
                      </th>
                    )}
                    {columns.find(c => c.key === 'views')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Dilihat
                      </th>
                    )}
                    {columns.find(c => c.key === 'likes')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Suka
                      </th>
                    )}
                    {columns.find(c => c.key === 'comments')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Komentar
                      </th>
                    )}
                    {columns.find(c => c.key === 'date')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Tanggal
                      </th>
                    )}
                    {columns.find(c => c.key === 'author')?.visible && (
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Penulis
                      </th>
                    )}
                    {columns.find(c => c.key === 'actions')?.visible && (
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Aksi
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                      {columns.find(c => c.key === 'checkbox')?.visible && (
                        <td className="px-4 py-3">
                          <Checkbox.Root
                            checked={selectedRows.includes(post.id.toString())}
                            onCheckedChange={() => handleRowSelect(post.id.toString())}
                            className="w-4 h-4 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 flex items-center justify-center"
                          >
                            {selectedRows.includes(post.id.toString()) && (
                              <Check className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                            )}
                          </Checkbox.Root>
                        </td>
                      )}
                      {columns.find(c => c.key === 'title')?.visible && (
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            {post.coverImage && (
                              <div className="w-16 h-12 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                                <img 
                                  src={post.coverImage} 
                                  alt={post.coverImageAlt || post.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">
                                {post.title}
                              </p>
                              {post.excerpt && (
                                <p className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-xs">
                                  {post.excerpt}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                      )}
                      {columns.find(c => c.key === 'category')?.visible && (
                        <td className="px-4 py-3">
                          {post.category ? (
                            <span 
                              className="inline-flex items-center px-2 py-1 rounded text-xs font-medium"
                              style={{ 
                                backgroundColor: `${post.category.color}20`,
                                color: post.category.color 
                              }}
                            >
                              {post.category.name}
                            </span>
                          ) : (
                            <span className="text-gray-400 text-sm">-</span>
                          )}
                        </td>
                      )}
                      {columns.find(c => c.key === 'status')?.visible && (
                        <td className="px-4 py-3">
                          <StatusBadge status={post.status} />
                        </td>
                      )}
                      {columns.find(c => c.key === 'views')?.visible && (
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {post.views.toLocaleString()}
                        </td>
                      )}
                      {columns.find(c => c.key === 'likes')?.visible && (
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {post.likes.toLocaleString()}
                        </td>
                      )}
                      {columns.find(c => c.key === 'comments')?.visible && (
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {post.commentsCount.toLocaleString()}
                        </td>
                      )}
                      {columns.find(c => c.key === 'date')?.visible && (
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
                          {post.publishedAt 
                            ? format(new Date(post.publishedAt), 'dd MMM yyyy', { locale: id })
                            : format(new Date(post.createdAt), 'dd MMM yyyy', { locale: id })
                          }
                        </td>
                      )}
                      {columns.find(c => c.key === 'author')?.visible && (
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {post.author.avatar ? (
                              <img 
                                src={post.author.avatar} 
                                alt={post.author.name}
                                className="w-6 h-6 rounded-full object-cover"
                              />
                            ) : (
                              <div className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                                <User className="w-3 h-3 text-gray-400" />
                              </div>
                            )}
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {post.author.name}
                            </span>
                          </div>
                        </td>
                      )}
                      {columns.find(c => c.key === 'actions')?.visible && (
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                              className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded"
                              title="Lihat"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDuplicate(post)}
                              className="p-1.5 text-gray-400 hover:text-green-600 dark:hover:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 rounded"
                              title="Duplikasi"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => router.push(`/admin/blog/create?id=${post.id}`)}
                              className="p-1.5 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(post.id)}
                              className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            // Grid View
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {posts.map((post) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gray-50 dark:bg-gray-900 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 hover:shadow-lg transition-shadow"
                >
                  {post.coverImage && (
                    <div className="aspect-video bg-gray-200 dark:bg-gray-700">
                      <img 
                        src={post.coverImage} 
                        alt={post.coverImageAlt || post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-medium text-gray-900 dark:text-white line-clamp-2">
                        {post.title}
                      </h3>
                      <StatusBadge status={post.status} />
                    </div>
                    {post.excerpt && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">
                        {post.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-xs text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        {post.views.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {post.likes.toLocaleString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3 h-3" />
                        {post.commentsCount.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-2">
                        {post.author.avatar ? (
                          <img 
                            src={post.author.avatar} 
                            alt={post.author.name}
                            className="w-6 h-6 rounded-full"
                          />
                        ) : (
                          <div className="w-6 h-6 rounded-full bg-gray-300 dark:bg-gray-600" />
                        )}
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {post.author.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                          className="p-1.5 text-gray-400 hover:text-blue-600 rounded"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDuplicate(post)}
                          className="p-1.5 text-gray-400 hover:text-green-600 rounded"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => router.push(`/admin/blog/create?id=${post.id}`)}
                          className="p-1.5 text-gray-400 hover:text-indigo-600 rounded"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 rounded"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalItems > 0 && (
            <div className="p-4 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Tampilkan</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="px-2 py-1 border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {[10, 25, 50, 100].map(size => (
                    <option key={size} value={size}>{size}</option>
                  ))}
                </select>
                <span className="text-sm text-gray-500 dark:text-gray-400">data per halaman</span>
              </div>
              
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(1)}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                
                <div className="flex items-center gap-1 px-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum: number
                    if (totalPages <= 5) {
                      pageNum = i + 1
                    } else if (currentPage <= 3) {
                      pageNum = i + 1
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i
                    } else {
                      pageNum = currentPage - 2 + i
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`w-8 h-8 text-sm rounded-lg ${
                          currentPage === pageNum
                            ? 'bg-indigo-600 text-white'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage(totalPages)}
                  disabled={currentPage === totalPages}
                  className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <Dialog.Root open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl z-50">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-white">
                  Hapus Artikel
                </Dialog.Title>
                <Dialog.Description className="text-sm text-gray-500 dark:text-gray-400">
                  Apakah Anda yakin ingin menghapus artikel ini?
                </Dialog.Description>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Tindakan ini tidak dapat dibatalkan. Semua data terkait artikel akan dihapus secara permanen.
            </p>
            <div className="flex justify-end gap-3">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                  Batal
                </button>
              </Dialog.Close>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Hapus'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Bulk Status Change Dialog */}
      <Dialog.Root open={bulkStatusDialogOpen} onOpenChange={setBulkStatusDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md shadow-xl z-50">
            <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Ubah Status Artikel
            </Dialog.Title>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Pilih status baru untuk {selectedRows.length} artikel yang dipilih.
            </p>
            <div className="space-y-2 mb-6">
              {statusOptions.map(option => (
                <button
                  key={option.value}
                  onClick={() => setBulkStatus(option.value)}
                  className={`w-full px-4 py-3 text-left rounded-lg border transition-colors ${
                    bulkStatus === option.value
                      ? 'border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
                      : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <div className="flex justify-end gap-3">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                  Batal
                </button>
              </Dialog.Close>
              <button
                onClick={handleBulkStatusChange}
                disabled={!bulkStatus || deleting}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan'}
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
