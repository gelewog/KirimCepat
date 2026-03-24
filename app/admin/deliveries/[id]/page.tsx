'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import StatusBadge from '@/components/ui/StatusBadge'
import { Delivery, ProofOfDelivery, Courier, DeliveryIssue, CourierRating } from '@/types'
import Map from '@/components/ui/Map'

interface DeliveryWithDetails extends Delivery {
  courier?: {
    id: number
    user: {
      name: string
      email: string
      image?: string
    }
    vehicleType: string
    licensePlate: string
    phone: string
    currentLocation?: {
      lat: number
      lng: number
      updatedAt: string
    }
  }
  items?: Array<{
    name: string
    quantity: number
    weight: number
    description?: string
  }>
  timeline?: Array<{
    status: string
    timestamp: string
    note?: string
    location?: string
    photos?: string[]
  }>
  costBreakdown?: {
    baseCost: number
    weightCost: number
    distanceCost: number
    insuranceCost: number
    discount: number
    total: number
  }
  paymentStatus?: 'PAID' | 'UNPAID' | 'PARTIAL'
  paymentMethod?: string
  estimatedDelivery?: string
  actualDelivery?: string
  distance?: number
  issues?: Array<{
    id: number
    issueType: string
    description: string
    status: string
    evidenceUrl?: string
    reporter: {
      name: string
      email: string
    }
    resolver?: {
      name: string
      email: string
    }
    resolution?: string
    resolvedAt?: string
    createdAt: string
  }>
  rating?: {
    id: number
    rating: number
    note?: string
    createdAt: string
  } | null
}

// Extended log type for timeline display
interface TimelineLog {
  id: number
  deliveryId?: number
  status: string
  note: string | null
  location?: string | null
  createdAt: string
  creator?: {
    name: string
    email: string
  } | null
}

export default function DeliveryDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [delivery, setDelivery] = useState<DeliveryWithDetails | null>(null)
  const [logs, setLogs] = useState<TimelineLog[]>([])
  const [proof, setProof] = useState<ProofOfDelivery | null>(null)
  const [couriers, setCouriers] = useState<Courier[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'proof' | 'cost' | 'issues' | 'rating'>('details')
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showProofModal, setShowProofModal] = useState(false)
  const [showUpdateStatusModal, setShowUpdateStatusModal] = useState(false)
  const [selectedCourierId, setSelectedCourierId] = useState('')
  const [assigning, setAssigning] = useState(false)
  const [updateNote, setUpdateNote] = useState('')
  const [newStatus, setNewStatus] = useState<string>('')
  const [showMap, setShowMap] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)

  useEffect(() => {
    fetchDeliveryDetails()
    fetchAvailableCouriers()
  }, [])

  const fetchDeliveryDetails = async () => {
    try {
      const response = await fetch(`/api/deliveries/${params.id}?includeDetails=true&includeTimeline=true&includeCost=true`)
      const data = await response.json()

      if (response.ok) {
        setDelivery(data)
        
        // Transform logs to timeline format for the UI
        const timelineData = data.logs || []
        const transformedLogs = timelineData.map((log: any) => ({
          id: log.id,
          deliveryId: log.deliveryId,
          status: log.status,
          note: log.note,
          location: log.location || null,
          createdAt: log.createdAt,
          creator: log.creator ? { name: log.creator.name, email: log.creator.email } : null
        }))
        setLogs(transformedLogs)
        setProof(data.proofOfDelivery || null)
      } else {
        alert(data.error || 'Gagal mengambil detail pengiriman')
        router.push('/admin/deliveries')
      }
    } catch (error) {
      console.error('Error fetching delivery details:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAvailableCouriers = async () => {
    try {
      const response = await fetch(`/api/couriers?available=true&verified=true`)
      const data = await response.json()

      if (response.ok) {
        setCouriers(data.couriers || [])
      }
    } catch (error) {
      console.error('Error fetching couriers:', error)
    }
  }

  const handleAssignCourier = async () => {
    if (!selectedCourierId) return

    setAssigning(true)
    try {
      const response = await fetch(`/api/deliveries/${params.id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          courierId: selectedCourierId,
          note: updateNote 
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setShowAssignModal(false)
        fetchDeliveryDetails()
      } else {
        alert(data.error || 'Gagal menugaskan kurir')
      }
    } catch (error) {
      console.error('Error assigning courier:', error)
      alert('Terjadi kesalahan')
    } finally {
      setAssigning(false)
    }
  }

  const handleUpdateStatus = async () => {
    if (!newStatus) return

    try {
      const response = await fetch(`/api/deliveries/${params.id}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: newStatus,
          note: updateNote 
        }),
      })

      if (response.ok) {
        setShowUpdateStatusModal(false)
        setUpdateNote('')
        fetchDeliveryDetails()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal update status')
      }
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const handleContactCourier = () => {
    if (!delivery?.courier?.phone) return
    window.open(`https://wa.me/${delivery.courier.phone}`, '_blank')
  }

  const handleTrackCourier = () => {
    setShowMap(true)
  }

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      MENUNGGU: 'bg-gray-500',
      DITUGASKAN: 'bg-blue-500',
      DITERIMA: 'bg-purple-500',
      DALAM_PERJALANAN: 'bg-yellow-500',
      TERKIRIM: 'bg-green-500',
      GAGAL: 'bg-red-500',
    }
    return colors[status] || 'bg-gray-500'
  }

  const getPaymentStatusColor = (status?: string) => {
    const colors: Record<string, string> = {
      PAID: 'bg-green-100 text-green-800',
      UNPAID: 'bg-red-100 text-red-800',
      PARTIAL: 'bg-yellow-100 text-yellow-800',
    }
    return status ? colors[status] || 'bg-gray-100 text-gray-800' : 'bg-gray-100 text-gray-800'
  }

  if (loading) {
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

  if (!delivery) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <svg className="w-24 h-24 text-gray-400 mx-auto mb-4" 
            fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Pengiriman Tidak Ditemukan
          </h2>
          <p className="text-gray-500 mb-6">
            Pengiriman dengan ID {params.id} tidak ditemukan
          </p>
          <button
            onClick={() => router.push('/admin/deliveries')}
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 
              text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 
              transition-all shadow-lg"
          >
            Kembali ke Daftar
          </button>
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
          <button
            onClick={() => router.push('/admin/deliveries')}
            className="text-indigo-600 hover:text-indigo-700 text-sm 
              flex items-center space-x-1 mb-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Kembali ke Daftar</span>
          </button>
          <div className="flex items-center space-x-4">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
              to-purple-600 bg-clip-text text-transparent">
              Detail Pengiriman
            </h1>
            <div className="flex items-center space-x-2">
              <StatusBadge status={delivery.status} size="lg" />
              {delivery.paymentStatus && (
                <span className={`px-3 py-1 rounded-lg text-xs font-medium 
                  ${getPaymentStatusColor(delivery.paymentStatus)}`}>
                  {delivery.paymentStatus === 'PAID' && 'Lunas'}
                  {delivery.paymentStatus === 'UNPAID' && 'Belum Dibayar'}
                  {delivery.paymentStatus === 'PARTIAL' && 'DP'}
                </span>
              )}
            </div>
          </div>
          <p className="text-gray-500 mt-1">
            Tracking Code: <span className="font-mono font-medium">{delivery.trackingCode}</span>
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {!delivery.courier && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowAssignModal(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
                from-indigo-600 to-purple-600 text-white rounded-xl 
                transition-all shadow-lg hover:shadow-xl"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              <span>Assign Kurir</span>
            </motion.button>
          )}

          {delivery.courier && delivery.status !== 'TERKIRIM' && delivery.status !== 'GAGAL' && (
            <>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowUpdateStatusModal(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
                  from-yellow-600 to-orange-600 text-white rounded-xl 
                  transition-all shadow-lg hover:shadow-xl"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Update Status</span>
              </motion.button>
            </>
          )}

          {delivery.courier && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleContactCourier}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
                from-green-600 to-emerald-600 text-white rounded-xl 
                transition-all shadow-lg hover:shadow-xl"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <span>Hubungi Kurir</span>
            </motion.button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8">
          {[
            { id: 'details', label: 'Detail', icon: '📋' },
            { id: 'timeline', label: 'Timeline', icon: '⏱️' },
            { id: 'proof', label: 'Bukti', icon: '📸' },
            { id: 'cost', label: 'Biaya', icon: '💰' },
            { id: 'issues', label: 'Masalah', icon: '⚠️' },
            { id: 'rating', label: 'Rating', icon: '⭐' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-1 border-b-2 font-medium text-sm 
                flex items-center space-x-2 transition-colors
                ${activeTab === tab.id
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Main Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'details' && (
              <motion.div
                key="details"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                    flex items-center justify-center mr-2">
                    📦
                  </span>
                  Informasi Pengiriman
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Sender Info */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-gray-500 
                      uppercase tracking-wider">
                      Pengirim
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700/50 
                      rounded-xl p-4">
                      <p className="text-base font-medium text-gray-900 
                        dark:text-white">
                        {delivery.senderName}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {delivery.senderPhone}
                      </p>
                      {delivery.senderAddress && (
                        <p className="text-sm text-gray-500 mt-2">
                          {delivery.senderAddress}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Receiver Info */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-medium text-gray-500 
                      uppercase tracking-wider">
                      Penerima
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700/50 
                      rounded-xl p-4">
                      <p className="text-base font-medium text-gray-900 
                        dark:text-white">
                        {delivery.receiverName}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {delivery.receiverPhone}
                      </p>
                    </div>
                  </div>

                  {/* Destination */}
                  <div className="md:col-span-2">
                    <h3 className="text-sm font-medium text-gray-500 
                      uppercase tracking-wider mb-2">
                      Alamat Tujuan
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700/50 
                      rounded-xl p-4">
                      <div className="flex items-start space-x-3">
                        <svg className="w-5 h-5 text-gray-400 mt-0.5" 
                          fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <p className="text-gray-900 dark:text-white">
                          {delivery.destinationAddress}
                        </p>
                      </div>
                      {delivery.distance && (
                        <p className="text-sm text-gray-500 mt-2 ml-8">
                          Jarak: {delivery.distance} km
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Items */}
                  {delivery.items && delivery.items.length > 0 && (
                    <div className="md:col-span-2">
                      <h3 className="text-sm font-medium text-gray-500 
                        uppercase tracking-wider mb-2">
                        Detail Barang
                      </h3>
                      <div className="bg-gray-50 dark:bg-gray-700/50 
                        rounded-xl overflow-hidden">
                        <table className="w-full">
                          <thead className="bg-gray-100 dark:bg-gray-600">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs 
                                font-medium text-gray-500">Nama Barang</th>
                              <th className="px-4 py-2 text-right text-xs 
                                font-medium text-gray-500">Qty</th>
                              <th className="px-4 py-2 text-right text-xs 
                                font-medium text-gray-500">Berat</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200 
                            dark:divide-gray-600">
                            {delivery.items.map((item, index) => (
                              <tr key={index}>
                                <td className="px-4 py-2 text-sm">
                                  {item.name}
                                  {item.description && (
                                    <p className="text-xs text-gray-500">
                                      {item.description}
                                    </p>
                                  )}
                                </td>
                                <td className="px-4 py-2 text-sm text-right">
                                  {item.quantity}
                                </td>
                                <td className="px-4 py-2 text-sm text-right">
                                  {item.weight} kg
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Timestamps */}
                  <div className="md:col-span-2 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">Dibuat</p>
                      <p className="text-sm font-medium text-gray-900 
                        dark:text-white">
                        {format(new Date(delivery.createdAt), 'dd MMM yyyy HH:mm', { locale: id })}
                      </p>
                    </div>
                    {delivery.estimatedDelivery && (
                      <div>
                        <p className="text-xs text-gray-500">Estimasi Pengantaran</p>
                        <p className="text-sm font-medium text-gray-900 
                          dark:text-white">
                          {format(new Date(delivery.estimatedDelivery), 'dd MMM yyyy HH:mm', { locale: id })}
                        </p>
                      </div>
                    )}
                    {delivery.actualDelivery && (
                      <div>
                        <p className="text-xs text-gray-500">Terkirim</p>
                        <p className="text-sm font-medium text-green-600">
                          {format(new Date(delivery.actualDelivery), 'dd MMM yyyy HH:mm', { locale: id })}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'timeline' && (
              <motion.div
                key="timeline"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 
                    dark:text-white flex items-center">
                    <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                      flex items-center justify-center mr-2">
                      ⏱️
                    </span>
                    Timeline Status
                  </h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Total:</span>
                    <span className="px-2 py-1 bg-indigo-100 text-indigo-700 
                      rounded-lg text-sm font-medium">
                      {logs.length} update
                    </span>
                  </div>
                </div>

                {/* Progress Timeline */}
                <div className="relative">
                  {/* Vertical Line Background */}
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b 
                    from-indigo-500 via-purple-500 to-green-500"></div>
                  
                  {logs.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 
                        rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-10 h-10 text-gray-400" fill="none" 
                          stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <p className="text-gray-500 text-lg">Belum ada update status</p>
                      <p className="text-gray-400 text-sm mt-1">
                        Timeline akan muncul setelah ada perubahan status
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {logs.map((log, index) => (
                        <motion.div
                          key={log.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.08 }}
                          className="relative flex items-start group"
                        >
                          {/* Timeline Dot */}
                          <div className={`relative z-10 w-8 h-8 rounded-full flex-shrink-0 
                            flex items-center justify-center text-white text-sm font-bold
                            shadow-lg ${getStatusColor(log.status)} 
                            ${index === 0 ? 'ring-4 ring-indigo-100' : ''}`}>
                            {log.status === 'TERKIRIM' ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" 
                                viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={3} d="M5 13l4 4L19 7" />
                              </svg>
                            ) : log.status === 'GAGAL' ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" 
                                viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                              </svg>
                            ) : log.status === 'DALAM_PERJALANAN' ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" 
                                viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={2} 
                                  d="M13 10V3L4 14h7v7l9-11h-7z" />
                              </svg>
                            ) : log.status === 'DITERIMA' ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" 
                                viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={2} 
                                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            ) : log.status === 'DITUGASKAN' ? (
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" 
                                viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={2} 
                                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                              </svg>
                            ) : (
                              <span className="w-2 h-2 bg-white rounded-full"></span>
                            )}
                          </div>

                          {/* Content Card */}
                          <div className="ml-4 flex-1 pb-6">
                            <div className={`relative overflow-hidden rounded-xl transition-all duration-300 ${index === 0 ? 'bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/30 dark:to-purple-900/30 border border-indigo-200 dark:border-indigo-700' : 'bg-white dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600'} hover:shadow-md group-hover:shadow-lg`}>
                              
                              {/* Status Header */}
                              <div className="p-4">
                                <div className="flex items-start justify-between">
                                  <div className="flex-1">
                                    <div className="flex items-center space-x-2 mb-1">
                                      {index === 0 && (
                                        <span className="px-2 py-0.5 bg-indigo-600 text-white 
                                          text-xs font-medium rounded-full">
                                          Terbaru
                                        </span>
                                      )}
                                      <StatusBadge status={log.status} size="sm" />
                                    </div>
                                    <h3 className="text-base font-semibold text-gray-900 
                                      dark:text-white">
                                      {log.status === 'MENUNGGU' ? 'Menunggu Diproses' :
                                       log.status === 'DITUGASKAN' ? 'Ditugaskan ke Kurir' :
                                       log.status === 'DITERIMA' ? 'Diterima oleh Kurir' :
                                       log.status === 'DALAM_PERJALANAN' ? 'Dalam Perjalanan' :
                                       log.status === 'TERKIRIM' ? 'Telah Terkirim' :
                                       log.status === 'GAGAL' ? 'Pengiriman Gagal' :
                                       log.status}
                                    </h3>
                                  </div>
                                  
                                  {/* Timestamp */}
                                  <div className="text-right">
                                    <p className="text-sm font-medium text-gray-900 
                                      dark:text-white">
                                      {format(new Date(log.createdAt), 'dd MMM yyyy', { locale: id })}
                                    </p>
                                    <p className="text-xs text-indigo-600 dark:text-indigo-400">
                                      {format(new Date(log.createdAt), 'HH:mm', { locale: id })}
                                    </p>
                                  </div>
                                </div>

                                {/* Relative Time */}
                                <div className="flex items-center mt-2 text-xs text-gray-500">
                                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" 
                                    viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" 
                                      strokeWidth={2} 
                                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  {formatDistanceToNow(new Date(log.createdAt), 
                                    { addSuffix: true, locale: id })}
                                </div>

                                {/* Note */}
                                {log.note && (
                                  <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800/50 
                                    rounded-lg border border-gray-200 dark:border-gray-600">
                                    <div className="flex items-start space-x-2">
                                      <svg className="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0" 
                                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" 
                                          strokeWidth={2} 
                                          d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                                      </svg>
                                      <p className="text-sm text-gray-600 dark:text-gray-300">
                                        {log.note}
                                      </p>
                                    </div>
                                  </div>
                                )}

                                {/* Creator & Location */}
                                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                                  {log.creator && (
                                    <div className="flex items-center space-x-1 text-gray-500">
                                      <div className="w-5 h-5 rounded-full bg-gradient-to-r 
                                        from-indigo-500 to-purple-500 flex items-center 
                                        justify-center text-white font-medium">
                                        {log.creator.name.charAt(0).toUpperCase()}
                                      </div>
                                      <span>{log.creator.name}</span>
                                    </div>
                                  )}
                                  {log.location && (
                                    <div className="flex items-center space-x-1 text-gray-500">
                                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" 
                                        viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" 
                                          strokeWidth={2} 
                                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" 
                                          strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                      </svg>
                                      <span className="truncate max-w-[150px]">{log.location}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'proof' && (
              <motion.div
                key="proof"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                    flex items-center justify-center mr-2">
                    📸
                  </span>
                  Bukti Pengiriman
                </h2>

                {proof ? (
                  <div className="space-y-4">
                    <div className="relative group">
                      <img
                        src={proof.imageUrl}
                        alt="Bukti Pengiriman"
                        className="w-full rounded-xl cursor-pointer 
                          transition-transform group-hover:scale-105"
                        onClick={() => setSelectedImage(proof.imageUrl)}
                      />
                      <button
                        onClick={() => setSelectedImage(proof.imageUrl)}
                        className="absolute inset-0 bg-black/50 
                          opacity-0 group-hover:opacity-100 
                          transition-opacity rounded-xl flex items-center 
                          justify-center"
                      >
                        <span className="text-white">Klik untuk zoom</span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between 
                      text-sm text-gray-500">
                      <span>Diupload: {format(new Date(proof.createdAt), 'dd MMM yyyy HH:mm', { locale: id })}</span>
                      {proof.note && (
                        <span className="text-gray-600">{proof.note}</span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-gray-500">
                      Belum ada bukti pengiriman
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'cost' && (
              <motion.div
                key="cost"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                    flex items-center justify-center mr-2">
                    💰
                  </span>
                  Rincian Biaya
                </h2>

                {delivery.costBreakdown ? (
                  <div className="space-y-4">
                    <div className="bg-gray-50 dark:bg-gray-700/50 
                      rounded-xl p-4 space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Biaya Dasar</span>
                        <span className="font-medium">
                          Rp {delivery.costBreakdown.baseCost.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Biaya Berat</span>
                        <span className="font-medium">
                          Rp {delivery.costBreakdown.weightCost.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Biaya Jarak</span>
                        <span className="font-medium">
                          Rp {delivery.costBreakdown.distanceCost.toLocaleString('id-ID')}
                        </span>
                      </div>
                      {delivery.costBreakdown.insuranceCost > 0 && (
                        <div className="flex justify-between">
                          <span className="text-gray-600">Asuransi</span>
                          <span className="font-medium">
                            Rp {delivery.costBreakdown.insuranceCost.toLocaleString('id-ID')}
                          </span>
                        </div>
                      )}
                      {delivery.costBreakdown.discount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Diskon</span>
                          <span>
                            -Rp {delivery.costBreakdown.discount.toLocaleString('id-ID')}
                          </span>
                        </div>
                      )}
                      <div className="border-t border-gray-300 pt-3 mt-3">
                        <div className="flex justify-between font-bold">
                          <span>Total</span>
                          <span className="text-indigo-600">
                            Rp {delivery.costBreakdown.total.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {delivery.paymentMethod && (
                      <div className="flex items-center justify-between 
                        bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
                        <span className="text-gray-600">Metode Pembayaran</span>
                        <span className="font-medium">{delivery.paymentMethod}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">
                    Tidak ada rincian biaya
                  </p>
                )}
              </motion.div>
            )}

            {activeTab === 'issues' && (
              <motion.div
                key="issues"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-red-100 rounded-lg 
                    flex items-center justify-center mr-2">
                    ⚠️
                  </span>
                  Masalah Pengiriman
                </h2>

                {delivery.issues && delivery.issues.length > 0 ? (
                  <div className="space-y-4">
                    {delivery.issues.map((issue) => (
                      <div 
                        key={issue.id}
                        className="border border-gray-200 dark:border-gray-600 
                          rounded-xl p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <span className={`px-2 py-1 rounded-lg text-xs font-medium
                              ${issue.status === 'OPEN' ? 'bg-red-100 text-red-800' : 
                                issue.status === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800' :
                                issue.status === 'RESOLVED' ? 'bg-green-100 text-green-800' :
                                'bg-gray-100 text-gray-800'}`}>
                              {issue.status === 'OPEN' ? 'Terbuka' :
                               issue.status === 'IN_PROGRESS' ? 'Diproses' :
                               issue.status === 'RESOLVED' ? 'Teratasi' : 'Ditolak'}
                            </span>
                            <span className="text-sm font-medium">
                              {issue.issueType === 'ADDRESS_WRONG' ? 'Alamat Salah' :
                               issue.issueType === 'RECIPIENT_NOT_FOUND' ? 'Penerima Tidak Ditemukan' :
                               issue.issueType === 'DAMAGED' ? 'Barang Rusak' :
                               issue.issueType === 'LOST' ? 'Barang Hilang' :
                               issue.issueType === 'DELAYED' ? 'Terlambat' :
                               issue.issueType === 'REFUSED' ? 'Ditolak' :
                               issue.issueType === 'OTHER' ? 'Lainnya' : issue.issueType}
                            </span>
                          </div>
                          <span className="text-xs text-gray-500">
                            {format(new Date(issue.createdAt), 'dd MMM yyyy HH:mm', { locale: id })}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {issue.description}
                        </p>

                        {issue.evidenceUrl && (
                          <div className="mt-2">
                            <img 
                              src={issue.evidenceUrl} 
                              alt="Bukti Masalah" 
                              className="max-w-xs rounded-lg cursor-pointer 
                                hover:scale-105 transition-transform"
                              onClick={() => setSelectedImage(issue.evidenceUrl || null)}
                            />
                          </div>
                        )}

                        <div className="text-xs text-gray-500">
                          <p>Dilaporkan oleh: {issue.reporter?.name}</p>
                          {issue.resolver && (
                            <p>Ditangani oleh: {issue.resolver.name}</p>
                          )}
                          {issue.resolution && (
                            <p className="mt-2 text-green-600">
                              Resolusi: {issue.resolution}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-gray-500">
                      Tidak ada masalah yang dilaporkan
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'rating' && (
              <motion.div
                key="rating"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white mb-4 flex items-center">
                  <span className="w-8 h-8 bg-yellow-100 rounded-lg 
                    flex items-center justify-center mr-2">
                    ⭐
                  </span>
                  Rating Pelanggan
                </h2>

                {delivery.rating ? (
                  <div className="space-y-6">
                    <div className="flex items-center justify-center space-x-4">
                      <div className="text-5xl font-bold text-yellow-500">
                        {delivery.rating.rating}
                      </div>
                      <div className="flex flex-col">
                        <div className="flex space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <svg 
                              key={star}
                              className={`w-6 h-6 ${
                                star <= delivery.rating!.rating 
                                  ? 'text-yellow-400' 
                                  : 'text-gray-300'
                              }`}
                              fill="currentColor" 
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">
                          dari 5 bintang
                        </span>
                      </div>
                    </div>

                    {delivery.rating.note && (
                      <div className="bg-gray-50 dark:bg-gray-700/50 
                        rounded-xl p-4">
                        <h3 className="text-sm font-medium text-gray-500 mb-2">
                          Ulasan Pelanggan
                        </h3>
                        <p className="text-gray-700 dark:text-gray-300 italic">
                          "{delivery.rating.note}"
                        </p>
                      </div>
                    )}

                    <div className="text-center text-sm text-gray-500">
                      Diberikan pada: {format(new Date(delivery.rating.createdAt), 
                        'dd MMMM yyyy HH:mm', { locale: id })}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                    </svg>
                    <p className="text-gray-500">
                      Belum ada rating dari pelanggan
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column - Sidebar */}
        <div className="space-y-6">
          {/* Courier Info */}
          {delivery.courier && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
            >
              <h2 className="text-lg font-semibold text-gray-800 
                dark:text-white mb-4 flex items-center">
                <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                  flex items-center justify-center mr-2">
                  🚚
                </span>
                Informasi Kurir
              </h2>

              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r 
                    from-indigo-500 to-purple-600 flex items-center 
                    justify-center text-white font-bold text-lg">
                    {delivery.courier.profile?.profilePhoto ? (
                      <img
                        src={delivery.courier.profile.profilePhoto}
                        alt={delivery.courier.user.name}
                        className="w-full h-full rounded-xl object-cover"
                      />
                    ) : (
                      <img
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(delivery.courier.user.name)}&backgroundColor=6366f1,8b5cf6,a855f7&backgroundType=gradientLinear`}
                        alt={delivery.courier.user.name}
                        className="w-full h-full rounded-xl"
                      />
                    )}
                  </div>
                  <div>
                    <p className="text-base font-medium text-gray-900 
                      dark:text-white">
                      {delivery.courier.user.name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {delivery.courier.vehicleType}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-gray-50 dark:bg-gray-700/50 
                    rounded-lg p-3">
                    <p className="text-xs text-gray-500">Plat Nomor</p>
                    <p className="text-sm font-medium">
                      {delivery.courier.licensePlate}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 
                    rounded-lg p-3">
                    <p className="text-xs text-gray-500">No. HP</p>
                    <p className="text-sm font-medium">
                      {delivery.courier.phone}
                    </p>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={handleContactCourier}
                    className="flex-1 px-3 py-2 bg-green-600 text-white 
                      rounded-lg hover:bg-green-700 transition-colors 
                      text-sm flex items-center justify-center space-x-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    <span>Chat</span>
                  </button>
                  <button
                    onClick={handleTrackCourier}
                    className="flex-1 px-3 py-2 bg-indigo-600 text-white 
                      rounded-lg hover:bg-indigo-700 transition-colors 
                      text-sm flex items-center justify-center space-x-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Track</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
          >
            <h2 className="text-lg font-semibold text-gray-800 
              dark:text-white mb-4">
              Quick Actions
            </h2>

            <div className="space-y-2">
              <button
                onClick={() => window.print()}
                className="w-full flex items-center space-x-3 px-4 py-3 
                  text-gray-700 hover:bg-gray-100 rounded-xl 
                  transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" 
                  stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" 
                    strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                </svg>
                <span>Cetak Detail</span>
              </button>

              <button
                onClick={() => {
                  const url = window.location.href
                  navigator.clipboard.writeText(url)
                  alert('Link disalin ke clipboard')
                }}
                className="w-full flex items-center space-x-3 px-4 py-3 
                  text-gray-700 hover:bg-gray-100 rounded-xl 
                  transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" 
                  stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" 
                    strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                </svg>
                <span>Salin Link</span>
              </button>

              <button
                onClick={() => {
                  // Download as PDF
                }}
                className="w-full flex items-center space-x-3 px-4 py-3 
                  text-gray-700 hover:bg-gray-100 rounded-xl 
                  transition-colors"
              >
                <svg className="w-5 h-5 text-gray-500" fill="none" 
                  stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" 
                    strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Download PDF</span>
              </button>
            </div>
          </motion.div>

          {/* Delivery Stats */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
          >
            <h2 className="text-lg font-semibold text-gray-800 
              dark:text-white mb-4">
              Statistik
            </h2>

            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-500">Umur Pengiriman</span>
                <span className="font-medium">
                  {formatDistanceToNow(new Date(delivery.createdAt), 
                    { locale: id })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Total Log</span>
                <span className="font-medium">{logs.length}</span>
              </div>
              {delivery.distance && (
                <div className="flex justify-between">
                  <span className="text-gray-500">Jarak Tempuh</span>
                  <span className="font-medium">{delivery.distance} km</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-500">Berat Total</span>
                <span className="font-medium">{delivery.weight} kg</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Assign Modal */}
      <AnimatePresence>
        {showAssignModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowAssignModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-lg w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r 
                    from-indigo-500 to-purple-600 flex items-center 
                    justify-center text-white font-bold text-lg">
                    #
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 
                      dark:text-white">
                      Assign Kurir
                    </h2>
                    <p className="text-sm text-gray-500">
                      {delivery.trackingCode}
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Pilih Kurir
                    </label>
                    <select
                      value={selectedCourierId}
                      onChange={(e) => setSelectedCourierId(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">-- Pilih Kurir --</option>
                      {couriers.map((courier) => (
                        <option key={courier.id} value={courier.id}>
                          {courier.user?.name} - {courier.vehicleType} 
                          {courier.licensePlate ? ` (${courier.licensePlate})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Catatan (opsional)
                    </label>
                    <textarea
                      value={updateNote}
                      onChange={(e) => setUpdateNote(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Tambahkan instruksi khusus untuk kurir..."
                    />
                  </div>

                  <div className="bg-blue-50 dark:bg-blue-900/20 
                    border border-blue-200 dark:border-blue-800 
                    rounded-xl p-4">
                    <div className="flex items-start space-x-2">
                      <svg className="w-5 h-5 text-blue-600 mt-0.5" 
                        fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" 
                          strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-sm text-blue-700 dark:text-blue-300">
                        Kurir akan menerima notifikasi dan dapat menerima 
                        atau menolak tugas ini.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setShowAssignModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg text-gray-700 
                      dark:text-gray-300 hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleAssignCourier}
                    disabled={!selectedCourierId || assigning}
                    className="flex-1 px-4 py-2 bg-gradient-to-r 
                      from-indigo-600 to-purple-600 text-white rounded-lg 
                      hover:from-indigo-700 hover:to-purple-700 
                      transition-all shadow-lg disabled:opacity-50 
                      disabled:cursor-not-allowed"
                  >
                    {assigning ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin h-5 w-5 mr-2" 
                          viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" 
                            r="10" stroke="currentColor" strokeWidth="4" 
                            fill="none" />
                          <path className="opacity-75" fill="currentColor" 
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Memuat...
                      </span>
                    ) : 'Assign'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Update Status Modal */}
      <AnimatePresence>
        {showUpdateStatusModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowUpdateStatusModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-lg w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 
                  dark:text-white mb-4">
                  Update Status Pengiriman
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Status Baru
                    </label>
                    <select
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">-- Pilih Status --</option>
                      <option value="DITUGASKAN">Ditugaskan</option>
                      <option value="DITERIMA">Diterima</option>
                      <option value="DALAM_PERJALANAN">Dalam Perjalanan</option>
                      <option value="TERKIRIM">Terkirim</option>
                      <option value="GAGAL">Gagal</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Catatan
                    </label>
                    <textarea
                      value={updateNote}
                      onChange={(e) => setUpdateNote(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Tambahkan catatan tentang update ini..."
                    />
                  </div>

                  {newStatus === 'GAGAL' && (
                    <div className="bg-red-50 dark:bg-red-900/20 
                      border border-red-200 dark:border-red-800 
                      rounded-xl p-4">
                      <div className="flex items-start space-x-2">
                        <svg className="w-5 h-5 text-red-600 mt-0.5" 
                          fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <p className="text-sm text-red-700 dark:text-red-300">
                          Menandai pengiriman sebagai gagal akan mengakhiri 
                          proses pengiriman. Pastikan untuk memberikan alasan 
                          yang jelas.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setShowUpdateStatusModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg text-gray-700 
                      dark:text-gray-300 hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleUpdateStatus}
                    disabled={!newStatus}
                    className="flex-1 px-4 py-2 bg-gradient-to-r 
                      from-indigo-600 to-purple-600 text-white rounded-lg 
                      hover:from-indigo-700 hover:to-purple-700 
                      transition-all shadow-lg disabled:opacity-50"
                  >
                    Update Status
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Map Modal */}
      <AnimatePresence>
        {showMap && delivery.courier?.currentLocation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowMap(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-4xl w-full h-[600px] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-gray-200 
                dark:border-gray-700 flex items-center justify-between">
                <h3 className="text-lg font-semibold">
                  Live Tracking - {delivery.courier.user.name}
                </h3>
                <button
                  onClick={() => setShowMap(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" 
                    viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <div className="p-4 h-[calc(100%-73px)]">
                <Map 
                  center={[
                    delivery.courier.currentLocation.lat,
                    delivery.courier.currentLocation.lng
                  ]}
                  markers={[
                    {
                      position: [
                        delivery.courier.currentLocation.lat,
                        delivery.courier.currentLocation.lng
                      ],
                      title: delivery.courier.user.name,
                      type: 'courier'
                    }
                  ]}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 flex items-center 
              justify-center z-[60] p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={selectedImage}
              alt="Zoomed"
              className="max-w-full max-h-full rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 p-2 bg-white/20 
                hover:bg-white/30 rounded-lg text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" 
                viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" 
                  strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}