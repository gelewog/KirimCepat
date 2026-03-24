'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package,
  Truck,
  Calendar,
  MapPin,
  Phone,
  User,
  Clock,
  ChevronLeft,
  ArrowRight,
  Check,
  Plus,
  X,
  RefreshCw,
  Filter,
  XCircle,
  WifiOff
} from 'lucide-react'
import { useToast } from '@/components/toast/ToastProvider'

interface SavedAddress {
  id: number
  label: string
  name: string
  phone: string
  address: string
  city: string
  province: string
  postalCode: string
  isDefault: boolean
}

interface PickupRequest {
  id: number
  pickupDate: string
  pickupTimeSlot: string
  isExpress: boolean
  status: string
  pickupAddress: string
  estimatedPackages: number
  notes: string
  createdAt: string
}

interface PaginationState {
  page: number
  limit: number
  total: number
  totalPages: number
}

const timeSlots = [
  { id: 'morning', label: 'Pagi (08:00 - 11:00)', time: '08:00-11:00' },
  { id: 'afternoon', label: 'Siang (11:00 - 14:00)', time: '11:00-14:00' },
  { id: 'evening', label: 'Sore (14:00 - 17:00)', time: '14:00-17:00' }
]

const statusFilters = [
  { value: 'ALL', label: 'Semua' },
  { value: 'PENDING', label: 'Menunggu' },
  { value: 'CONFIRMED', label: 'Dikonfirmasi' },
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'CANCELLED', label: 'Dibatalkan' }
]

// Validasi nomor telepon Indonesia
const validatePhoneNumber = (phone: string): { valid: boolean; message: string } => {
  const cleaned = phone.replace(/\s/g, '')
  const regex = /^(\+62|62|0)[0-9]{9,12}$/
  
  if (!cleaned) {
    return { valid: false, message: 'Nomor telepon wajib diisi' }
  }
  
  if (!regex.test(cleaned)) {
    return { valid: false, message: 'Format nomor telepon tidak valid (contoh: 08123456789 atau +628123456789)' }
  }
  
  return { valid: true, message: '' }
}

// Fetch dengan retry mechanism
const fetchWithRetry = async (url: string, options?: RequestInit, retries = 3): Promise<Response> => {
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options)
      return response
    } catch (error) {
      if (i === retries - 1) throw error
      await new Promise(r => setTimeout(r, 1000 * (i + 1)))
    }
  }
  throw new Error('Failed to fetch after retries')
}

// Safe date parsing dengan error handling
const safeDateParse = (dateString: string): string => {
  try {
    const date = new Date(dateString)
    if (isNaN(date.getTime())) {
      return 'Tanggal tidak valid'
    }
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  } catch {
    return 'Tanggal tidak valid'
  }
}

export default function PickupPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const { showSuccess, showError, showWarning } = useToast()
  
  // Loading states
  const [initialLoading, setInitialLoading] = useState(true)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [isOffline, setIsOffline] = useState(false)
  
  // Data states
  const [addresses, setAddresses] = useState<SavedAddress[]>([])
  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>([])
  
  // Pagination & Filter states
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  })
  const [statusFilter, setStatusFilter] = useState('ALL')
  
  // UI states
  const [showForm, setShowForm] = useState(false)
  const [showAddressModal, setShowAddressModal] = useState(false)
  const [showFilter, setShowFilter] = useState(false)
  
  // Form state
  const [formData, setFormData] = useState({
    addressId: '',
    pickupDate: new Date().toISOString().split('T')[0],
    pickupTimeSlot: 'morning',
    isExpress: false,
    contactName: '',
    contactPhone: '',
    pickupAddress: '',
    pickupCity: '',
    pickupProvince: '',
    pickupPostalCode: '',
    estimatedPackages: '1',
    notes: ''
  })
  
  // Form validation errors
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  // Pull to refresh ref
  const pullRef = useRef<HTMLDivElement>(null)
  const [isPulling, setIsPulling] = useState(false)

  // Check online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOffline(false)
    const handleOffline = () => setIsOffline(true)
    
    setIsOffline(!navigator.onLine)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  // Fetch addresses dengan retry
  const fetchAddresses = useCallback(async () => {
    try {
      const response = await fetchWithRetry('/api/customer/addresses')
      if (response.ok) {
        const data = await response.json()
        setAddresses(data.addresses || [])
      }
    } catch (error) {
      console.error('Error fetching addresses:', error)
      showError('Gagal memuat alamat')
    }
  }, [showError])

  // Fetch pickup requests dengan pagination dan filter
  const fetchPickupRequests = useCallback(async (page = 1, status = 'ALL') => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: pagination.limit.toString()
      })
      
      if (status !== 'ALL') {
        params.append('status', status)
      }
      
      const response = await fetchWithRetry(`/api/customer/pickup?${params}`)
      if (response.ok) {
        const data = await response.json()
        setPickupRequests(data.requests || [])
        setPagination(prev => ({
          ...prev,
          page: data.page || page,
          total: data.total || 0,
          totalPages: data.totalPages || 0
        }))
      } else {
        showError('Gagal memuat riwayat penjemputan')
      }
    } catch (error) {
      console.error('Error fetching pickup requests:', error)
      showError('Gagal memuat riwayat penjemputan')
    } finally {
      setLoading(false)
      setInitialLoading(false)
      setIsPulling(false)
    }
  }, [pagination.limit, showError])

  // Initial load
  useEffect(() => {
    if (status === 'authenticated') {
      Promise.all([
        fetchAddresses(),
        fetchPickupRequests(pagination.page, statusFilter)
      ]).finally(() => setInitialLoading(false))
    }
  }, [status])

  // Pull to refresh handler
  const handlePullToRefresh = useCallback(() => {
    if (!isPulling && !loading) {
      setIsPulling(true)
      fetchPickupRequests(1, statusFilter)
      fetchAddresses()
    }
  }, [isPulling, loading, fetchPickupRequests, fetchAddresses, statusFilter])

  // Touch events for pull to refresh
  useEffect(() => {
    let startY = 0
    let isPullingDown = false
    
    const handleTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY
      isPullingDown = window.scrollY === 0
    }
    
    const handleTouchMove = (e: TouchEvent) => {
      if (!isPullingDown || loading) return
      const currentY = e.touches[0].clientY
      const diff = currentY - startY
      
      if (diff > 80 && !isPulling) {
        handlePullToRefresh()
        isPullingDown = false
      }
    }
    
    document.addEventListener('touchstart', handleTouchStart)
    document.addEventListener('touchmove', handleTouchMove)
    
    return () => {
      document.removeEventListener('touchstart', handleTouchStart)
      document.removeEventListener('touchmove', handleTouchMove)
    }
  }, [handlePullToRefresh, loading, isPulling])

  // Handle filter change
  const handleFilterChange = (newStatus: string) => {
    setStatusFilter(newStatus)
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchPickupRequests(1, newStatus)
    setShowFilter(false)
  }

  // Handle pagination
  const handlePageChange = (newPage: number) => {
    setPagination(prev => ({ ...prev, page: newPage }))
    fetchPickupRequests(newPage, statusFilter)
  }

  // Handle address selection
  const handleAddressSelect = (address: SavedAddress) => {
    setFormData({
      ...formData,
      addressId: address.id.toString(),
      contactName: address.name,
      contactPhone: address.phone,
      pickupAddress: address.address,
      pickupCity: address.city || '',
      pickupProvince: address.province || '',
      pickupPostalCode: address.postalCode || ''
    })
    setShowAddressModal(false)
  }

  // Validasi form
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}
    
    if (!formData.contactName.trim()) {
      errors.contactName = 'Nama kontak wajib diisi'
    }
    
    const phoneValidation = validatePhoneNumber(formData.contactPhone)
    if (!phoneValidation.valid) {
      errors.contactPhone = phoneValidation.message
    }
    
    if (!formData.pickupAddress.trim()) {
      errors.pickupAddress = 'Alamat penjemputan wajib diisi'
    }
    
    if (!formData.pickupDate) {
      errors.pickupDate = 'Tanggal penjemputan wajib diisi'
    }
    
    if (!formData.estimatedPackages || parseInt(formData.estimatedPackages) < 1) {
      errors.estimatedPackages = 'Jumlah paket minimal 1'
    }
    
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      showWarning('Mohon lengkapi form dengan benar')
      return
    }
    
    setSubmitting(true)

    try {
      const response = await fetchWithRetry('/api/customer/pickup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          addressId: formData.addressId ? parseInt(formData.addressId) : null,
          pickupDate: new Date(formData.pickupDate),
          pickupTimeSlot: formData.pickupTimeSlot,
          isExpress: formData.isExpress,
          contactName: formData.contactName.trim(),
          contactPhone: formData.contactPhone.trim(),
          pickupAddress: formData.pickupAddress.trim(),
          pickupCity: formData.pickupCity.trim(),
          pickupProvince: formData.pickupProvince.trim(),
          pickupPostalCode: formData.pickupPostalCode.trim(),
          estimatedPackages: parseInt(formData.estimatedPackages),
          notes: formData.notes.trim()
        })
      })

      if (response.ok) {
        const data = await response.json()
        showSuccess('Request penjemputan berhasil! Kurir akan menghubungi Anda.')
        setShowForm(false)
        fetchPickupRequests(1, statusFilter)
        setFormData({
          addressId: '',
          pickupDate: new Date().toISOString().split('T')[0],
          pickupTimeSlot: 'morning',
          isExpress: false,
          contactName: '',
          contactPhone: '',
          pickupAddress: '',
          pickupCity: '',
          pickupProvince: '',
          pickupPostalCode: '',
          estimatedPackages: '1',
          notes: ''
        })
        setFormErrors({})
      } else {
        const error = await response.json()
        showError(error.error || 'Gagal membuat request')
      }
    } catch (error) {
      console.error('Error submitting pickup request:', error)
      showError('Terjadi kesalahan saat提交permintaan')
    } finally {
      setSubmitting(false)
    }
  }

  // Handle cancel pickup request
  const handleCancelRequest = async (requestId: number) => {
    if (!confirm('Apakah Anda yakin ingin membatalkan request penjemputan ini?')) {
      return
    }
    
    try {
      const response = await fetchWithRetry(`/api/customer/pickup`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: requestId,
          status: 'CANCELLED'
        })
      })

      if (response.ok) {
        showSuccess('Request penjemputan berhasil dibatalkan')
        fetchPickupRequests(pagination.page, statusFilter)
      } else {
        const error = await response.json()
        showError(error.error || 'Gagal membatalkan request')
      }
    } catch (error) {
      console.error('Error cancelling pickup request:', error)
      showError('Terjadi kesalahan saat membatalkan request')
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
      case 'CONFIRMED': return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
      case 'COMPLETED': return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
      case 'CANCELLED': return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
    }
  }

  const getTimeSlotLabel = (slotId: string) => {
    return timeSlots.find(s => s.id === slotId)?.label || slotId
  }

  // Skeleton component for initial load
  const LoadingSkeleton = () => (
    <div className="space-y-4 animate-pulse">
      <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        ))}
      </div>
    </div>
  )

  // Skeleton for list items
  const ListItemSkeleton = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-4 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
        <div className="h-5 w-16 bg-gray-200 dark:bg-gray-700 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-3 w-24 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-3 w-40 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-3 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    </div>
  )

  // Render pagination controls
  const renderPagination = () => {
    if (pagination.totalPages <= 1) return null
    
    return (
      <div className="flex items-center justify-center gap-2 mt-4">
        <button
          onClick={() => handlePageChange(pagination.page - 1)}
          disabled={pagination.page === 1}
          className="px-3 py-1 text-sm rounded-lg bg-gray-100 dark:bg-gray-700 disabled:opacity-50"
        >
          Sebelumnya
        </button>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {pagination.page} / {pagination.totalPages}
        </span>
        <button
          onClick={() => handlePageChange(pagination.page + 1)}
          disabled={pagination.page === pagination.totalPages}
          className="px-3 py-1 text-sm rounded-lg bg-gray-100 dark:bg-gray-700 disabled:opacity-50"
        >
          Berikutnya
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Offline Banner */}
      <AnimatePresence>
        {isOffline && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-0 left-0 right-0 bg-red-500 text-white px-4 py-2 z-[60] flex items-center justify-center gap-2"
          >
            <WifiOff className="w-4 h-4" />
            <span className="text-sm font-medium">Anda sedang offline</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className={`sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 ${isOffline ? 'mt-8' : ''}`}>
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Jemput Paket</h1>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                fetchAddresses()
                fetchPickupRequests(pagination.page, statusFilter)
              }}
              disabled={loading}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Pull to refresh indicator */}
        <AnimatePresence>
          {isPulling && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-2"
            >
              <RefreshCw className="w-5 h-5 animate-spin mx-auto text-blue-500" />
              <span className="text-sm text-gray-500">Memuat ulang...</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Request Pickup Button */}
        {!showForm && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setShowForm(true)}
            className="w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl text-white flex items-center justify-center gap-2 shadow-lg"
          >
            <Truck className="w-5 h-5" />
            <span className="font-semibold">Minta Penjemputan</span>
          </motion.button>
        )}

        {/* Pickup Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit}
              className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm space-y-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 dark:text-white">Form Penjemputan</h2>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Saved Address */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Pilih Alamat (Opsional)
                </label>
                <button
                  type="button"
                  onClick={() => setShowAddressModal(true)}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-left flex items-center justify-between"
                >
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    {formData.addressId 
                      ? addresses.find(a => a.id.toString() === formData.addressId)?.label 
                      : 'Pilih alamat tersimpan'}
                  </span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </button>
              </div>

              {/* Pickup Date */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Tanggal Penjemputan
                </label>
                <input
                  type="date"
                  value={formData.pickupDate}
                  onChange={(e) => {
                    setFormData({ ...formData, pickupDate: e.target.value })
                    setFormErrors({ ...formErrors, pickupDate: '' })
                  }}
                  min={new Date().toISOString().split('T')[0]}
                  className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${
                    formErrors.pickupDate ? 'border border-red-500' : ''
                  }`}
                  required
                />
                {formErrors.pickupDate && (
                  <p className="text-xs text-red-500 mt-1">{formErrors.pickupDate}</p>
                )}
              </div>

              {/* Time Slot */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Waktu Penjemputan
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, pickupTimeSlot: slot.id })}
                      className={`p-2 rounded-xl text-xs font-medium transition-all ${
                        formData.pickupTimeSlot === slot.id
                          ? 'bg-blue-500 text-white'
                          : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {slot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Express Option */}
              <label className="flex items-center gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-xl">
                <input
                  type="checkbox"
                  checked={formData.isExpress}
                  onChange={(e) => setFormData({ ...formData, isExpress: e.target.checked })}
                  className="w-4 h-4 text-orange-500 rounded"
                />
                <div>
                  <span className="text-sm font-medium text-orange-700 dark:text-orange-300">
                    Express Pickup (+Rp 10.000)
                  </span>
                  <p className="text-xs text-orange-600 dark:text-orange-400">
                    Kurir akan datang dalam 1 jam
                  </p>
                </div>
              </label>

              {/* Contact Info */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                    Nama Kontak
                  </label>
                  <input
                    type="text"
                    value={formData.contactName}
                    onChange={(e) => {
                      setFormData({ ...formData, contactName: e.target.value })
                      setFormErrors({ ...formErrors, contactName: '' })
                    }}
                    placeholder="Nama lengkap"
                    className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${
                      formErrors.contactName ? 'border border-red-500' : ''
                    }`}
                    required
                  />
                  {formErrors.contactName && (
                    <p className="text-xs text-red-500 mt-1">{formErrors.contactName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                    No. HP
                  </label>
                  <input
                    type="tel"
                    value={formData.contactPhone}
                    onChange={(e) => {
                      setFormData({ ...formData, contactPhone: e.target.value })
                      setFormErrors({ ...formErrors, contactPhone: '' })
                    }}
                    placeholder="08123456789"
                    className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${
                      formErrors.contactPhone ? 'border border-red-500' : ''
                    }`}
                    required
                  />
                  {formErrors.contactPhone && (
                    <p className="text-xs text-red-500 mt-1">{formErrors.contactPhone}</p>
                  )}
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Alamat Penjemputan
                </label>
                <textarea
                  value={formData.pickupAddress}
                  onChange={(e) => {
                    setFormData({ ...formData, pickupAddress: e.target.value })
                    setFormErrors({ ...formErrors, pickupAddress: '' })
                  }}
                  placeholder="Alamat lengkap..."
                  rows={2}
                  className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${
                    formErrors.pickupAddress ? 'border border-red-500' : ''
                  }`}
                  required
                />
                {formErrors.pickupAddress && (
                  <p className="text-xs text-red-500 mt-1">{formErrors.pickupAddress}</p>
                )}
              </div>

              {/* Estimated Packages */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Perkiraan Jumlah Paket
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.estimatedPackages}
                  onChange={(e) => {
                    setFormData({ ...formData, estimatedPackages: e.target.value })
                    setFormErrors({ ...formErrors, estimatedPackages: '' })
                  }}
                  className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${
                    formErrors.estimatedPackages ? 'border border-red-500' : ''
                  }`}
                />
                {formErrors.estimatedPackages && (
                  <p className="text-xs text-red-500 mt-1">{formErrors.estimatedPackages}</p>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Catatan (Opsional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Catatan untuk kurir..."
                  rows={2}
                  className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Mengirim...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Ajukan Request
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Pickup History with Filter */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              RIWAYAT PENJEMPUTAN
            </h3>
            <div className="relative">
              <button
                onClick={() => setShowFilter(!showFilter)}
                className="flex items-center gap-1 px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 rounded-lg"
              >
                <Filter className="w-3 h-3" />
                {statusFilters.find(s => s.value === statusFilter)?.label}
              </button>
              
              {/* Filter Dropdown */}
              <AnimatePresence>
                {showFilter && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute right-0 top-full mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-10 min-w-[120px]"
                  >
                    {statusFilters.map((filter) => (
                      <button
                        key={filter.value}
                        onClick={() => handleFilterChange(filter.value)}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                          statusFilter === filter.value 
                            ? 'text-blue-500 font-medium' 
                            : 'text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
          
          {initialLoading ? (
            <LoadingSkeleton />
          ) : pickupRequests.length > 0 ? (
            <div className="space-y-3">
              {pickupRequests.map((request) => (
                <motion.div
                  key={request.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {safeDateParse(request.pickupDate)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(request.status)}`}>
                        {request.status === 'PENDING' ? 'Menunggu' : 
                         request.status === 'CONFIRMED' ? 'Dikonfirmasi' :
                         request.status === 'COMPLETED' ? 'Selesai' :
                         request.status === 'CANCELLED' ? 'Dibatalkan' : request.status}
                      </span>
                      {request.status === 'PENDING' && (
                        <button
                          onClick={() => handleCancelRequest(request.id)}
                          className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                          title="Batalkan request"
                        >
                          <XCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="space-y-1 text-xs text-gray-500 dark:text-gray-400">
                    <p className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {getTimeSlotLabel(request.pickupTimeSlot)}
                    </p>
                    <p className="flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {request.pickupAddress || 'Alamat tidak tersedia'}
                    </p>
                    {request.estimatedPackages > 0 && (
                      <p className="flex items-center gap-1">
                        <Package className="w-3 h-3" />
                        {request.estimatedPackages} paket
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
              
              {/* Pagination */}
              {renderPagination()}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
                <Truck className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">Belum ada request penjemputan</p>
            </div>
          )}
        </div>
      </div>

      {/* Address Modal with Close Button */}
      <AnimatePresence>
        {showAddressModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end"
            onClick={() => setShowAddressModal(false)}
          >
            <motion.div
              initial={{ y: 300 }}
              animate={{ y: 0 }}
              exit={{ y: 300 }}
              className="bg-white dark:bg-gray-800 rounded-t-3xl w-full p-6 max-h-[80vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              {/* Close Button */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">Pilih Alamat</h3>
                <button
                  onClick={() => setShowAddressModal(false)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              
              <div className="space-y-2">
                {addresses.length > 0 ? (
                  addresses.map((address) => (
                    <button
                      key={address.id}
                      onClick={() => handleAddressSelect(address)}
                      className="w-full p-4 bg-gray-50 dark:bg-gray-700 rounded-xl text-left"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {address.label}
                        </span>
                        {address.isDefault && (
                          <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full text-xs">
                            Utama
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">{address.address}</p>
                      <p className="text-xs text-gray-400">{address.city}, {address.province}</p>
                    </button>
                  ))
                ) : (
                  <p className="text-center text-gray-500 py-4">Belum ada alamat tersimpan</p>
                )}
              </div>

              <Link
                href="/deliveries/create"
                className="w-full mt-4 py-3 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Tambah Alamat Baru
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
