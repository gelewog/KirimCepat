'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import useSWR from 'swr'
import StatusBadge from '@/components/ui/StatusBadge'
import { Delivery, Courier } from '@/types'
import * as XLSX from 'xlsx'
import { refreshSidebarCounts } from '@/hooks/useSidebarRefresh'
import { useTemporaryHighlight } from '@/hooks/useTemporaryHighlight'

interface DeliveryWithDetails {
  id: number
  trackingCode: string
  senderName: string
  senderPhone?: string
  receiverName: string
  receiverPhone: string
  destinationAddress: string
  itemType?: string
  weight: number
  status: string
  courierId?: number
  estimatedDeliveryAt?: string
  createdAt: string
  courier?: {
    id: number
    user: {
      name: string
      email: string
    }
    profile?: {
      profilePhoto?: string | null
    }
    vehicleType: string
    phone: string
  }
  items?: Array<{
    name: string
    quantity: number
    weight: number
  }>
  timeline?: Array<{
    status: string
    timestamp: string
    note?: string
    location?: string
  }>
  totalCost?: number
  estimatedDelivery?: string
  distance?: number
}

type FilterStatus = 'all' | 'MENUNGGU' | 'DITUGASKAN' | 'DITERIMA' | 'DALAM_PERJALANAN' | 'TERKIRIM' | 'GAGAL'
type SortField = 'trackingCode' | 'createdAt' | 'status' | 'receiverName' | 'totalCost'
type ViewMode = 'table' | 'grid' | 'kanban'

// Helper function for status colors
const getStatusColor = (status: string) => {
  const colors: Record<string, { bg: string; text: string }> = {
    MENUNGGU: { bg: 'bg-gray-100 text-gray-700', text: 'text-gray-700' },
    DITUGASKAN: { bg: 'bg-blue-100 text-blue-700', text: 'text-blue-700' },
    DITERIMA: { bg: 'bg-purple-100 text-purple-700', text: 'text-purple-700' },
    DALAM_PERJALANAN: { bg: 'bg-yellow-100 text-yellow-700', text: 'text-yellow-700' },
    TERKIRIM: { bg: 'bg-green-100 text-green-700', text: 'text-green-700' },
    GAGAL: { bg: 'bg-red-100 text-red-700', text: 'text-red-700' },
  }
  return colors[status] || { bg: 'bg-gray-100 text-gray-700', text: 'text-gray-700' }
}

// Helper function for modern status colors (new design)
const getModernStatusColor = (status: string) => {
  const colors: Record<string, { bg: string; badge: string }> = {
    MENUNGGU: { bg: 'bg-slate-100 dark:bg-slate-800', badge: 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300' },
    DITUGASKAN: { bg: 'bg-blue-100 dark:bg-blue-900/50', badge: 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300' },
    DITERIMA: { bg: 'bg-purple-100 dark:bg-purple-900/50', badge: 'bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300' },
    DALAM_PERJALANAN: { bg: 'bg-amber-100 dark:bg-amber-900/50', badge: 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300' },
    TERKIRIM: { bg: 'bg-emerald-100 dark:bg-emerald-900/50', badge: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300' },
    GAGAL: { bg: 'bg-red-100 dark:bg-red-900/50', badge: 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300' },
  }
  return colors[status] || { bg: 'bg-slate-100 dark:bg-slate-800', badge: 'bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-300' }
}

// Helper function for status icons
const getStatusIcon = (status: string) => {
  switch (status) {
    case 'MENUNGGU':
      return (
        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    case 'DITUGASKAN':
      return (
        <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      )
    case 'DITERIMA':
      return (
        <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
    case 'DALAM_PERJALANAN':
      return (
        <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v1a3 3 0 003 3v0a3 3 0 003-3v-1" />
        </svg>
      )
    case 'TERKIRIM':
      return (
        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      )
    case 'GAGAL':
      return (
        <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      )
    default:
      return (
        <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      )
  }
}

// Helper function for modern status icons (new design)
const getModernStatusIcon = (status: string) => {
  switch (status) {
    case 'MENUNGGU':
      return (
        <svg className="w-6 h-6 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      )
    case 'DITUGASKAN':
      return (
        <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 0 0-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 0 1 5.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 0 1 9.288 0M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
      )
    case 'DITERIMA':
      return (
        <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      )
    case 'DALAM_PERJALANAN':
      return (
        <svg className="w-6 h-6 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349m-16.5 11.65V9.35m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.016a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72L4.318 3.44A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72m-13.5 8.65h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .415.336.75.75.75Z" />
        </svg>
      )
    case 'TERKIRIM':
      return (
        <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      )
    case 'GAGAL':
      return (
        <svg className="w-6 h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
        </svg>
      )
    default:
      return (
        <svg className="w-6 h-6 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
      )
  }
}

// Helper function for progress percentage
const getStatusProgress = (status: string) => {
  const progress: Record<string, number> = {
    'MENUNGGU': 10,
    'DITUGASKAN': 30,
    'DITERIMA': 50,
    'DALAM_PERJALANAN': 70,
    'TERKIRIM': 100,
    'GAGAL': 100,
  }
  return progress[status] || 0
}

export default function DeliveriesPage() {
  const [deliveries, setDeliveries] = useState<DeliveryWithDetails[]>([])
  const [filteredDeliveries, setFilteredDeliveries] = useState<DeliveryWithDetails[]>([])
  const [couriers, setCouriers] = useState<Courier[]>([])
  const [loading, setLoading] = useState(true)
  const [exportLoading, setExportLoading] = useState(false)
  
  // Filter states
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all')
  const [filterDate, setFilterDate] = useState<'all' | 'today' | 'week' | 'month'>('all')
  const [filterCourier, setFilterCourier] = useState<string>('all')
  
  // Sorting states
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  
  // View state
  const [viewMode, setViewMode] = useState<ViewMode>('table')
  
  // Modal states
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showBulkModal, setShowBulkModal] = useState(false)
  const [showTimelineModal, setShowTimelineModal] = useState(false)
  
  // Selection states
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryWithDetails | null>(null)
  const [selectedCourierId, setSelectedCourierId] = useState('')
  const [selectedDeliveries, setSelectedDeliveries] = useState<number[]>([])
  const [assignNote, setAssignNote] = useState('')

  // Pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  
  // Fetch sidebar badge counts
  const { data: sidebarData } = useSWR(
    '/api/admin/sidebar/counts',
    (url) => fetch(url).then(res => res.json()),
    { refreshInterval: 0 }
  )

  // Use the temporary highlight hook
  const { highlightedIds: newDeliveryIds } = useTemporaryHighlight({
    sidebarData: sidebarData as any,
    items: deliveries,
    menuName: 'deliveries',
    itemsPerPage,
    getId: (delivery) => delivery.id,
    getCreatedAt: (delivery) => delivery.createdAt,
  })

  useEffect(() => {
    fetchDeliveries()
    fetchCouriers()
  }, [])

  useEffect(() => {
    filterAndSortDeliveries()
  }, [deliveries, search, filterStatus, filterDate, filterCourier, sortField, sortDirection])

  const fetchDeliveries = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/deliveries?includeDetails=true&includeTimeline=true')
      const data = await response.json()

      if (response.ok) {
        setDeliveries(data.deliveries || data)
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCouriers = async () => {
    try {
      const response = await fetch('/api/couriers?verified=true&available=true')
      const data = await response.json()
      if (response.ok) {
        setCouriers(data.couriers || [])
      }
    } catch (error) {
      console.error('Error fetching couriers:', error)
    }
  }

  const filterAndSortDeliveries = () => {
    let filtered = [...deliveries]

    // Apply search
    if (search) {
      filtered = filtered.filter(d => 
        d.trackingCode.toLowerCase().includes(search.toLowerCase()) ||
        d.senderName.toLowerCase().includes(search.toLowerCase()) ||
        d.receiverName.toLowerCase().includes(search.toLowerCase()) ||
        d.senderPhone?.includes(search) ||
        d.receiverPhone?.includes(search)
      )
    }

    // Apply status filter
    if (filterStatus !== 'all') {
      filtered = filtered.filter(d => d.status === filterStatus)
    }

    // Apply date filter
    if (filterDate !== 'all') {
      const now = new Date()
      const today = new Date(now.setHours(0, 0, 0, 0))
      const weekAgo = new Date(now.setDate(now.getDate() - 7))
      const monthAgo = new Date(now.setMonth(now.getMonth() - 1))

      filtered = filtered.filter(d => {
        const createdAt = new Date(d.createdAt)
        switch (filterDate) {
          case 'today':
            return createdAt >= today
          case 'week':
            return createdAt >= weekAgo
          case 'month':
            return createdAt >= monthAgo
          default:
            return true
        }
      })
    }

    // Apply courier filter
    if (filterCourier !== 'all') {
      filtered = filtered.filter(d => d.courier?.id.toString() === filterCourier)
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any = a[sortField]
      let bValue: any = b[sortField]

      if (sortField === 'createdAt') {
        aValue = new Date(a.createdAt).getTime()
        bValue = new Date(b.createdAt).getTime()
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

    setFilteredDeliveries(filtered)
  }

  const handleAssignClick = (delivery: DeliveryWithDetails) => {
    setSelectedDelivery(delivery)
    setSelectedCourierId('')
    setAssignNote('')
    setShowAssignModal(true)
  }

  const handleAssignCourier = async () => {
    if (!selectedDelivery || !selectedCourierId) return

    try {
      const response = await fetch(`/api/deliveries/${selectedDelivery.id}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          courierId: selectedCourierId,
          note: assignNote 
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setShowAssignModal(false)
        fetchDeliveries()
        refreshSidebarCounts()
      } else {
        alert(data.error || 'Gagal menugaskan kurir')
      }
    } catch (error) {
      console.error('Error assigning courier:', error)
      alert('Terjadi kesalahan')
    }
  }

  const handleBulkAssign = async () => {
    if (selectedDeliveries.length === 0 || !selectedCourierId) return

    try {
      const response = await fetch('/api/deliveries/bulk-assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          deliveryIds: selectedDeliveries,
          courierId: selectedCourierId,
          note: assignNote 
        }),
      })

      if (response.ok) {
        setShowBulkModal(false)
        setSelectedDeliveries([])
        fetchDeliveries()
        refreshSidebarCounts()
      }
    } catch (error) {
      console.error('Error bulk assigning:', error)
    }
  }

  const handleViewTimeline = (delivery: DeliveryWithDetails) => {
    setSelectedDelivery(delivery)
    setShowTimelineModal(true)
  }

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const getStatusCount = (status: string) => {
    return deliveries.filter(d => d.status === status).length
  }

  const exportToExcel = () => {
    setExportLoading(true)
    try {
      const worksheet = XLSX.utils.json_to_sheet(
        filteredDeliveries.map(d => ({
          'Tracking Code': d.trackingCode,
          'Sender': d.senderName,
          'Sender Phone': d.senderPhone,
          'Receiver': d.receiverName,
          'Receiver Phone': d.receiverPhone,
          'Destination': d.destinationAddress,
          'Courier': d.courier?.user?.name || '-',
          'Status': d.status,
          'Created At': format(new Date(d.createdAt), 'dd/MM/yyyy HH:mm'),
          'Total Cost': d.totalCost || 0,
          'Estimated Delivery': d.estimatedDelivery ? format(new Date(d.estimatedDelivery), 'dd/MM/yyyy') : '-',
        }))
      )
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Deliveries')
      XLSX.writeFile(workbook, `deliveries-${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
    } catch (error) {
      console.error('Error exporting:', error)
    } finally {
      setExportLoading(false)
    }
  }

  // Pagination
  const paginatedDeliveries = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage
    return filteredDeliveries.slice(start, start + itemsPerPage)
  }, [filteredDeliveries, currentPage, itemsPerPage])

  const totalPages = Math.ceil(filteredDeliveries.length / itemsPerPage)

  // Status counts for quick filters
  const statusCounts = {
    all: deliveries.length,
    MENUNGGU: getStatusCount('MENUNGGU'),
    DITUGASKAN: getStatusCount('DITUGASKAN'),
    DITERIMA: getStatusCount('DITERIMA'),
    DALAM_PERJALANAN: getStatusCount('DALAM_PERJALANAN'),
    TERKIRIM: getStatusCount('TERKIRIM'),
    GAGAL: getStatusCount('GAGAL'),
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
            Daftar Pengiriman
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Kelola dan pantau semua pengiriman
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {/* Export Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={exportToExcel}
            disabled={exportLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 
              hover:bg-green-700 text-white rounded-xl transition-all 
              disabled:opacity-50 shadow-lg hover:shadow-xl"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Export</span>
          </motion.button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-white dark:bg-gray-800 
            rounded-xl shadow-lg p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'table' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'grid' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-lg transition-all ${
                viewMode === 'kanban' 
                  ? 'bg-indigo-600 text-white' 
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
            </button>
          </div>

          {/* Create Button */}
          <Link
            href="/admin/deliveries/create"
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
              from-indigo-600 to-purple-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 4v16m8-8H4" />
            </svg>
            <span>Buat Baru</span>
          </Link>
        </div>
      </div>

      {/* Quick Status Filters */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${filterStatus === 'all'
              ? 'bg-indigo-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
        >
          Semua ({statusCounts.all})
        </button>
        <button
          onClick={() => setFilterStatus('MENUNGGU')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${filterStatus === 'MENUNGGU'
              ? 'bg-gray-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
        >
          ⏳ Menunggu ({statusCounts.MENUNGGU})
        </button>
        <button
          onClick={() => setFilterStatus('DITUGASKAN')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${filterStatus === 'DITUGASKAN'
              ? 'bg-blue-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
        >
          📋 Ditugaskan ({statusCounts.DITUGASKAN})
        </button>
        <button
          onClick={() => setFilterStatus('DITERIMA')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${filterStatus === 'DITERIMA'
              ? 'bg-purple-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
        >
          ✅ Diterima ({statusCounts.DITERIMA})
        </button>
        <button
          onClick={() => setFilterStatus('DALAM_PERJALANAN')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${filterStatus === 'DALAM_PERJALANAN'
              ? 'bg-yellow-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
        >
          🚚 Dalam Perjalanan ({statusCounts.DALAM_PERJALANAN})
        </button>
        <button
          onClick={() => setFilterStatus('TERKIRIM')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${filterStatus === 'TERKIRIM'
              ? 'bg-green-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
        >
          🎉 Terkirim ({statusCounts.TERKIRIM})
        </button>
        <button
          onClick={() => setFilterStatus('GAGAL')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
            ${filterStatus === 'GAGAL'
              ? 'bg-red-600 text-white shadow-lg'
              : 'bg-white text-gray-700 hover:bg-gray-100 shadow'
            }`}
        >
          ❌ Gagal ({statusCounts.GAGAL})
        </button>
      </div>

      {/* Advanced Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 
              dark:text-gray-300 mb-2">
              Cari Pengiriman
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Kode tracking, nama pengirim/penerima, no. HP..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 
                  dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                  text-gray-900 dark:text-white focus:ring-2 
                  focus:ring-indigo-500 focus:border-transparent"
              />
              <svg className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Date Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 
              dark:text-gray-300 mb-2">
              Periode
            </label>
            <select
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value as any)}
              className="w-full px-4 py-3 border border-gray-300 
                dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">Semua Waktu</option>
              <option value="today">Hari Ini</option>
              <option value="week">Minggu Ini</option>
              <option value="month">Bulan Ini</option>
            </select>
          </div>

          {/* Courier Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 
              dark:text-gray-300 mb-2">
              Kurir
            </label>
            <select
              value={filterCourier}
              onChange={(e) => setFilterCourier(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 
                dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">Semua Kurir</option>
              {couriers.map(courier => (
                <option key={courier.id} value={courier.id}>
                  {courier.user?.name} ({courier.vehicleType})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filters */}
        {(search || filterStatus !== 'all' || filterDate !== 'all' || filterCourier !== 'all') && (
          <div className="flex items-center space-x-2 mt-4 pt-4 
            border-t border-gray-200 dark:border-gray-700">
            <span className="text-sm text-gray-500">Filter aktif:</span>
            {filterStatus !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-800 
                rounded-full text-sm flex items-center">
                Status: {filterStatus}
                <button onClick={() => setFilterStatus('all')} className="ml-2">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
            {filterDate !== 'all' && (
              <span className="px-3 py-1 bg-indigo-100 text-indigo-800 
                rounded-full text-sm flex items-center">
                Periode: {filterDate}
                <button onClick={() => setFilterDate('all')} className="ml-2">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            )}
          </div>
        )}
      </motion.div>

      {/* Bulk Actions */}
      {selectedDeliveries.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-indigo-50 dark:bg-indigo-900/20 
            border border-indigo-200 dark:border-indigo-800 
            rounded-xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-indigo-800 
              dark:text-indigo-200">
              {selectedDeliveries.length} pengiriman dipilih
            </span>
            <button
              onClick={() => setSelectedDeliveries([])}
              className="text-sm text-indigo-600 hover:text-indigo-700"
            >
              Batalkan
            </button>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowBulkModal(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg 
                hover:bg-indigo-700 transition-colors"
            >
              Assign Kurir
            </button>
            <button
              onClick={() => {
                // Bulk export
                const selectedData = deliveries.filter(d => 
                  selectedDeliveries.includes(d.id)
                )
                // Export logic here
              }}
              className="px-4 py-2 bg-white text-indigo-600 border 
                border-indigo-600 rounded-lg hover:bg-indigo-50 
                transition-colors"
            >
              Export Terpilih
            </button>
          </div>
        </motion.div>
      )}

      {/* Main Content - Table View */}
      {viewMode === 'table' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
        >
          {filteredDeliveries.length === 0 ? (
            <div className="p-12 text-center">
              <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <p className="text-gray-500">Tidak ada pengiriman</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <th className="px-6 py-4 w-10">
                        <input
                          type="checkbox"
                          checked={selectedDeliveries.length === paginatedDeliveries.length}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedDeliveries(paginatedDeliveries.map(d => d.id))
                            } else {
                              setSelectedDeliveries([])
                            }
                          }}
                          className="w-4 h-4 text-indigo-600 rounded 
                            border-gray-300 focus:ring-indigo-500"
                        />
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium 
                          text-gray-500 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('trackingCode')}
                      >
                        <div className="flex items-center space-x-1">
                          <span>Tracking</span>
                          {sortField === 'trackingCode' && (
                            <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium 
                        text-gray-500 uppercase tracking-wider">
                        Pengirim → Penerima
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium 
                        text-gray-500 uppercase tracking-wider">
                        Kurir
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium 
                          text-gray-500 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('status')}
                      >
                        <div className="flex items-center space-x-1">
                          <span>Status</span>
                          {sortField === 'status' && (
                            <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                          )}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium 
                          text-gray-500 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('createdAt')}
                      >
                        <div className="flex items-center space-x-1">
                          <span>Dibuat</span>
                          {sortField === 'createdAt' && (
                            <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                          )}
                        </div>
                      </th>
                      <th 
                        className="px-6 py-4 text-left text-xs font-medium 
                          text-gray-500 uppercase tracking-wider cursor-pointer"
                        onClick={() => handleSort('totalCost')}
                      >
                        <div className="flex items-center space-x-1">
                          <span>Biaya</span>
                          {sortField === 'totalCost' && (
                            <span>{sortDirection === 'asc' ? '↑' : '↓'}</span>
                          )}
                        </div>
                      </th>
                      <th className="px-6 py-4 text-right text-xs font-medium 
                        text-gray-500 uppercase tracking-wider">
                        Aksi
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {paginatedDeliveries.map((delivery, index) => (
                      <motion.tr
                        key={delivery.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                        className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 
                          transition-all duration-500 cursor-pointer ${
                            newDeliveryIds.has(delivery.id) 
                              ? 'bg-primary-50/80 dark:bg-primary-900/30' 
                              : ''
                          }`}
                      >
                        <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedDeliveries.includes(delivery.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedDeliveries([...selectedDeliveries, delivery.id])
                              } else {
                                setSelectedDeliveries(selectedDeliveries.filter(id => id !== delivery.id))
                              }
                            }}
                            className="w-4 h-4 text-indigo-600 rounded 
                              border-gray-300 focus:ring-indigo-500"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-2 h-2 rounded-full 
                              bg-indigo-500 mr-2"></div>
                            <span className="text-sm font-medium text-indigo-600">
                              #{delivery.trackingCode}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 dark:text-white">
                            {delivery.senderName}
                          </div>
                          <div className="text-xs text-gray-500 flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" 
                                strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                            {delivery.receiverName}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {delivery.courier ? (
                            <div className="flex items-center">
                              {delivery.courier.profile?.profilePhoto ? (
                                <img
                                  src={delivery.courier.profile.profilePhoto}
                                  alt={delivery.courier.user.name}
                                  className="w-8 h-8 rounded-full object-cover mr-2"
                                />
                              ) : (
                                <img
                                  src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(delivery.courier.user.name)}&backgroundColor=6366f1,8b5cf6,a855f7&backgroundType=gradientLinear`}
                                  alt={delivery.courier.user.name}
                                  className="w-8 h-8 rounded-full mr-2"
                                />
                              )}
                              <div>
                                <p className="text-sm font-medium text-gray-900 
                                  dark:text-white">
                                  {delivery.courier.user.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {delivery.courier.vehicleType}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <button
                              onClick={() => handleAssignClick(delivery)}
                              className="px-3 py-1 bg-indigo-100 text-indigo-700 
                                rounded-lg text-sm font-medium hover:bg-indigo-200 
                                transition-colors"
                            >
                              + Assign
                            </button>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={delivery.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="text-sm text-gray-900 dark:text-white">
                            {format(new Date(delivery.createdAt), 'dd MMM yyyy')}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDistanceToNow(new Date(delivery.createdAt), 
                              { addSuffix: true, locale: id })}
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <p className="text-sm font-semibold text-gray-900 
                            dark:text-white">
                            Rp {(delivery.totalCost || 0).toLocaleString('id-ID')}
                          </p>
                          {delivery.estimatedDelivery && (
                            <p className="text-xs text-gray-500">
                              Est: {format(new Date(delivery.estimatedDelivery), 'dd MMM')}
                            </p>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleViewTimeline(delivery)}
                              className="p-2 text-gray-600 hover:bg-gray-100 
                                rounded-lg transition-colors"
                              title="Timeline"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                              </svg>
                            </button>
                            <Link
                              href={`/admin/deliveries/${delivery.id}`}
                              className="p-2 text-indigo-600 hover:bg-indigo-50 
                                rounded-lg transition-colors"
                              title="Detail"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" 
                                  strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </Link>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 
                  dark:border-gray-700 flex items-center justify-between">
                  <p className="text-sm text-gray-500">
                    Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredDeliveries.length)} dari {filteredDeliveries.length} pengiriman
                  </p>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-2 border border-gray-300 rounded-lg 
                        disabled:opacity-50 disabled:cursor-not-allowed
                        hover:bg-gray-50 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" 
                          strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum = currentPage
                      if (currentPage <= 3) {
                        pageNum = i + 1
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i
                      } else {
                        pageNum = currentPage - 2 + i
                      }
                      if (pageNum > 0 && pageNum <= totalPages) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 rounded-lg transition-colors
                              ${currentPage === pageNum
                                ? 'bg-indigo-600 text-white'
                                : 'hover:bg-gray-100 text-gray-700'
                              }`}
                          >
                            {pageNum}
                          </button>
                        )
                      }
                      return null
                    })}
                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 border border-gray-300 rounded-lg 
                        disabled:opacity-50 disabled:cursor-not-allowed
                        hover:bg-gray-50 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" 
                          strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>
      )}

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDeliveries.map((delivery, index) => (
            <motion.div
              key={delivery.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ y: -4 }}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg 
                p-6 hover:shadow-xl transition-all cursor-pointer"
              onClick={() => {
                setSelectedDelivery(delivery)
                setShowDetailModal(true)
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r 
                    from-indigo-500 to-purple-600 flex items-center 
                    justify-center text-white font-bold text-lg">
                    {delivery.trackingCode.slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-indigo-600">
                      #{delivery.trackingCode}
                    </p>
                    <StatusBadge status={delivery.status} />
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={selectedDeliveries.includes(delivery.id)}
                  onChange={(e) => {
                    e.stopPropagation()
                    if (e.target.checked) {
                      setSelectedDeliveries([...selectedDeliveries, delivery.id])
                    } else {
                      setSelectedDeliveries(selectedDeliveries.filter(id => id !== delivery.id))
                    }
                  }}
                  className="w-4 h-4 text-indigo-600 rounded 
                    border-gray-300 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-start space-x-2">
                  <svg className="w-4 h-4 text-gray-400 mt-0.5" 
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <div className="flex-1 text-sm">
                    <p className="text-gray-900 dark:text-white font-medium">
                      {delivery.senderName}
                    </p>
                    <p className="text-gray-500 text-xs">{delivery.senderPhone}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <svg className="w-4 h-4 text-gray-400 mt-0.5" 
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                  <div className="flex-1 text-sm">
                    <p className="text-gray-900 dark:text-white font-medium">
                      {delivery.receiverName}
                    </p>
                    <p className="text-gray-500 text-xs">{delivery.receiverPhone}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-2">
                  <svg className="w-4 h-4 text-gray-400 mt-0.5" 
                    fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <p className="flex-1 text-sm text-gray-600 dark:text-gray-300 truncate">
                    {delivery.destinationAddress}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 
                border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-2">
                  <p className="text-xs text-gray-500">Kurir</p>
                  {delivery.courier ? (
                    <div className="flex items-center">
                      {delivery.courier.profile?.profilePhoto ? (
                        <img
                          src={delivery.courier.profile.profilePhoto}
                          alt={delivery.courier.user.name}
                          className="w-6 h-6 rounded-full object-cover mr-1"
                        />
                      ) : (
                        <img
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(delivery.courier.user.name)}&backgroundColor=6366f1,8b5cf6,a855f7&backgroundType=gradientLinear`}
                          alt={delivery.courier.user.name}
                          className="w-6 h-6 rounded-full mr-1"
                        />
                      )}
                      <p className="text-sm font-medium text-gray-900 
                        dark:text-white">
                        {delivery.courier.user.name}
                      </p>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        handleAssignClick(delivery)
                      }}
                      className="text-sm text-indigo-600 hover:text-indigo-700 
                        font-medium"
                    >
                      + Assign
                    </button>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">Biaya</p>
                  <p className="text-sm font-semibold text-gray-900 
                    dark:text-white">
                    Rp {(delivery.totalCost || 0).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Kanban View */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {['MENUNGGU', 'DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN', 'TERKIRIM', 'GAGAL'].map(status => (
            <div key={status} className="bg-gray-50 dark:bg-gray-800/50 
              rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700 dark:text-gray-300">
                  {status}
                </h3>
                <span className="px-2 py-1 bg-white dark:bg-gray-700 
                  rounded-lg text-xs font-medium">
                  {deliveries.filter(d => d.status === status).length}
                </span>
              </div>
              <div className="space-y-3">
                {deliveries
                  .filter(d => d.status === status)
                  .slice(0, 5)
                  .map(delivery => (
                    <motion.div
                      key={delivery.id}
                      whileHover={{ scale: 1.02 }}
                      className="bg-white dark:bg-gray-800 rounded-lg 
                        p-3 shadow-sm cursor-pointer"
                      onClick={() => {
                        setSelectedDelivery(delivery)
                        setShowDetailModal(true)
                      }}
                    >
                      <p className="text-xs font-medium text-indigo-600 mb-1">
                        #{delivery.trackingCode}
                      </p>
                      <p className="text-sm font-medium text-gray-900 
                        dark:text-white truncate">
                        {delivery.receiverName}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {delivery.destinationAddress}
                      </p>
                    </motion.div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Assign Modal */}
      <AnimatePresence>
        {showAssignModal && selectedDelivery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white backdrop-blur-sm flex 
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
                    #{selectedDelivery.trackingCode.slice(0, 2)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 
                      dark:text-white">
                      Assign Kurir
                    </h2>
                    <p className="text-sm text-gray-500">
                      {selectedDelivery.trackingCode} - {selectedDelivery.receiverName}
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
                      {couriers.map(courier => (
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
                      value={assignNote}
                      onChange={(e) => setAssignNote(e.target.value)}
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Tambahkan catatan untuk kurir..."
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
                    disabled={!selectedCourierId}
                    className="flex-1 px-4 py-2 bg-gradient-to-r 
                      from-indigo-600 to-purple-600 text-white rounded-lg 
                      hover:from-indigo-700 hover:to-purple-700 
                      transition-all shadow-lg disabled:opacity-50 
                      disabled:cursor-not-allowed"
                  >
                    Assign
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Timeline Modal */}
      <AnimatePresence>
        {showTimelineModal && selectedDelivery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowTimelineModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl shadow-2xl 
                max-w-2xl w-full max-h-[85vh] overflow-hidden flex flex-col 
                border border-white/20 dark:border-slate-700/50 transition-all duration-300 hover:shadow-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header Modern dengan Efek Glass */}
              <div className="relative bg-gradient-to-r from-indigo-600/90 to-purple-600/90 
                dark:from-indigo-500/90 dark:to-purple-500/90 p-7 overflow-hidden">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full blur-2xl -mb-10 -ml-10"></div>
                
                <div className="relative flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-white/30 backdrop-blur-md flex items-center justify-center shadow-xl ring-4 ring-white/20">
                      <svg className="w-7 h-7 text-white drop-shadow-md" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                      </svg>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">Tracking Pengiriman</h2>
                      <div className="flex items-center gap-2 text-indigo-100 text-sm">
                        <span className="opacity-90">Nomor resi</span>
                        <span className="font-mono font-semibold bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">#{selectedDelivery.trackingCode}</span>
                      </div>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowTimelineModal(false)} 
                    className="p-3 hover:bg-white/20 rounded-xl transition-all duration-200 group"
                  >
                    <svg className="w-5 h-5 text-white group-hover:rotate-90 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Progress Bar Modern */}
                <div className="relative mt-6">
                  <div className="flex items-center justify-between text-xs text-indigo-100/90 mb-3 px-1">
                    <span className="font-medium tracking-wide">Progress pengiriman</span>
                    <span className="font-semibold bg-white/30 px-3 py-1 rounded-full backdrop-blur-sm">
                      {getStatusProgress(selectedDelivery.status)}% · {selectedDelivery.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="h-3 bg-white/30 backdrop-blur-sm rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${getStatusProgress(selectedDelivery.status)}%` }}
                      transition={{ duration: 0.5, delay: 0.2 }}
                      className="h-full bg-gradient-to-r from-white via-indigo-50 to-white rounded-full shadow-inner"
                    />
                  </div>
                </div>
              </div>

              {/* Timeline Modern dengan Desain Elegan */}
              <div className="flex-1 overflow-y-auto p-7 scrollbar-thin scrollbar-thumb-slate-300 dark:scrollbar-thumb-slate-600">
                {selectedDelivery.timeline && selectedDelivery.timeline.length > 0 ? (
                  <div className="relative">
                    {/* Garis Vertikal dengan Gradient Halus - hanya antar item */}
                    <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-indigo-200 via-purple-200 to-transparent 
                      dark:from-indigo-800/50 dark:via-purple-800/50 dark:to-transparent rounded-full"></div>
                    
                    <div className="space-y-6">
                      {selectedDelivery.timeline
                        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
                        .map((event, index) => {
                          const isLast = index === selectedDelivery.timeline!.length - 1
                          const statusColors = getModernStatusColor(event.status)
                          
                          return (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 }}
                              className="relative flex items-start gap-5 group"
                            >
                              {/* Icon */}
                              <div className={`relative z-10 flex-shrink-0 w-12 h-12 rounded-2xl 
                                ${statusColors.bg} flex items-center justify-center shadow-md 
                                ring-4 ring-white dark:ring-slate-900 
                                transition-all group-hover:scale-105 group-hover:shadow-lg
                                ${isLast ? 'ring-indigo-200 dark:ring-indigo-800/50' : ''}
                                ${isLast && event.status === 'DALAM_PERJALANAN' ? 'animate-pulse' : ''}`}>
                                {getModernStatusIcon(event.status)}
                              </div>
                              
                              {/* Content Card */}
                              <div className={`flex-1 backdrop-blur-sm rounded-2xl p-5 border 
                                ${isLast 
                                  ? 'bg-gradient-to-br from-indigo-50/90 to-purple-50/90 dark:from-indigo-950/50 dark:to-purple-950/50 border-indigo-300 dark:border-indigo-700/50 shadow-lg' 
                                  : 'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200/60 dark:border-slate-700/60'
                                } 
                                transition-all group-hover:border-indigo-200 dark:group-hover:border-indigo-800/50`}>
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                  <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1.5 rounded-full text-xs font-semibold ${statusColors.badge}`}>
                                      {event.status.replace('_', ' ')}
                                    </span>
                                    {isLast && (
                                      <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                                        <span className="relative flex h-2 w-2">
                                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                        </span>
                                        Terkini
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-sm text-slate-400 dark:text-slate-500 font-mono">
                                    {format(new Date(event.timestamp), "HH:mm · dd MMM", { locale: id })}
                                  </span>
                                </div>
                                <p className="text-base font-semibold text-slate-800 dark:text-slate-200 mt-2">
                                  {event.note}
                                </p>
                              </div>
                            </motion.div>
                          )
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <svg className="w-10 h-10 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <p className="text-slate-800 dark:text-white font-medium">Belum ada timeline</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Timeline akan muncul setelah pengiriman diproses</p>
                  </div>
                )}
              </div>
              
              {/* Footer Modern dengan Info Alamat */}
              <div className="px-7 py-5 bg-gradient-to-r from-slate-50 to-slate-100/80 
                dark:from-slate-800/80 dark:to-slate-800/60 
                border-t border-slate-200/70 dark:border-slate-700/50 backdrop-blur-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
                    <div className="p-2.5 bg-white dark:bg-slate-700 rounded-xl shadow-sm">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">Alamat tujuan</p>
                      <p className="font-medium text-slate-800 dark:text-slate-200">{selectedDelivery.destinationAddress}</p>
                    </div>
                  </div>
                  <Link
                    href={`/admin/deliveries/${selectedDelivery.id}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 
                      bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl 
                      transition-all duration-200 shadow-md hover:shadow-lg group"
                  >
                    <span className="font-medium">Detail lengkap</span>
                    <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                    </svg>
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedDelivery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-white/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Detail Modal Content - Similar to delivery detail page */}
              <div className="p-6">
                {/* Header with tracking code and status */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">
                      {selectedDelivery.trackingCode.slice(0, 2)}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                        #{selectedDelivery.trackingCode}
                      </h2>
                      <p className="text-sm text-gray-500">
                        Dibuat {format(new Date(selectedDelivery.createdAt), 'dd MMMM yyyy', { locale: id })}
                      </p>
                    </div>
                  </div>
                  <StatusBadge status={selectedDelivery.status} />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Sender Info */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Informasi Pengirim</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="font-medium text-gray-900 dark:text-white">{selectedDelivery.senderName}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="text-gray-600 dark:text-gray-300">{selectedDelivery.senderPhone || '-'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Receiver Info */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Informasi Penerima</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                        <span className="font-medium text-gray-900 dark:text-white">{selectedDelivery.receiverName}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        <span className="text-gray-600 dark:text-gray-300">{selectedDelivery.receiverPhone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Destination */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 md:col-span-2">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Alamat Tujuan</h3>
                    <div className="flex items-start space-x-2">
                      <svg className="w-5 h-5 text-gray-400 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <span className="text-gray-900 dark:text-white">{selectedDelivery.destinationAddress}</span>
                    </div>
                  </div>

                  {/* Package Info */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Detail Paket</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Jenis Barang</span>
                        <span className="font-medium text-gray-900 dark:text-white">{selectedDelivery.itemType || '-'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Berat</span>
                        <span className="font-medium text-gray-900 dark:text-white">{selectedDelivery.weight} kg</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Total Biaya</span>
                        <span className="font-medium text-green-600">Rp {(selectedDelivery.totalCost || 0).toLocaleString('id-ID')}</span>
                      </div>
                    </div>
                  </div>

                  {/* Courier Info */}
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Informasi Kurir</h3>
                    {selectedDelivery.courier ? (
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          {selectedDelivery.courier.profile?.profilePhoto ? (
                            <img
                              src={selectedDelivery.courier.profile.profilePhoto}
                              alt={selectedDelivery.courier.user.name}
                              className="w-10 h-10 rounded-full object-cover"
                            />
                          ) : (
                            <img
                              src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedDelivery.courier.user.name)}&backgroundColor=6366f1,8b5cf6,a855f7&backgroundType=gradientLinear`}
                              alt={selectedDelivery.courier.user.name}
                              className="w-10 h-10 rounded-full"
                            />
                          )}
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{selectedDelivery.courier.user.name}</p>
                            <p className="text-sm text-gray-500">{selectedDelivery.courier.vehicleType}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-gray-500 mb-3">Belum ada kurir</p>
                        <button
                          onClick={() => {
                            setShowDetailModal(false)
                            handleAssignClick(selectedDelivery)
                          }}
                          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                        >
                          Assign Kurir
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Estimated Delivery */}
                  {selectedDelivery.estimatedDelivery && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 md:col-span-2">
                      <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Estimasi Pengiriman</h3>
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        <span className="text-gray-900 dark:text-white">
                          {format(new Date(selectedDelivery.estimatedDelivery), 'dd MMMM yyyy', { locale: id })}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                  >
                    Tutup
                  </button>
                  <Link
                    href={`/admin/deliveries/${selectedDelivery.id}`}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Lihat Detail Lengkap
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}