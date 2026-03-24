'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import NextLink from 'next/link'
import { 
  Search,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  FileText,
  MessageCircle,
  CheckCircle,
  AlertCircle,
  Filter,
  Eye,
  Pin,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Reply,
  ExternalLink
} from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import * as Dialog from '@radix-ui/react-dialog'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

// Types
interface BlogComment {
  id: number
  postId: number
  parentId: number | null
  authorName: string
  authorEmail: string | null
  authorAvatar: string | null
  authorRole: string | null
  content: string
  isVerified: boolean
  isPinned: boolean
  isEdited: boolean
  isDeleted: boolean
  likesCount: number
  dislikesCount: number
  repliesCount: number
  createdAt: string
  post?: {
    id: number
    title: string
    slug: string
  }
  parent?: {
    id: number
    authorName: string
  }
}

interface BlogPost {
  id: number
  title: string
  slug: string
}

// Status Badge
function StatusBadge({ isVerified }: { isVerified: boolean }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
      isVerified 
        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
        : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
    }`}>
      {isVerified ? (
        <>
          <CheckCircle className="w-3 h-3 mr-1" />
          Terverifikasi
        </>
      ) : (
        <>
          <AlertCircle className="w-3 h-3 mr-1" />
          Menunggu
        </>
      )}
    </span>
  )
}

// Empty State
function EmptyState({ onClearFilters }: { onClearFilters: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <MessageCircle className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        Tidak ada komentar ditemukan
      </h3>
      <p className="text-gray-500 dark:text-gray-400 text-center max-w-md mb-6">
        {onClearFilters ? 'Tidak ada komentar yang sesuai dengan filter yang Anda terapkan.' : 'Belum ada komentar di artikel manapun.'}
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

// Loading Skeleton
function CommentSkeleton() {
  return (
    <div className="animate-pulse bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        </div>
      </div>
    </div>
  )
}

// Main Component
export default function CommentsManagementPage() {
  const router = useRouter()
  
  const [comments, setComments] = useState<BlogComment[]>([])
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [filters, setFilters] = useState({
    search: '',
    postId: '',
    isVerified: ''
  })
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const [pageSize] = useState(10)
  
  // Stats
  const [stats, setStats] = useState({
    total: 0,
    verified: 0,
    pending: 0
  })
  
  // Delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingComment, setDeletingComment] = useState<BlogComment | null>(null)
  const [deleting, setDeleting] = useState(false)
  
  // Edit dialog
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [editingComment, setEditingComment] = useState<BlogComment | null>(null)
  const [editContent, setEditContent] = useState('')
  const [saving, setSaving] = useState(false)

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: searchInput }))
    }, 500)
    return () => clearTimeout(timer)
  }, [searchInput])

  // Fetch comments
  const fetchComments = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.append('page', currentPage.toString())
      params.append('limit', pageSize.toString())
      
      if (filters.search) params.append('search', filters.search)
      if (filters.postId) params.append('postId', filters.postId)
      if (filters.isVerified !== '') params.append('isVerified', filters.isVerified)
      
      const res = await fetch(`/api/admin/blog/comments?${params.toString()}`)
      const data = await res.json()

      if (data.success) {
        setComments(data.data || [])
        setPosts(data.posts || [])
        setStats(data.stats || { total: 0, verified: 0, pending: 0 })
        setTotalItems(data.pagination?.total || 0)
        setTotalPages(data.pagination?.totalPages || 1)
      } else {
        toast.error('Gagal memuat data komentar')
      }
    } catch (error) {
      console.error('Error fetching comments:', error)
      toast.error('Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, filters])

  useEffect(() => {
    fetchComments()
  }, [fetchComments])

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filters.search, filters.postId, filters.isVerified])

  // Clear filters
  const clearFilters = () => {
    setFilters({
      search: '',
      postId: '',
      isVerified: ''
    })
    setSearchInput('')
  }

  // Handle verify toggle
  const handleVerifyToggle = async (comment: BlogComment) => {
    try {
      const res = await fetch(`/api/admin/blog/comments/${comment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isVerified: !comment.isVerified })
      })
      const data = await res.json()

      if (data.success) {
        toast.success(comment.isVerified ? 'Komentar dibatalkan verifikasinya' : 'Komentar diverifikasi')
        fetchComments()
      } else {
        toast.error(data.error || 'Gagal memperbarui komentar')
      }
    } catch (error) {
      console.error('Error verifying comment:', error)
      toast.error('Terjadi kesalahan saat memperbarui')
    }
  }

  // Handle pin toggle
  const handlePinToggle = async (comment: BlogComment) => {
    try {
      const res = await fetch(`/api/admin/blog/comments/${comment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPinned: !comment.isPinned })
      })
      const data = await res.json()

      if (data.success) {
        toast.success(comment.isPinned ? 'Komentar diunpin' : 'Komentar dipin')
        fetchComments()
      } else {
        toast.error(data.error || 'Gagal memperbarui komentar')
      }
    } catch (error) {
      console.error('Error pinning comment:', error)
      toast.error('Terjadi kesalahan saat memperbarui')
    }
  }

  // Open edit dialog
  const handleEditClick = (comment: BlogComment) => {
    setEditingComment(comment)
    setEditContent(comment.content)
    setEditDialogOpen(true)
  }

  // Save edit
  const handleSaveEdit = async () => {
    if (!editingComment || !editContent.trim()) {
      toast.error('Konten komentar tidak boleh kosong')
      return
    }

    setSaving(true)
    try {
      const res = await fetch(`/api/admin/blog/comments/${editingComment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: editContent })
      })
      const data = await res.json()

      if (data.success) {
        toast.success('Komentar berhasil diperbarui')
        setEditDialogOpen(false)
        fetchComments()
      } else {
        toast.error(data.error || 'Gagal memperbarui komentar')
      }
    } catch (error) {
      console.error('Error updating comment:', error)
      toast.error('Terjadi kesalahan saat memperbarui')
    } finally {
      setSaving(false)
    }
  }

  // Delete comment
  const handleDeleteClick = (comment: BlogComment) => {
    setDeletingComment(comment)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!deletingComment) return
    
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/blog/comments/${deletingComment.id}`, {
        method: 'DELETE'
      })
      const data = await res.json()

      if (data.success) {
        toast.success('Komentar berhasil dihapus')
        fetchComments()
      } else {
        toast.error(data.error || 'Gagal menghapus komentar')
      }
    } catch (error) {
      console.error('Error deleting comment:', error)
      toast.error('Terjadi kesalahan saat menghapus')
    } finally {
      setDeleting(false)
      setDeleteDialogOpen(false)
      setDeletingComment(null)
    }
  }

  const startItem = (currentPage - 1) * pageSize + 1
  const endItem = Math.min(currentPage * pageSize, totalItems)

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
              Kelola Komentar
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
              <span className="text-gray-900 dark:text-white">Komentar</span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <MessageCircle className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.total}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Komentar</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.verified}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Terverifikasi</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                <AlertCircle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.pending}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Menunggu Verifikasi</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari komentar..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Post Filter */}
            <select
              value={filters.postId}
              onChange={(e) => setFilters(prev => ({ ...prev, postId: e.target.value }))}
              className="px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Semua Artikel</option>
              {posts.map(post => (
                <option key={post.id} value={post.id}>{post.title}</option>
              ))}
            </select>

            {/* Verified Filter */}
            <select
              value={filters.isVerified}
              onChange={(e) => setFilters(prev => ({ ...prev, isVerified: e.target.value }))}
              className="px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">Semua Status</option>
              <option value="true">Terverifikasi</option>
              <option value="false">Menunggu</option>
            </select>

            {/* Clear Filters */}
            {(filters.search || filters.postId || filters.isVerified) && (
              <button
                onClick={clearFilters}
                className="px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:underline"
              >
                Hapus Filter
              </button>
            )}
          </div>
        </div>

        {/* Comments List */}
        <div className="space-y-4">
          {loading ? (
            [1, 2, 3].map(i => <CommentSkeleton key={i} />)
          ) : comments.length === 0 ? (
            <EmptyState onClearFilters={(filters.search || filters.postId || filters.isVerified) ? clearFilters : undefined} />
          ) : (
            <AnimatePresence>
              {comments.map(comment => (
                <motion.div
                  key={comment.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 ${comment.isPinned ? 'ring-2 ring-indigo-500' : ''}`}
                >
                  <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
                      {comment.authorAvatar ? (
                        <img src={comment.authorAvatar} alt={comment.authorName} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-lg font-medium text-gray-500">
                            {comment.authorName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {comment.authorName}
                        </span>
                        {comment.isPinned && (
                          <span className="inline-flex items-center px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-xs rounded-full">
                            <Pin className="w-3 h-3 mr-1" />
                            Dipin
                          </span>
                        )}
                        <StatusBadge isVerified={comment.isVerified} />
                        {comment.isEdited && (
                          <span className="text-xs text-gray-400">(diedit)</span>
                        )}
                      </div>

                      {comment.post && (
                        <NextLink 
                          href={`/blog/${comment.post.slug}`}
                          target="_blank"
                          className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 mt-1"
                        >
                          <FileText className="w-3 h-3" />
                          {comment.post.title}
                          <ExternalLink className="w-3 h-3" />
                        </NextLink>
                      )}

                      {comment.parent && (
                        <p className="text-xs text-gray-500 mt-1">
                          Membalas komentar dari <span className="font-medium">{comment.parent.authorName}</span>
                        </p>
                      )}

                      <p className="mt-2 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                        {comment.content}
                      </p>

                      <div className="flex items-center gap-4 mt-3 text-xs text-gray-400">
                        <span>
                          {format(new Date(comment.createdAt), 'dd MMM yyyy HH:mm', { locale: id })}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="w-3 h-3" />
                          {comment.repliesCount} balasan
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleVerifyToggle(comment)}
                        className={`p-2 rounded-lg transition-colors ${
                          comment.isVerified 
                            ? 'text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20' 
                            : 'text-gray-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20'
                        }`}
                        title={comment.isVerified ? 'Batalkan verifikasi' : 'Verifikasi'}
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handlePinToggle(comment)}
                        className={`p-2 rounded-lg transition-colors ${
                          comment.isPinned 
                            ? 'text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20' 
                            : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20'
                        }`}
                        title={comment.isPinned ? 'Unpin' : 'Pin'}
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleEditClick(comment)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(comment)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Pagination */}
        {totalItems > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-gray-500 dark:text-gray-400">
              Menampilkan {startItem}-{endItem} dari {totalItems}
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
              
              <span className="px-3 text-sm text-gray-600 dark:text-gray-400">
                Halaman {currentPage} dari {totalPages}
              </span>
              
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
      </motion.div>

      {/* Edit Dialog */}
      <Dialog.Root open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-lg shadow-xl z-50">
            <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Edit Komentar
            </Dialog.Title>
            
            <textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              rows={5}
              className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Isi komentar..."
            />
            
            <div className="flex justify-end gap-3 mt-4">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                  Batal
                </button>
              </Dialog.Close>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Simpan
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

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
                  Hapus Komentar
                </Dialog.Title>
                <Dialog.Description className="text-sm text-gray-500 dark:text-gray-400">
                  Apakah Anda yakin ingin menghapus komentar ini?
                </Dialog.Description>
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
              Tindakan ini tidak dapat dibatalkan. Komentar akan dihapus secara permanen.
            </p>
            <div className="flex justify-end gap-3">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
 </button>
                               Batal
                </Dialog.Close>
              <button
                onClick={confirmDelete}
                disabled={deleting}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Hapus
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
