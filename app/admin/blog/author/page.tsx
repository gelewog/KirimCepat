'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import NextLink from 'next/link'
import { 
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  Loader2,
  FileText,
  User,
  Mail,
  Globe,
  Twitter,
  Linkedin,
  Github,
  AlertCircle,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Briefcase
} from 'lucide-react'
import { Toaster, toast } from 'react-hot-toast'
import * as Dialog from '@radix-ui/react-dialog'
import * as Switch from '@radix-ui/react-switch'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

// Types
interface BlogAuthor {
  id: number
  name: string
  role: string | null
  avatar: string | null
  bio: string | null
  email: string | null
  social: string | null
  expertise: string | null
  followers: number
  following: number
  postsCount: number
  joinedDate: string | null
  isActive: boolean
  createdAt: string
}

// Status Badge
function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
      isActive 
        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
    }`}>
      {isActive ? 'Aktif' : 'Nonaktif'}
    </span>
  )
}

// Empty State
function EmptyState({ onAddAuthor }: { onAddAuthor: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4">
      <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
        <User className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        Belum ada penulis
      </h3>
      <p className="text-gray-500 dark:text-gray-400 text-center max-w-md mb-6">
        Mulai dengan menambahkan penulis pertama Anda untuk mengelola artikel blog.
      </p>
      <button
        onClick={onAddAuthor}
        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
      >
        <Plus className="w-4 h-4" />
        Tambah Penulis
      </button>
    </div>
  )
}

// Loading Skeleton
function CardSkeleton() {
  return (
    <div className="animate-pulse bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-6">
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
        <div className="flex-1 space-y-3">
          <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4" />
          <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        </div>
      </div>
    </div>
  )
}

// Main Component
export default function AuthorManagementPage() {
  const router = useRouter()
  
  const [authors, setAuthors] = useState<BlogAuthor[]>([])
  const [loading, setLoading] = useState(true)
  const [searchInput, setSearchInput] = useState('')
  const [filteredAuthors, setFilteredAuthors] = useState<BlogAuthor[]>([])
  
  // Dialog states
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingAuthor, setEditingAuthor] = useState<BlogAuthor | null>(null)
  const [saving, setSaving] = useState(false)
  
  // Delete dialog
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingAuthor, setDeletingAuthor] = useState<BlogAuthor | null>(null)
  const [deleting, setDeleting] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    name: '',
    role: '',
    avatar: '',
    bio: '',
    email: '',
    twitter: '',
    linkedin: '',
    github: '',
    website: '',
    expertise: [] as string[],
    isActive: true
  })
  const [expertiseInput, setExpertiseInput] = useState('')

  // Fetch authors
  const fetchAuthors = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/blog/authors')
      const data = await res.json()

      if (data.success) {
        setAuthors(data.data || [])
      } else {
        toast.error('Gagal memuat data penulis')
      }
    } catch (error) {
      console.error('Error fetching authors:', error)
      toast.error('Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAuthors()
  }, [fetchAuthors])

  // Filter authors
  useEffect(() => {
    if (!searchInput.trim()) {
      setFilteredAuthors(authors)
    } else {
      const search = searchInput.toLowerCase()
      setFilteredAuthors(authors.filter(
        author => 
          author.name.toLowerCase().includes(search) ||
          author.role?.toLowerCase().includes(search) ||
          author.email?.toLowerCase().includes(search)
      ))
    }
  }, [searchInput, authors])

  // Open add dialog
  const handleAddAuthor = () => {
    setEditingAuthor(null)
    setFormData({
      name: '',
      role: '',
      avatar: '',
      bio: '',
      email: '',
      twitter: '',
      linkedin: '',
      github: '',
      website: '',
      expertise: [],
      isActive: true
    })
    setDialogOpen(true)
  }

  // Open edit dialog
  const handleEditAuthor = (author: BlogAuthor) => {
    setEditingAuthor(author)
    
    // Parse social and expertise
    let social = { twitter: '', linkedin: '', github: '', website: '' }
    let expertise: string[] = []
    
    try {
      if (author.social) {
        social = JSON.parse(author.social)
      }
      if (author.expertise) {
        expertise = JSON.parse(author.expertise)
      }
    } catch (e) {
      // Ignore parse errors
    }

    setFormData({
      name: author.name,
      role: author.role || '',
      avatar: author.avatar || '',
      bio: author.bio || '',
      email: author.email || '',
      twitter: social.twitter || '',
      linkedin: social.linkedin || '',
      github: social.github || '',
      website: social.website || '',
      expertise,
      isActive: author.isActive
    })
    setDialogOpen(true)
  }

  // Save author
  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast.error('Nama penulis wajib diisi')
      return
    }

    setSaving(true)
    try {
      const payload = {
        name: formData.name,
        role: formData.role || null,
        avatar: formData.avatar || null,
        bio: formData.bio || null,
        email: formData.email || null,
        social: {
          twitter: formData.twitter,
          linkedin: formData.linkedin,
          github: formData.github,
          website: formData.website
        },
        expertise: formData.expertise,
        isActive: formData.isActive
      }

      const url = editingAuthor 
        ? `/api/admin/blog/authors/${editingAuthor.id}`
        : '/api/admin/blog/authors'
      
      const method = editingAuthor ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      
      const data = await res.json()

      if (data.success) {
        toast.success(editingAuthor ? 'Penulis berhasil diperbarui' : 'Penulis berhasil ditambahkan')
        setDialogOpen(false)
        fetchAuthors()
      } else {
        toast.error(data.error || 'Gagal menyimpan penulis')
      }
    } catch (error) {
      console.error('Error saving author:', error)
      toast.error('Terjadi kesalahan saat menyimpan')
    } finally {
      setSaving(false)
    }
  }

  // Delete author
  const handleDeleteClick = (author: BlogAuthor) => {
    setDeletingAuthor(author)
    setDeleteDialogOpen(true)
  }

  const confirmDelete = async () => {
    if (!deletingAuthor) return
    
    setDeleting(true)
    try {
      const res = await fetch(`/api/admin/blog/authors/${deletingAuthor.id}`, {
        method: 'DELETE'
      })
      const data = await res.json()

      if (data.success) {
        toast.success('Penulis berhasil dihapus')
        fetchAuthors()
      } else {
        toast.error(data.error || 'Gagal menghapus penulis')
      }
    } catch (error) {
      console.error('Error deleting author:', error)
      toast.error('Terjadi kesalahan saat menghapus')
    } finally {
      setDeleting(false)
      setDeleteDialogOpen(false)
      setDeletingAuthor(null)
    }
  }

  // Add expertise
  const addExpertise = () => {
    if (expertiseInput.trim() && !formData.expertise.includes(expertiseInput.trim())) {
      setFormData(prev => ({
        ...prev,
        expertise: [...prev.expertise, expertiseInput.trim()]
      }))
      setExpertiseInput('')
    }
  }

  // Remove expertise
  const removeExpertise = (exp: string) => {
    setFormData(prev => ({
      ...prev,
      expertise: prev.expertise.filter(e => e !== exp)
    }))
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
              Kelola Penulis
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
              <span className="text-gray-900 dark:text-white">Penulis</span>
            </div>
          </div>
          <button
            onClick={handleAddAuthor}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Tambah Penulis
          </button>
        </div>

        {/* Search */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Cari penulis..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <User className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {authors.length}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Penulis</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                <Check className="w-6 h-6 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {authors.filter(a => a.isActive).length}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Penulis Aktif</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {authors.reduce((sum, a) => sum + a.postsCount, 0)}
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Total Artikel</p>
              </div>
            </div>
          </div>
        </div>

        {/* Authors Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map(i => <CardSkeleton key={i} />)}
          </div>
        ) : filteredAuthors.length === 0 ? (
          <EmptyState onAddAuthor={handleAddAuthor} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {filteredAuthors.map(author => (
                <motion.div
                  key={author.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow"
                >
                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex-shrink-0">
                        {author.avatar ? (
                          <img src={author.avatar} alt={author.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <User className="w-8 h-8 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white truncate">
                            {author.name}
                          </h3>
                          <StatusBadge isActive={author.isActive} />
                        </div>
                        {author.role && (
                          <p className="text-sm text-gray-500 dark:text-gray-400">{author.role}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                          <span className="flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            {author.postsCount} artikel
                          </span>
                          {author.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {author.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    {author.bio && (
                      <p className="mt-4 text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                        {author.bio}
                      </p>
                    )}

                    {/* Social Links */}
                    {author.social && (
                      <div className="flex items-center gap-2 mt-4">
                        {author.social.includes('twitter') && (
                          <span className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded">
                            <Twitter className="w-4 h-4 text-gray-500" />
                          </span>
                        )}
                        {author.social.includes('linkedin') && (
                          <span className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded">
                            <Linkedin className="w-4 h-4 text-gray-500" />
                          </span>
                        )}
                        {author.social.includes('github') && (
                          <span className="p-1.5 bg-gray-100 dark:bg-gray-700 rounded">
                            <Github className="w-4 h-4 text-gray-500" />
                          </span>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100 dark:border-gray-700">
                      <button
                        onClick={() => handleEditAuthor(author)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteClick(author)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                        Hapus
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </motion.div>

      {/* Add/Edit Dialog */}
      <Dialog.Root open={dialogOpen} onOpenChange={setDialogOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl z-50">
            <Dialog.Title className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              {editingAuthor ? 'Edit Penulis' : 'Tambah Penulis Baru'}
            </Dialog.Title>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nama *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Nama lengkap penulis"
                />
              </div>

              {/* Role */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Role / Jabatan
                </label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Contoh: Editor, Penulis, Kontributor"
                />
              </div>

              {/* Avatar URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  URL Avatar
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={formData.avatar}
                    onChange={(e) => setFormData(prev => ({ ...prev, avatar: e.target.value }))}
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="https://..."
                  />
                  {formData.avatar && (
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200">
                      <img src={formData.avatar} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="email@example.com"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Bio
                </label>
                <textarea
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Deskripsi singkat tentang penulis..."
                />
              </div>

              {/* Social Links */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Twitter
                  </label>
                  <div className="relative">
                    <Twitter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.twitter}
                      onChange={(e) => setFormData(prev => ({ ...prev, twitter: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="@username"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    LinkedIn
                  </label>
                  <div className="relative">
                    <Linkedin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.linkedin}
                      onChange={(e) => setFormData(prev => ({ ...prev, linkedin: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="username"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    GitHub
                  </label>
                  <div className="relative">
                    <Github className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      value={formData.github}
                      onChange={(e) => setFormData(prev => ({ ...prev, github: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="username"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Website
                  </label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
                      className="w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </div>

              {/* Expertise */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Keahlian
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={expertiseInput}
                    onChange={(e) => setExpertiseInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addExpertise())}
                    className="flex-1 px-3 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Tambah keahlian..."
                  />
                  <button
                    type="button"
                    onClick={addExpertise}
                    className="px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.expertise.map(exp => (
                    <span
                      key={exp}
                      className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-full text-sm"
                    >
                      {exp}
                      <button
                        type="button"
                        onClick={() => removeExpertise(exp)}
                        className="hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Active Switch */}
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Status Aktif
                </label>
                <Switch.Root
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isActive: checked }))}
                  className={`w-11 h-6 rounded-full transition-colors ${
                    formData.isActive ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <Switch.Thumb className={`block w-5 h-5 bg-white rounded-full transition-transform ${
                    formData.isActive ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </Switch.Root>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                  Batal
                </button>
              </Dialog.Close>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingAuthor ? 'Simpan Perubahan' : 'Tambah Penulis'}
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
                  Hapus Penulis
                </Dialog.Title>
                <Dialog.Description className="text-sm text-gray-500 dark:text-gray-400">
                  {deletingAuthor && deletingAuthor.postsCount > 0 
                    ? `Penulis ini memiliki ${deletingAuthor.postsCount} artikel.`
                    : 'Apakah Anda yakin ingin menghapus penulis ini?'}
                </Dialog.Description>
              </div>
            </div>
            
            {deletingAuthor && deletingAuthor.postsCount > 0 ? (
              <p className="text-sm text-red-600 dark:text-red-400 mb-4">
                Anda harus menghapus atau memindahkan artikel terlebih dahulu sebelum menghapus penulis.
              </p>
            ) : (
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                Tindakan ini tidak dapat dibatalkan. Semua data penulis akan dihapus secara permanen.
              </p>
            )}
            
            <div className="flex justify-end gap-3">
              <Dialog.Close asChild>
                <button className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">
                  {deletingAuthor && deletingAuthor.postsCount > 0 ? 'Tutup' : 'Batal'}
                </button>
              </Dialog.Close>
              {!(deletingAuthor && deletingAuthor.postsCount > 0) && (
                <button
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Hapus
                </button>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
