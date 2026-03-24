'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  AlertTriangle, 
  Clock, 
  CheckCircle, 
  XCircle,
  Package,
  Filter,
  RefreshCw,
  ChevronRight,
  Phone,
  MapPin
} from 'lucide-react'

interface Issue {
  id: number
  issueType: string
  description: string
  evidenceUrl: string | null
  status: string
  resolution: string | null
  resolvedAt: string | null
  createdAt: string
  reporterName: string
  resolverName: string | null
  delivery: {
    id: number
    trackingCode: string
    receiverName: string
    receiverPhone: string
    destinationAddress: string
    status: string
  }
}

interface Stats {
  total: number
  open: number
  inProgress: number
  resolved: number
  rejected: number
}

interface Pagination {
  page: number
  limit: number
  totalPages: number
  totalIssues: number
}

type StatusFilter = 'ALL' | 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'REJECTED'

const ISSUE_TYPE_LABELS: Record<string, string> = {
  ADDRESS_WRONG: 'Alamat Salah',
  RECIPIENT_NOT_FOUND: 'Penerima Tidak Ditemukan',
  RECIPIENT_REFUSED: 'Penerima Menolak',
  DAMAGED: 'Barang Rusak',
  LOST: 'Barang Hilang',
  DELAYED: 'Terlambat',
  WEATHER: 'Cuaca Buruk',
  TRAFFIC: 'Macet',
  VEHICLE_BREAKDOWN: 'Kendaraan Rusak',
  OTHER: 'Lainnya'
}

const STATUS_COLORS: Record<string, { bg: string; text: string; icon: any }> = {
  OPEN: { bg: 'bg-red-100 dark:bg-red-900/20', text: 'text-red-600 dark:text-red-400', icon: AlertTriangle },
  IN_PROGRESS: { bg: 'bg-yellow-100 dark:bg-yellow-900/20', text: 'text-yellow-600 dark:text-yellow-400', icon: Clock },
  RESOLVED: { bg: 'bg-green-100 dark:bg-green-900/20', text: 'text-green-600 dark:text-green-400', icon: CheckCircle },
  REJECTED: { bg: 'bg-gray-100 dark:bg-gray-900/20', text: 'text-gray-600 dark:text-gray-400', icon: XCircle }
}

export default function IssuesPage() {
  const router = useRouter()
  const [issues, setIssues] = useState<Issue[]>([])
  const [stats, setStats] = useState<Stats>({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0
  })
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    totalPages: 1,
    totalIssues: 0
  })
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL')

  useEffect(() => {
    fetchIssues()
  }, [statusFilter, pagination.page])

  const fetchIssues = async () => {
    setLoading(true)
    try {
      const statusParam = statusFilter === 'ALL' ? '' : `&status=${statusFilter}`
      const res = await fetch(
        `/api/courier/issues?${statusParam}&page=${pagination.page}`
      )
      if (res.ok) {
        const data = await res.json()
        setIssues(data.issues || [])
        setStats(data.stats || {
          total: 0,
          open: 0,
          inProgress: 0,
          resolved: 0,
          rejected: 0
        })
        setPagination(data.pagination || {
          page: 1,
          limit: 20,
          totalPages: 1,
          totalIssues: 0
        })
      }
    } catch (error) {
      console.error('Error fetching issues:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStatusConfig = (status: string) => {
    return STATUS_COLORS[status] || STATUS_COLORS.OPEN
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 pb-20">
      {/* Header */}
      <div className="sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800 z-20 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => router.back()} 
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="font-bold text-gray-900 dark:text-white">Laporan Masalah</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Tracking masalah pengiriman
              </p>
            </div>
          </div>
          <button 
            onClick={fetchIssues}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Stats Overview */}
        <div className="grid grid-cols-4 gap-2">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-3 rounded-xl text-center ${statusFilter === 'ALL' ? 'bg-blue-500 text-white' : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-gray-700'}`}
            onClick={() => setStatusFilter('ALL')}
          >
            <p className="text-xl font-bold">{stats.total}</p>
            <p className={`text-xs ${statusFilter === 'ALL' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'}`}>Semua</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className={`p-3 rounded-xl text-center ${statusFilter === 'OPEN' ? 'bg-red-500 text-white' : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-gray-700'}`}
            onClick={() => setStatusFilter('OPEN')}
          >
            <p className="text-xl font-bold">{stats.open}</p>
            <p className={`text-xs ${statusFilter === 'OPEN' ? 'text-red-100' : 'text-gray-500 dark:text-gray-400'}`}>Open</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`p-3 rounded-xl text-center ${statusFilter === 'IN_PROGRESS' ? 'bg-yellow-500 text-white' : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-gray-700'}`}
            onClick={() => setStatusFilter('IN_PROGRESS')}
          >
            <p className="text-xl font-bold">{stats.inProgress}</p>
            <p className={`text-xs ${statusFilter === 'IN_PROGRESS' ? 'text-yellow-100' : 'text-gray-500 dark:text-gray-400'}`}>Proses</p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className={`p-3 rounded-xl text-center ${statusFilter === 'RESOLVED' ? 'bg-green-500 text-white' : 'bg-white dark:bg-slate-800 border border-gray-100 dark:border-gray-700'}`}
            onClick={() => setStatusFilter('RESOLVED')}
          >
            <p className="text-xl font-bold">{stats.resolved}</p>
            <p className={`text-xs ${statusFilter === 'RESOLVED' ? 'text-green-100' : 'text-gray-500 dark:text-gray-400'}`}>Selesai</p>
          </motion.div>
        </div>

        {/* Issues List */}
        <div className="space-y-3">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Riwayat Laporan
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-white dark:bg-slate-800 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : issues.length === 0 ? (
            <div className="text-center py-12">
              <AlertTriangle className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Tidak ada laporan
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {statusFilter === 'ALL' 
                  ? 'Belum ada laporan masalah'
                  : `Tidak ada laporan dengan status ${statusFilter}`
                }
              </p>
            </div>
          ) : (
            issues.map((issue, index) => {
              const statusConfig = getStatusConfig(issue.status)
              const StatusIcon = statusConfig.icon
              
              return (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${statusConfig.bg}`}>
                        <StatusIcon className={`w-5 h-5 ${statusConfig.text}`} />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {ISSUE_TYPE_LABELS[issue.issueType] || issue.issueType}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {issue.delivery.trackingCode}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusConfig.bg} ${statusConfig.text}`}>
                      {issue.status === 'OPEN' ? 'Open' : 
                       issue.status === 'IN_PROGRESS' ? 'Proses' : 
                       issue.status === 'RESOLVED' ? 'Selesai' : 'Ditolak'}
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {issue.description}
                  </p>

                  {issue.resolution && (
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 mb-3">
                      <p className="text-xs text-green-600 dark:text-green-400 font-medium mb-1">
                        Resolution:
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {issue.resolution}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400">
                    <div className="flex items-center gap-2">
                      <Package className="w-3 h-3" />
                      <span>Penerima: {issue.delivery.receiverName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3 h-3" />
                      <span>{issue.delivery.receiverPhone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3" />
                      <span className="truncate">{issue.delivery.destinationAddress}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3" />
                      <span>Dilaporkan: {formatDateTime(issue.createdAt)}</span>
                    </div>
                    {issue.resolvedAt && (
                      <div className="flex items-center gap-2">
                        <CheckCircle className="w-3 h-3" />
                        <span>Diselesaikan: {formatDateTime(issue.resolvedAt)}</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))}
              disabled={pagination.page === 1}
              className="px-4 py-2 bg-white dark:bg-slate-800 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-gray-500">
              {pagination.page} / {pagination.totalPages}
            </span>
            <button
              onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))}
              disabled={pagination.page === pagination.totalPages}
              className="px-4 py-2 bg-white dark:bg-slate-800 rounded-lg text-sm font-medium disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
