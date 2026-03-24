'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  FileText, 
  Search, 
  Filter, 
  Calendar,
  User,
  Package,
  Truck,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
  Eye,
  Shield,
  Lock,
  AlertTriangle,
  Clock,
  X
} from 'lucide-react'

interface AuditLog {
  id: number
  userId: number
  user: {
    id: number
    name: string
    email: string
    role: string
  }
  action: string
  entity: string
  entityId: number | null
  details: string | null
  createdAt: string
}

interface PaginationData {
  total: number
  page: number
  limit: number
  totalPages: number
}

const ENTITY_TYPES = [
  { id: 'all', label: 'Semua Entity' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'courier', label: 'Courier' },
  { id: 'customer', label: 'Customer' },
  { id: 'user', label: 'User' },
  { id: 'config', label: 'Config' },
  { id: 'backup', label: 'Backup' },
]

export default function AuditPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState<PaginationData>({
    total: 0,
    page: 1,
    limit: 50,
    totalPages: 0
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedEntity, setSelectedEntity] = useState('all')
  const [selectedUser, setSelectedUser] = useState('')
  const [dateRange, setDateRange] = useState({
    start: '',
    end: ''
  })
  const [showFilters, setShowFilters] = useState(false)
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchAuditLogs()
    }
  }, [session, pagination.page, selectedEntity, selectedUser, dateRange])

  const fetchAuditLogs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      })
      
      if (selectedEntity !== 'all') {
        params.append('entity', selectedEntity)
      }
      
      if (selectedUser) {
        params.append('userId', selectedUser)
      }
      
      if (dateRange.start) {
        params.append('startDate', dateRange.start)
      }
      
      if (dateRange.end) {
        params.append('endDate', dateRange.end)
      }
      
      const response = await fetch(`/api/audit?${params}`)
      const data = await response.json()
      
      if (response.ok) {
        setAuditLogs(data.data || [])
        setPagination(prev => ({
          ...prev,
          total: data.pagination?.total || 0,
          totalPages: data.pagination?.totalPages || 0
        }))
      }
    } catch (error) {
      console.error('Error fetching audit logs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExport = () => {
    const csvContent = [
      ['Tanggal', 'User', 'Email', 'Role', 'Aksi', 'Entity', 'Entity ID', 'Detail'].join(','),
      ...auditLogs.map(log => [
        new Date(log.createdAt).toISOString(),
        log.user.name,
        log.user.email,
        log.user.role,
        log.action,
        log.entity,
        log.entityId || '',
        log.details ? `"${log.details.replace(/"/g, '""')}"` : ''
      ].join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `audit_log_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  const getEntityIcon = (entity: string) => {
    switch (entity.toLowerCase()) {
      case 'delivery':
        return <Package className="w-4 h-4" />
      case 'courier':
        return <Truck className="w-4 h-4" />
      case 'customer':
        return <Users className="w-4 h-4" />
      case 'user':
        return <User className="w-4 h-4" />
      case 'config':
        return <Settings className="w-4 h-4" />
      case 'backup':
        return <FileText className="w-4 h-4" />
      default:
        return <FileText className="w-4 h-4" />
    }
  }

  const getActionColor = (action: string) => {
    const actionLower = action.toLowerCase()
    if (actionLower.includes('create')) {
      return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    }
    if (actionLower.includes('update')) {
      return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
    }
    if (actionLower.includes('delete')) {
      return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
    }
    if (actionLower.includes('login') || actionLower.includes('auth')) {
      return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
    }
    return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
  }

  const getEntityColor = (entity: string) => {
    const entityLower = entity.toLowerCase()
    if (entityLower === 'delivery') return 'text-blue-600 dark:text-blue-400'
    if (entityLower === 'courier') return 'text-green-600 dark:text-green-400'
    if (entityLower === 'customer') return 'text-purple-600 dark:text-purple-400'
    if (entityLower === 'user') return 'text-orange-600 dark:text-orange-400'
    if (entityLower === 'config') return 'text-gray-600 dark:text-gray-400'
    if (entityLower === 'backup') return 'text-red-600 dark:text-red-400'
    return 'text-indigo-600 dark:text-indigo-400'
  }

  const filteredLogs = auditLogs.filter(log => 
    searchQuery === '' ||
    log.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.entity.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (log.details && log.details.toLowerCase().includes(searchQuery.toLowerCase()))
  )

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
            Halaman Audit Log hanya dapat diakses oleh Super Admin.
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
            <Shield className="w-8 h-8 text-indigo-600" />
            Audit Log
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Riwayat lengkap aktivitas sistem untuk keamanan dan compliance
          </p>
        </div>
        
        <div className="flex items-center gap-3 mt-4 md:mt-0">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 border rounded-xl transition-colors ${
              showFilters 
                ? 'bg-indigo-50 border-indigo-300 text-indigo-700 dark:bg-indigo-900/20 dark:border-indigo-700 dark:text-indigo-300'
                : 'border-gray-300 text-gray-700 dark:border-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Filter</span>
          </button>
          <button
            onClick={fetchAuditLogs}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 
              dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 
              hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={handleExport}
            disabled={auditLogs.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r 
              from-indigo-600 to-purple-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl hover:scale-105 disabled:opacity-50"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 
        dark:border-amber-800 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-medium text-amber-800 dark:text-amber-200">
            Akses Terbatas
          </h3>
          <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
            Halaman ini hanya dapat diakses oleh Super Admin. Semua aktivitas di-log 
            untuk keperluan audit dan compliance.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
            <FileText className="w-6 h-6 text-indigo-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {pagination.total}
            </p>
            <p className="text-sm text-gray-500">Total Log</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
            <Package className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {auditLogs.filter(l => l.entity.toLowerCase() === 'delivery').length}
            </p>
            <p className="text-sm text-gray-500">Delivery</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {auditLogs.filter(l => l.entity.toLowerCase() === 'customer').length}
            </p>
            <p className="text-sm text-gray-500">Customer</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
            <User className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {auditLogs.filter(l => l.entity.toLowerCase() === 'user').length}
            </p>
            <p className="text-sm text-gray-500">User</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
            dark:border-gray-700 p-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Entity
              </label>
              <select
                value={selectedEntity}
                onChange={(e) => {
                  setSelectedEntity(e.target.value)
                  setPagination(prev => ({ ...prev, page: 1 }))
                }}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 
                  rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                  focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                {ENTITY_TYPES.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                User ID
              </label>
              <input
                type="text"
                placeholder="Filter by User ID"
                value={selectedUser}
                onChange={(e) => {
                  setSelectedUser(e.target.value)
                  setPagination(prev => ({ ...prev, page: 1 }))
                }}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 
                  rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                  focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tanggal Mulai
              </label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => {
                  setDateRange(prev => ({ ...prev, start: e.target.value }))
                  setPagination(prev => ({ ...prev, page: 1 }))
                }}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 
                  rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                  focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Tanggal Akhir
              </label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => {
                  setDateRange(prev => ({ ...prev, end: e.target.value }))
                  setPagination(prev => ({ ...prev, page: 1 }))
                }}
                className="w-full px-4 py-2.5 border border-gray-300 dark:border-gray-600 
                  rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                  focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          </div>
        </motion.div>
      )}

      {/* Search */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
        dark:border-gray-700 p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari log audit..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 
              rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
              focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
        dark:border-gray-700 overflow-hidden">
        {filteredLogs.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">Tidak ada log audit</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-700/50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Waktu
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Aksi
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Entity
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Entity ID
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredLogs.map((log, index) => (
                  <motion.tr
                    key={log.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Clock className="w-4 h-4" />
                        {new Date(log.createdAt).toLocaleString('id-ID', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {log.user.name}
                        </p>
                        <p className="text-xs text-gray-500">{log.user.email}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-medium rounded ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className={getEntityColor(log.entity)}>
                          {getEntityIcon(log.entity)}
                        </span>
                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                          {log.entity}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {log.entityId || '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-right">
                      <button
                        onClick={() => setSelectedLog(log)}
                        className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 
                          dark:hover:bg-indigo-900/20 rounded-lg transition-colors inline-flex"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-gray-200 dark:border-gray-700 
            flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Halaman {pagination.page} dari {pagination.totalPages} 
              ({pagination.total} total log)
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={pagination.page === 1}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                  text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 
                  disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={pagination.page === pagination.totalPages}
                className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg 
                  text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 
                  disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Detail Log Audit
              </h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 
                  dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-gray-500 mb-1">Waktu</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {new Date(selectedLog.createdAt).toLocaleString('id-ID', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit'
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Log ID</p>
                  <p className="font-medium text-gray-900 dark:text-white">#{selectedLog.id}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">User</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedLog.user.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Email</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedLog.user.email}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Role</p>
                  <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-700 
                    dark:bg-purple-900/30 dark:text-purple-400 rounded">
                    {selectedLog.user.role}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">User ID</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedLog.userId}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Aksi</p>
                  <span className={`px-2 py-1 text-xs font-medium rounded ${getActionColor(selectedLog.action)}`}>
                    {selectedLog.action}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Entity</p>
                  <div className="flex items-center gap-2">
                    <span className={getEntityColor(selectedLog.entity)}>
                      {getEntityIcon(selectedLog.entity)}
                    </span>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {selectedLog.entity}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">Entity ID</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedLog.entityId || '-'}
                  </p>
                </div>
              </div>
              
              {selectedLog.details && (
                <div className="mt-6">
                  <p className="text-xs text-gray-500 mb-2">Detail</p>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-all">
                      {selectedLog.details}
                    </pre>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 
              flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 
                  dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 
                  transition-colors"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
