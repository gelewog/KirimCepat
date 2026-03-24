'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import useSWR from 'swr'
import { refreshSidebarCounts } from '@/hooks/useSidebarRefresh'
import { useTemporaryHighlight } from '@/hooks/useTemporaryHighlight'

interface DeliveryIssue {
  id: number
  deliveryId: number
  reporterId: number
  issueType: string
  description: string
  evidenceUrl: string | null
  severity: string | null
  priority: string | null
  status: string
  resolvedBy: number | null
  resolution: string | null
  resolvedAt: string | null
  createdAt: string
  updatedAt: string
  additionalNotes: string | null
  estimatedDelay: number | null
  reportedAt: string | null
  locationLat: number | null
  locationLng: number | null
  attachments: any | null
  delivery?: {
    id: number
    trackingCode: string
    receiverName: string
    destinationAddress: string
    status: string
  }
  reporter?: {
    id: number
    name: string
    email: string
  }
  resolver?: {
    id: number
    name: string
    email: string
  } | null
}

const ISSUE_TYPES = [
  { value: 'ACCIDENT', label: 'Kecelakaan', color: 'bg-red-100 text-red-800' },
  { value: 'TRAFFIC_JAM', label: 'Kemacetan', color: 'bg-orange-100 text-orange-800' },
  { value: 'VEHICLE_ISSUE', label: 'Kendala Kendaraan', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'RECIPIENT_NOT_AVAILABLE', label: 'Penerima Tidak Ada', color: 'bg-blue-100 text-blue-800' },
  { value: 'PACKAGE_DAMAGED', label: 'Paket Rusak', color: 'bg-purple-100 text-purple-800' },
  { value: 'WEATHER_ISSUE', label: 'Cuaca Buruk', color: 'bg-indigo-100 text-indigo-800' },
  { value: 'ROAD_CLOSURE', label: 'Jalan Tutup', color: 'bg-pink-100 text-pink-800' },
  { value: 'SECURITY_CONCERN', label: 'Keamanan', color: 'bg-rose-100 text-rose-800' },
  { value: 'ADDRESS_ISSUE', label: 'Alamat Bermasalah', color: 'bg-emerald-100 text-emerald-800' },
  { value: 'DELAYED_PICKUP', label: 'Pickup Tertunda', color: 'bg-cyan-100 text-cyan-800' },
  { value: 'CUSTOMER_REQUEST', label: 'Permintaan Khusus', color: 'bg-violet-100 text-violet-800' },
  { value: 'ADDRESS_WRONG', label: 'Alamat Salah', color: 'bg-red-100 text-red-800' },
  { value: 'RECIPIENT_NOT_FOUND', label: 'Penerima Tidak Ditemukan', color: 'bg-red-100 text-red-800' },
  { value: 'RECIPIENT_REFUSED', label: 'Penerima Menolak', color: 'bg-red-100 text-red-800' },
  { value: 'DAMAGED', label: 'Barang Rusak', color: 'bg-orange-100 text-orange-800' },
  { value: 'LOST', label: 'Barang Hilang', color: 'bg-red-100 text-red-800' },
  { value: 'DELAYED', label: 'Terlambat', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'WEATHER', label: 'Cuaca Buruk', color: 'bg-blue-100 text-blue-800' },
  { value: 'TRAFFIC', label: 'Macet/Lalu Lintas', color: 'bg-orange-100 text-orange-800' },
  { value: 'VEHICLE_BREAKDOWN', label: 'Kendaraan Rusak', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'OTHER', label: 'Lainnya', color: 'bg-gray-100 text-gray-800' }
]

const SEVERITY_TYPES = [
  { value: 'LOW', label: 'Rendah', color: 'bg-green-100 text-green-800' },
  { value: 'MEDIUM', label: 'Sedang', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'HIGH', label: 'Tinggi', color: 'bg-orange-100 text-orange-800' },
  { value: 'CRITICAL', label: 'Kritis', color: 'bg-red-100 text-red-800' }
]

const STATUS_TYPES = [
  { value: 'OPEN', label: 'Open', color: 'bg-red-100 text-red-800' },
  { value: 'IN_PROGRESS', label: 'Dalam Proses', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'RESOLVED', label: 'Selesai', color: 'bg-green-100 text-green-800' },
  { value: 'REJECTED', label: 'Ditolak', color: 'bg-gray-100 text-gray-800' }
]

export default function IssuesPage() {
  const [issues, setIssues] = useState<DeliveryIssue[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterIssueType, setFilterIssueType] = useState<string>('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const itemsPerPage = 10
  
  // Fetch sidebar badge counts
  const { data: sidebarData } = useSWR(
    '/api/admin/sidebar/counts',
    (url) => fetch(url).then(res => res.json()),
    { refreshInterval: 0 }
  )
  
  // Use the temporary highlight hook
  const { highlightedIds: newIssueIds } = useTemporaryHighlight({
    sidebarData: sidebarData as any,
    items: issues,
    menuName: 'issues',
    itemsPerPage,
    getId: (issue) => issue.id,
    getCreatedAt: (issue) => issue.createdAt,
  })
  
  // Modal states
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedIssue, setSelectedIssue] = useState<DeliveryIssue | null>(null)
  
  // Form states
  const [formData, setFormData] = useState({
    deliveryId: '',
    issueType: '',
    description: '',
    evidenceUrl: '',
    status: 'OPEN',
    resolution: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const [deliveries, setDeliveries] = useState<{id: number, trackingCode: string}[]>([])

  useEffect(() => {
    fetchIssues()
    fetchDeliveries()
  }, [currentPage, filterStatus, filterIssueType])

  const fetchIssues = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10'
      })
      
      if (filterStatus !== 'all') params.append('status', filterStatus)
      if (filterIssueType !== 'all') params.append('issueType', filterIssueType)
      if (search) params.append('search', search)

      const response = await fetch(`/api/admin/issues?${params}`)
      const data = await response.json()

      if (response.ok) {
        setIssues(data.issues || [])
        setTotalPages(data.pagination?.totalPages || 1)
        setTotal(data.pagination?.total || 0)
      }
    } catch (error) {
      console.error('Error fetching issues:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchDeliveries = async () => {
    try {
      const response = await fetch('/api/deliveries?limit=100')
      const data = await response.json()
      if (response.ok) {
        setDeliveries((data.deliveries || data).map((d: any) => ({ 
          id: d.id, 
          trackingCode: d.trackingCode 
        })))
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error)
    }
  }


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setCurrentPage(1)
    fetchIssues()
  }

  const handleAdd = async () => {
    setSubmitting(true)
    try {
      const response = await fetch('/api/admin/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setShowAddModal(false)
        setFormData({
          deliveryId: '',
          issueType: '',
          description: '',
          evidenceUrl: '',
          status: 'OPEN',
          resolution: ''
        })
        fetchIssues()
        refreshSidebarCounts()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal menambahkan issue')
      }
    } catch (error) {
      console.error('Error adding issue:', error)
      alert('Terjadi kesalahan')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async () => {
    if (!selectedIssue) return
    
    setSubmitting(true)
    try {
      const updateData: any = {
        issueType: formData.issueType,
        description: formData.description,
        evidenceUrl: formData.evidenceUrl || null,
        status: formData.status
      }

      if (formData.status === 'RESOLVED' || formData.status === 'REJECTED') {
        updateData.resolution = formData.resolution
      }

      const response = await fetch(`/api/admin/issues/${selectedIssue.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      })

      if (response.ok) {
        setShowEditModal(false)
        setSelectedIssue(null)
        setFormData({
          deliveryId: '',
          issueType: '',
          description: '',
          evidenceUrl: '',
          status: 'OPEN',
          resolution: ''
        })
        fetchIssues()
        refreshSidebarCounts()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal mengupdate issue')
      }
    } catch (error) {
      console.error('Error updating issue:', error)
      alert('Terjadi kesalahan')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedIssue) return
    
    setSubmitting(true)
    try {
      const response = await fetch(`/api/admin/issues/${selectedIssue.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        setShowDeleteModal(false)
        setSelectedIssue(null)
        fetchIssues()
        refreshSidebarCounts()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal menghapus issue')
      }
    } catch (error) {
      console.error('Error deleting issue:', error)
      alert('Terjadi kesalahan')
    } finally {
      setSubmitting(false)
    }
  }

  const openEditModal = (issue: DeliveryIssue) => {
    setSelectedIssue(issue)
    setFormData({
      deliveryId: issue.deliveryId.toString(),
      issueType: issue.issueType,
      description: issue.description,
      evidenceUrl: issue.evidenceUrl || '',
      status: issue.status,
      resolution: issue.resolution || ''
    })
    setShowEditModal(true)
  }

  const openDeleteModal = (issue: DeliveryIssue) => {
    setSelectedIssue(issue)
    setShowDeleteModal(true)
  }

  const openDetailModal = (issue: DeliveryIssue) => {
    setSelectedIssue(issue)
    setShowDetailModal(true)
  }

  const getIssueTypeInfo = (type: string) => {
    return ISSUE_TYPES.find(t => t.value === type) || { value: type, label: type, color: 'bg-gray-100 text-gray-800' }
  }

  const getSeverityBadge = (severity: string | null) => {
    if (!severity) return null
    const severityInfo = SEVERITY_TYPES.find(s => s.value === severity)
    return severityInfo ? (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${severityInfo.color}`}>
        {severityInfo.label}
      </span>
    ) : null
  }

  const getIssueTypeLabel = (type: string) => {
    return ISSUE_TYPES.find(t => t.value === type)?.label || type
  }

  const getStatusBadge = (status: string) => {
    const statusInfo = STATUS_TYPES.find(s => s.value === status)
    return statusInfo ? (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
        {statusInfo.label}
      </span>
    ) : status
  }

  if (loading && issues.length === 0) {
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
            className="text-3xl font-bold bg-gradient-to-r from-red-600 
              to-orange-600 bg-clip-text text-transparent"
          >
            Kelola Masalah Pengiriman
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Lihat dan tangani semua masalah pengiriman ({total} total)
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
              from-red-600 to-orange-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 4v16m8-8H4" />
            </svg>
            <span>Tambah Issue</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
      >
        <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 
                dark:text-gray-300 mb-2">
              Cari Issue
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Kode tracking, deskripsi..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 
                  dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                  text-gray-900 dark:text-white focus:ring-2 
                  focus:ring-red-500 focus:border-transparent"
              />
              <svg className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 
                dark:text-gray-300 mb-2">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-4 py-3 border border-gray-300 
                dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              {STATUS_TYPES.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>

          {/* Issue Type Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 
                dark:text-gray-300 mb-2">
              Jenis Masalah
            </label>
            <select
              value={filterIssueType}
              onChange={(e) => {
                setFilterIssueType(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full px-4 py-3 border border-gray-300 
                dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">Semua Jenis</option>
              {ISSUE_TYPES.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        </form>
      </motion.div>

      {/* Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
      >
        {issues.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-gray-500">Tidak ada masalah pengiriman</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Kode Pengiriman
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Jenis Masalah
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Severity
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Deskripsi
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Pelapor
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Dibuat
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-medium 
                      text-gray-500 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {issues.map((issue, index) => (
                    <motion.tr
                      key={issue.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 
                        transition-all duration-500 ${
                          newIssueIds.has(issue.id) 
                            ? 'bg-primary-50/80 dark:bg-primary-900/30' 
                            : ''
                        }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm font-medium text-indigo-600">
                            #{issue.delivery?.trackingCode || issue.deliveryId}
                          </p>
                          <p className="text-xs text-gray-500">
                            {issue.delivery?.receiverName || '-'}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getIssueTypeInfo(issue.issueType).color}`}>
                          {getIssueTypeLabel(issue.issueType)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getSeverityBadge(issue.severity) || (
                          <span className="text-gray-400 text-xs">-</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm text-gray-900 dark:text-white truncate max-w-xs">
                          {issue.description}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-900 dark:text-white">
                          {issue.reporter?.name || '-'}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(issue.status)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-sm text-gray-900 dark:text-white">
                          {format(new Date(issue.createdAt), 'dd MMM yyyy')}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatDistanceToNow(new Date(issue.createdAt), 
                            { addSuffix: true, locale: id })}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openDetailModal(issue)}
                            className="p-2 text-green-600 hover:bg-green-50 
                              rounded-lg transition-colors"
                            title="Detail"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => openEditModal(issue)}
                            className="p-2 text-blue-600 hover:bg-blue-50 
                              rounded-lg transition-colors"
                            title="Edit"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => openDeleteModal(issue)}
                            className="p-2 text-red-600 hover:bg-red-50 
                              rounded-lg transition-colors"
                            title="Hapus"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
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
                  Menampilkan {((currentPage - 1) * 10) + 1} - {Math.min(currentPage * 10, total)} dari {total}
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
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M15 19l-7-7 7-7" />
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
                              ? 'bg-red-600 text-white'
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
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>

      {/* Add Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowAddModal(false)}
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
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Tambah Issue Baru
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Pengiriman
                    </label>
                    <select
                      value={formData.deliveryId}
                      onChange={(e) => setFormData({...formData, deliveryId: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                    >
                      <option value="">-- Pilih Pengiriman --</option>
                      {deliveries.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.trackingCode}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Jenis Masalah
                    </label>
                    <select
                      value={formData.issueType}
                      onChange={(e) => setFormData({...formData, issueType: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                    >
                      <option value="">-- Pilih Jenis Masalah --</option>
                      {ISSUE_TYPES.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Deskripsi
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                      placeholder="Jelaskan masalah yang terjadi..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      URL Bukti (opsional)
                    </label>
                    <input
                      type="text"
                      value={formData.evidenceUrl}
                      onChange={(e) => setFormData({...formData, evidenceUrl: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg text-gray-700 
                      dark:text-gray-300 hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleAdd}
                    disabled={!formData.deliveryId || !formData.issueType || !formData.description || submitting}
                    className="flex-1 px-4 py-2 bg-gradient-to-r 
                      from-red-600 to-orange-600 text-white rounded-lg 
                      hover:from-red-700 hover:to-orange-700 
                      transition-all shadow-lg disabled:opacity-50 
                      disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Edit Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowEditModal(false)}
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
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Edit Issue
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Jenis Masalah
                    </label>
                    <select
                      value={formData.issueType}
                      onChange={(e) => setFormData({...formData, issueType: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                    >
                      {ISSUE_TYPES.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Deskripsi
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                    >
                      {STATUS_TYPES.map(status => (
                        <option key={status.value} value={status.value}>
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {(formData.status === 'RESOLVED' || formData.status === 'REJECTED') && (
                    <div>
                      <label className="block text-sm font-medium 
                        text-gray-700 dark:text-gray-300 mb-2">
                        Resolution
                      </label>
                      <textarea
                        value={formData.resolution}
                        onChange={(e) => setFormData({...formData, resolution: e.target.value})}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                        placeholder="Jelaskan solusi atau alasan penolakan..."
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      URL Bukti (opsional)
                    </label>
                    <input
                      type="text"
                      value={formData.evidenceUrl}
                      onChange={(e) => setFormData({...formData, evidenceUrl: e.target.value})}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-red-500"
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setShowEditModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg text-gray-700 
                      dark:text-gray-300 hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleEdit}
                    disabled={!formData.issueType || !formData.description || submitting}
                    className="flex-1 px-4 py-2 bg-gradient-to-r 
                      from-red-600 to-orange-600 text-white rounded-lg 
                      hover:from-red-700 hover:to-orange-700 
                      transition-all shadow-lg disabled:opacity-50 
                      disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Modal */}
      <AnimatePresence>
        {showDeleteModal && selectedIssue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowDeleteModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-md w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 
                  flex items-center justify-center">
                  <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  Hapus Issue?
                </h2>
                <p className="text-gray-500 mb-6">
                  Apakah Anda yakin ingin menghapus issue ini? Tindakan ini tidak dapat dibatalkan.
                </p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowDeleteModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg text-gray-700 
                      dark:text-gray-300 hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={submitting}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg 
                      hover:bg-red-700 transition-all shadow-lg disabled:opacity-50 
                      disabled:cursor-not-allowed"
                  >
                    {submitting ? 'Menghapus...' : 'Hapus'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedIssue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowDetailModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-2xl w-full overflow-hidden max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Detail Issue
                  </h2>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Header Info */}
                  <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getIssueTypeInfo(selectedIssue.issueType).color}`}>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {getIssueTypeLabel(selectedIssue.issueType)}
                      </h3>
                      <p className="text-sm text-gray-500">
                        #{selectedIssue.delivery?.trackingCode || selectedIssue.deliveryId}
                      </p>
                    </div>
                    <div className="ml-auto flex flex-col items-end gap-2">
                      {getSeverityBadge(selectedIssue.severity)}
                      {getStatusBadge(selectedIssue.status)}
                    </div>
                  </div>

                  {/* Grid Info */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Penerima</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedIssue.delivery?.receiverName || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Alamat Tujuan</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedIssue.delivery?.destinationAddress || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Pelapor</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedIssue.reporter?.name || '-'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Prioritas</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {selectedIssue.priority === 'urgent' ? 'Urgent' : 'Normal'}
                      </p>
                    </div>
                    {selectedIssue.estimatedDelay && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Estimasi Keterlambatan</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {selectedIssue.estimatedDelay} menit
                        </p>
                      </div>
                    )}
                    {selectedIssue.reportedAt && (
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Dilaporkan Pada</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {format(new Date(selectedIssue.reportedAt), 'dd MMM yyyy HH:mm')}
                        </p>
                      </div>
                    )}
                    {(selectedIssue.locationLat && selectedIssue.locationLng) && (
                      <div className="col-span-2">
                        <p className="text-xs text-gray-500 mb-1">Lokasi</p>
                        <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                          {selectedIssue.locationLat}, {selectedIssue.locationLng}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Description */}
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Deskripsi</p>
                    <p className="text-sm text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                      {selectedIssue.description}
                    </p>
                  </div>

                  {/* Additional Notes */}
                  {selectedIssue.additionalNotes && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Catatan Tambahan</p>
                      <p className="text-sm text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                        {selectedIssue.additionalNotes}
                      </p>
                    </div>
                  )}

                  {/* Resolution */}
                  {selectedIssue.resolution && (
                    <div>
                      <p className="text-xs text-gray-500 mb-1">Resolusi</p>
                      <p className="text-sm text-gray-900 dark:text-white bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
                        {selectedIssue.resolution}
                      </p>
                    </div>
                  )}

                  {/* Attachments */}
                  {selectedIssue.attachments && selectedIssue.attachments.length > 0 && (
                    <div>
                      <p className="text-xs text-gray-500 mb-2">Lampiran</p>
                      <div className="grid grid-cols-3 gap-2">
                        {selectedIssue.attachments.map((attachment: any, index: number) => (
                          <div key={index} className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                            <img 
                              src={attachment.url} 
                              alt={attachment.name || 'Attachment'} 
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Timestamps */}
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-between text-xs text-gray-500">
                    <span>Dibuat: {format(new Date(selectedIssue.createdAt), 'dd MMM yyyy HH:mm')}</span>
                    {selectedIssue.resolvedAt && (
                      <span>Diselesaikan: {format(new Date(selectedIssue.resolvedAt), 'dd MMM yyyy HH:mm')}</span>
                    )}
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => {
                      setShowDetailModal(false)
                      openEditModal(selectedIssue)
                    }}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg 
                      hover:bg-blue-700 transition-colors"
                  >
                    Edit Issue
                  </button>
                  <button
                    onClick={() => setShowDetailModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg text-gray-700 
                      dark:text-gray-300 hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
