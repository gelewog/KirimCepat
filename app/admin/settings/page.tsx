'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useTheme } from '@/components/ThemeProvider'
import { 
  Settings,
  Save,
  RefreshCw,
  Check,
  AlertCircle,
  Globe,
  DollarSign,
  Truck,
  Users,
  Clock,
  Phone,
  Mail,
  MapPin,
  Eye,
  EyeOff,
  Building,
  Database,
  Bell,
  Moon,
  Sun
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

const CONFIG_CATEGORIES = [
  { id: 'general', label: 'Umum', icon: Settings },
  { id: 'pricing', label: 'Harga & Pricing', icon: DollarSign },
  { id: 'commission', label: 'Komisi', icon: Users },
  { id: 'withdrawal', label: 'Penarikan', icon: DollarSign },
  { id: 'delivery', label: 'Pengiriman', icon: Truck },
  { id: 'courier', label: 'Kurir', icon: Truck },
  { id: 'contact', label: 'Kontak', icon: Phone },
  { id: 'notification', label: 'Notifikasi', icon: Bell },
  { id: 'system', label: 'Sistem', icon: Database },
]

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  // Get theme context
  let theme = 'light'
  let toggleTheme = () => {}
  try {
    const themeContext = useTheme()
    theme = themeContext.theme
    toggleTheme = themeContext.toggleTheme
  } catch (e) {
    // ThemeProvider not available
  }
  
  const [configs, setConfigs] = useState<SystemConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [activeCategory, setActiveCategory] = useState('general')
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    fetchConfigs()
  }, [])

  const fetchConfigs = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/config')
      const data = await response.json()
      
      if (response.ok && data.configs) {
        setConfigs(data.configs)
        
        // Initialize form data
        const initialFormData: Record<string, string> = {}
        data.configs.forEach((config: SystemConfig) => {
          initialFormData[config.key] = config.value
        })
        setFormData(initialFormData)
      }
    } catch (error) {
      console.error('Error fetching configs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }))
    // Clear error when user types
    if (errors[key]) {
      setErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[key]
        return newErrors
      })
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    // Validate numeric fields
    if (formData.base_price && isNaN(Number(formData.base_price))) {
      newErrors.base_price = 'Harga harus berupa angka'
    }
    if (formData.price_per_kg && isNaN(Number(formData.price_per_kg))) {
      newErrors.price_per_kg = 'Harga per kg harus berupa angka'
    }
    if (formData.price_per_km && isNaN(Number(formData.price_per_km))) {
      newErrors.price_per_km = 'Harga per km harus berupa angka'
    }
    if (formData.commission_rate && (isNaN(Number(formData.commission_rate)) || Number(formData.commission_rate) < 0 || Number(formData.commission_rate) > 100)) {
      newErrors.commission_rate = 'Komisi harus antara 0-100'
    }
    if (formData.courier_commission_rate && (isNaN(Number(formData.courier_commission_rate)) || Number(formData.courier_commission_rate) < 0 || Number(formData.courier_commission_rate) > 100)) {
      newErrors.courier_commission_rate = 'Komisi kurir harus antara 0-100'
    }
    if (formData.insurance_rate && (isNaN(Number(formData.insurance_rate)) || Number(formData.insurance_rate) < 0)) {
      newErrors.insurance_rate = 'Rate asuransi harus angka positif'
    }
    if (formData.cod_fee_percent && (isNaN(Number(formData.cod_fee_percent)) || Number(formData.cod_fee_percent) < 0)) {
      newErrors.cod_fee_percent = 'Fee COD harus angka positif'
    }
    if (formData.min_withdraw && isNaN(Number(formData.min_withdraw))) {
      newErrors.min_withdraw = 'Minimum penarikan harus berupa angka'
    }
    if (formData.max_active_jobs && isNaN(Number(formData.max_active_jobs))) {
      newErrors.max_active_jobs = 'Maximum jobs harus berupa angka'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return
    
    setSaving(true)
    setSaved(false)
    
    try {
      // Save each config
      const promises = Object.entries(formData).map(([key, value]) =>
        fetch(`/api/config/${key}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ value })
        })
      )
      
      const results = await Promise.all(promises)
      const allSuccess = results.every(res => res.ok)
      
      if (allSuccess) {
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
        fetchConfigs()
      } else {
        alert('Gagal menyimpan beberapa pengaturan')
      }
    } catch (error) {
      console.error('Error saving configs:', error)
      alert('Terjadi kesalahan saat menyimpan')
    } finally {
      setSaving(false)
    }
  }

  const filteredConfigs = configs.filter(config => 
    config.category === activeCategory || 
    (activeCategory === 'general' && !CONFIG_CATEGORIES.some(c => c.id === config.category))
  )

  const getConfigLabel = (key: string) => {
    const labels: Record<string, string> = {
      // General
      app_name: 'Nama Aplikasi',
      app_description: 'Deskripsi Aplikasi',
      currency: 'Mata Uang',
      timezone: 'Zona Waktu',
      date_format: 'Format Tanggal',
      tracking_url: 'URL Tracking',
      operating_hours: 'Jam Operasional',
      supported_cities: 'Kota yang Didukung',
      referral_enabled: 'Referral Aktif',
      
      // Pricing (UPDATED)
      base_price: 'Harga Dasar Pengiriman',
      price_per_kg: 'Harga per Kg',
      price_per_km: 'Harga per KM',
      min_weight: 'Berat Minimum (KG)',
      max_weight: 'Berat Maximum (KG)',
      insurance_enabled: 'Asuransi Aktif',
      insurance_rate: 'Rate Asuransi (%)',
      cod_fee_percent: 'Fee COD (%)',
      priority_fee: 'Biaya Prioritas/Express (Rp)',
      
      // Commission (UPDATED - Added new keys)
      commission_rate: 'Tingkat Komisi (%)',
      courier_commission_rate: 'Komisi untuk Kurir (%)',
      courier_distance_fee_per_km: 'Fee Jarak per Km (Rp)',
      
      // Withdrawal
      min_withdraw: 'Minimum Penarikan (Rp)',
      
      // Delivery
      auto_assign_enabled: 'Auto Assign Aktif',
      max_retry_failed: 'Maksimal Retry Gagal',
      delivery_timeout_hours: 'Batas Waktu Delivery (Jam)',
      
      // Courier
      max_active_jobs: 'Maksimum Job Aktif',
      
      // Contact
      contact_email: 'Email Kontak',
      contact_phone: 'Telepon Kontak',
      
      // Notifications
      push_notification_enabled: 'Notifikasi Push Aktif',
      email_notification_enabled: 'Notifikasi Email Aktif',
      sms_notification_enabled: 'Notifikasi SMS Aktif',
      
      // System
      maintenance_mode: 'Mode Maintenance',
      version: 'Versi Aplikasi',
    }
    return labels[key] || key
  }

  const getConfigType = (key: string) => {
    const booleanFields = [
      'auto_assign_enabled', 
      'insurance_enabled',
      'referral_enabled',
      'push_notification_enabled',
      'email_notification_enabled',
      'sms_notification_enabled',
      'maintenance_mode'
    ]
    if (booleanFields.includes(key)) return 'boolean'
    
    const numericFields = [
      'base_price', 
      'price_per_kg',
      'price_per_km', 
      'min_weight', 
      'max_weight', 
      'commission_rate', 
      'courier_commission_rate',
      'courier_distance_fee_per_km',
      'min_withdraw', 
      'max_active_jobs',
      'max_retry_failed',
      'delivery_timeout_hours',
      'insurance_rate',
      'cod_fee_percent',
      'priority_fee'
    ]
    if (numericFields.includes(key)) return 'number'
    
    return 'text'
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
                to-purple-600 bg-clip-text text-transparent"
          >
            Pengaturan Sistem
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Kelola konfigurasi dan pengaturan aplikasi Kirim Cepat
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {/* Dark Mode Toggle */}
          <button
            onClick={toggleTheme}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 
              dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 
              hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
          </button>
          <button
            onClick={fetchConfigs}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 
              dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 
              hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
              from-indigo-600 to-purple-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50"
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saving ? 'Menyimpan...' : saved ? 'Tersimpan!' : 'Simpan'}</span>
          </button>
        </div>
      </div>

      {/* Success Message */}
      {saved && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-green-50 dark:bg-green-900/20 border border-green-200 
            dark:border-green-800 rounded-xl p-4 flex items-center gap-3"
        >
          <Check className="w-5 h-5 text-green-600" />
          <p className="text-green-800 dark:text-green-200">
            Pengaturan berhasil disimpan!
          </p>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Categories */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
            dark:border-gray-700 overflow-hidden sticky top-6">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5" />
                Kategori
              </h2>
            </div>
            <div className="p-2">
              {CONFIG_CATEGORIES.map((category) => {
                const Icon = category.icon
                const isActive = activeCategory === category.id
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl 
                      text-left transition-all mb-1 ${
                        isActive
                          ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'
                          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{category.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Main Content - Settings Form */}
        <div className="lg:col-span-3">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
            dark:border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h2 className="font-semibold text-gray-900 dark:text-white">
                {CONFIG_CATEGORIES.find(c => c.id === activeCategory)?.label || 'Pengaturan Umum'}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {filteredConfigs.length} pengaturan dalam kategori ini
              </p>
            </div>

            <div className="p-6 space-y-6">
              {filteredConfigs.length === 0 ? (
                <div className="text-center py-12">
                  <Settings className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500">Tidak ada pengaturan dalam kategori ini</p>
                </div>
              ) : (
                filteredConfigs.map((config) => {
                  const configType = getConfigType(config.key)
                  const hasError = errors[config.key]
                  
                  return (
                    <div key={config.id} className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700 
                        dark:text-gray-300">
                        {getConfigLabel(config.key)}
                      </label>
                      
                      {configType === 'boolean' ? (
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleChange(config.key, formData[config.key] === 'true' ? 'false' : 'true')}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                              formData[config.key] === 'true' 
                                ? 'bg-indigo-600' 
                                : 'bg-gray-300 dark:bg-gray-600'
                            }`}
                          >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              formData[config.key] === 'true' ? 'translate-x-6' : 'translate-x-1'
                            }`} />
                          </button>
                          <span className="text-sm text-gray-500">
                            {formData[config.key] === 'true' ? 'Aktif' : 'Nonaktif'}
                          </span>
                        </div>
                      ) : config.key === 'supported_cities' ? (
                        <textarea
                          value={formData[config.key] || ''}
                          onChange={(e) => handleChange(config.key, e.target.value)}
                          rows={3}
                          className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-700 
                            text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 
                            focus:border-transparent ${
                              hasError 
                                ? 'border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                          placeholder="Jakarta, Surabaya, Bandung,..."
                        />
                      ) : (
                        <input
                          type={configType === 'number' ? 'number' : 'text'}
                          value={formData[config.key] || ''}
                          onChange={(e) => handleChange(config.key, e.target.value)}
                          className={`w-full px-4 py-3 border rounded-xl bg-white dark:bg-gray-700 
                            text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 
                            focus:border-transparent ${
                              hasError 
                                ? 'border-red-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}
                          placeholder={getConfigLabel(config.key)}
                        />
                      )}
                      
                      {hasError && (
                        <p className="text-sm text-red-500 flex items-center gap-1">
                          <AlertCircle className="w-4 h-4" />
                          {hasError}
                        </p>
                      )}
                      
                      <p className="text-xs text-gray-400">
                        Key: {config.key} • Updated: {new Date(config.updatedAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Info Box */}
          <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 
            dark:border-blue-800 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div>
                <h3 className="font-medium text-blue-800 dark:text-blue-200">
                  Informasi Pengaturan
                </h3>
                <p className="text-sm text-blue-600 dark:text-blue-300 mt-1">
                  Perubahan pengaturan akan langsung diterapkan pada sistem. 
                  Beberapa pengaturan mungkin memerlukan restart aplikasi untuk berlaku sepenuhnya.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
