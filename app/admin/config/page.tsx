'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Settings, 
  Search, 
  Plus, 
  Pencil, 
  Trash2, 
  Save, 
  X,
  RefreshCw,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Database,
  DollarSign,
  Truck,
  Users,
  Bell,
  Globe,
  Shield
} from 'lucide-react'

interface SystemConfig {
  id: number
  key: string
  value: string
  category: string
  isPublic: boolean
  createdAt: string
  updatedAt: string
}

interface FormData {
  key: string
  value: string
  category: string
  isPublic: boolean
}

const CATEGORIES = [
  { id: 'all', label: 'Semua', icon: Settings },
  { id: 'general', label: 'Umum', icon: Globe },
  { id: 'pricing', label: 'Harga', icon: DollarSign },
  { id: 'delivery', label: 'Pengiriman', icon: Truck },
  { id: 'courier', label: 'Kurir', icon: Truck },
  { id: 'customer', label: 'Pelanggan', icon: Users },
  { id: 'notification', label: 'Notifikasi', icon: Bell },
  { id: 'security', label: 'Keamanan', icon: Shield },
  { id: 'system', label: 'Sistem', icon: Database },
]

export default function ConfigPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  const [configs, setConfigs] = useState<SystemConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingConfig, setEditingConfig] = useState<SystemConfig | null>(null)
  const [formData, setFormData] = useState<FormData>({
    key: '',
    value: '',
    category: 'general',
    isPublic: false
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchConfigs()
    }
  }, [session])

  const fetchConfigs = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/config')
      const data = await response.json()
      
      if (response.ok && data.configs) {
        setConfigs(data.configs)
      }
    } catch (error) {
      console.error('Error fetching configs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    const newErrors: Record<string, string> = {}
    if (!formData.key.trim()) {
      newErrors.key = 'Key wajib diisi'
    }
    if (!formData.value.trim()) {
      newErrors.value = 'Value wajib diisi'
    }
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }
    
    setSaving(true)
    setErrors({})
    
    try {
      let response
      if (editingConfig) {
        // Update existing config
        response = await fetch(`/api/config/${formData.key}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            value: formData.value,
            category: formData.category,
            isPublic: formData.isPublic
          })
        })
      } else {
        // Create new config
        response = await fetch('/api/config', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
      }
      
      if (response.ok) {
        setSuccessMessage(editingConfig ? 'Konfigurasi berhasil diperbarui!' : 'Konfigurasi berhasil dibuat!')
        setTimeout(() => setSuccessMessage(''), 3000)
        setShowModal(false)
        setEditingConfig(null)
        setFormData({ key: '', value: '', category: 'general', isPublic: false })
        fetchConfigs()
      } else {
        const data = await response.json()
        setErrors({ submit: data.error || 'Terjadi kesalahan' })
      }
    } catch (error) {
      console.error('Error saving config:', error)
      setErrors({ submit: 'Terjadi kesalahan saat menyimpan' })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (key: string) => {
    if (!confirm(`Yakin hapus konfigurasi "${key}"?`)) return
    
    try {
      const response = await fetch(`/api/config/${key}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        setSuccessMessage('Konfigurasi berhasil dihapus!')
        setTimeout(() => setSuccessMessage(''), 3000)
        fetchConfigs()
      } else {
        alert('Gagal menghapus konfigurasi')
      }
    } catch (error) {
      console.error('Error deleting config:', error)
      alert('Terjadi kesalahan saat menghapus')
    }
  }

  const openEditModal = (config: SystemConfig) => {
    setEditingConfig(config)
    setFormData({
      key: config.key,
      value: config.value,
      category: config.category,
      isPublic: config.isPublic
    })
    setShowModal(true)
  }

  const openCreateModal = () => {
    setEditingConfig(null)
    setFormData({ key: '', value: '', category: 'general', isPublic: false })
    setErrors({})
    setShowModal(true)
  }

  const filteredConfigs = configs.filter(config => {
    const matchesSearch = searchQuery === '' ||
      config.key.toLowerCase().includes(searchQuery.toLowerCase()) ||
      config.value.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = activeCategory === 'all' || config.category === activeCategory
    return matchesSearch && matchesCategory
  })

  const getCategoryStats = (categoryId: string) => {
    if (categoryId === 'all') return configs.length
    return configs.filter(c => c.category === categoryId).length
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 
            border-indigo-200 border-t-indigo-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 bg-indigo-600 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  // Check if user is SUPER_ADMIN
  if (session?.user?.role !== 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Akses Ditolak
          </h2>
          <p className="text-gray-500">
            Halaman konfigurasi sistem hanya dapat diakses oleh Super Admin.
          </p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 p-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <motion.h1 
            initial={{ x: -20 }}
            animate={{ x: 0 }}
            className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
                to-purple-600 bg-clip-text text-transparent flex items-center gap-3"
          >
            <Settings className="w-8 h-8 text-indigo-600" />
            Konfigurasi Sistem
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Kelola konfigurasi dan pengaturan sistem
          </p>
        </div>
        
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={fetchConfigs}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 
              dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 
              hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={openCreateModal}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r 
              from-indigo-600 to-purple-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Config</span>
          </button>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 dark:bg-green-900/20 border border-green-200 
            dark:border-green-800 rounded-xl p-4 flex items-center gap-3"
        >
          <Check className="w-5 h-5 text-green-600" />
          <p className="text-green-800 dark:text-green-200">{successMessage}</p>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {CATEGORIES.map(category => {
          const Icon = category.icon
          return (
            <button
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              className={`bg-white dark:bg-gray-800 rounded-2xl border p-4 flex items-center gap-3 transition-all ${
                activeCategory === category.id
                  ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700'
              }`}
            >
              <Icon className={`w-5 h-5 ${
                activeCategory === category.id ? 'text-indigo-600' : 'text-gray-500'
              }`} />
              <div className="text-left">
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  {getCategoryStats(category.id)}
                </p>
                <p className="text-xs text-gray-500">{category.label}</p>
              </div>
            </button>
          )
        })}
      </div>

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
        dark:border-gray-700 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari konfigurasi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 
              rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
              focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Configs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredConfigs.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <Settings className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">Tidak ada konfigurasi</p>
          </div>
        ) : (
          filteredConfigs.map((config, index) => (
            <motion.div
              key={config.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
                dark:border-gray-700 p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white font-mono text-sm">
                    {config.key}
                  </h3>
                  <span className="text-xs text-gray-500 capitalize">{config.category}</span>
                </div>
                <div className="flex items-center gap-1">
                  {config.isPublic ? (
                    <Eye className="w-4 h-4 text-green-500" title="Public" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" title="Private" />
                  )}
                </div>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-3">
                <p className="text-sm text-gray-700 dark:text-gray-300 font-mono break-all line-clamp-3">
                  {config.value}
                </p>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-400">
                  Updated: {new Date(config.updatedAt).toLocaleDateString('id-ID')}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => openEditModal(config)}
                    className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 
                      dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(config.key)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 
                      dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full"
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {editingConfig ? 'Edit Konfigurasi' : 'Tambah Konfigurasi'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 
                  dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Key
                </label>
                <input
                  type="text"
                  value={formData.key}
                  onChange={(e) => setFormData(prev => ({ ...prev, key: e.target.value }))}
                  disabled={!!editingConfig}
                  placeholder="config_key_name"
                  className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-700 
                    text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 
                    focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed ${
                      errors.key ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                />
                {errors.key && (
                  <p className="text-sm text-red-500 mt-1">{errors.key}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Value
                </label>
                <textarea
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: e.target.value }))}
                  rows={4}
                  placeholder="Nilai konfigurasi"
                  className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-700 
                    text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 
                    focus:border-transparent ${
                      errors.value ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                    }`}
                />
                {errors.value && (
                  <p className="text-sm text-red-500 mt-1">{errors.value}</p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Kategori
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 
                    rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                    focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                >
                  {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, isPublic: !prev.isPublic }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    formData.isPublic ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                >
                  <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    formData.isPublic ? 'translate-x-6' : 'translate-x-1'
                  }`} />
                </button>
                <span className="text-sm text-gray-700 dark:text-gray-300">
                  Konfigurasi publik (bisa diakses user biasa)
                </span>
              </div>
              
              {errors.submit && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 
                  dark:border-red-800 rounded-lg p-3 flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <p className="text-sm text-red-700 dark:text-red-300">{errors.submit}</p>
                </div>
              )}
              
              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 
                    text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 
                    dark:hover:bg-gray-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r 
                    from-indigo-600 to-purple-600 text-white rounded-xl 
                    transition-all shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50"
                >
                  {saving ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>Simpan</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
