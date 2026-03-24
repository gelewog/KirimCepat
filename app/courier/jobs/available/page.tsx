'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Package, 
  MapPin, 
  Phone, 
  Clock,
  Weight,
  Navigation,
  RefreshCw,
  Filter,
  CheckCircle,
  AlertCircle,
  Search,
  DollarSign,
  X
} from 'lucide-react'

interface Job {
  id: number
  trackingCode: string
  senderName: string
  senderPhone: string
  senderAddress: string
  receiverName: string
  receiverPhone: string
  destinationAddress: string
  destinationCity: string
  itemType: string
  weight: number
  totalCost: number
  distance: number
  status: string
  createdAt: string
  estimatedDeliveryAt: string | null
}

export default function AvailableJobsPage() {
  const router = useRouter()
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [takingJob, setTakingJob] = useState<number | null>(null)
  const [totalAvailable, setTotalAvailable] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSuccess, setShowSuccess] = useState<Job | null>(null)
  const [filterItemType, setFilterItemType] = useState<string>('')

  useEffect(() => {
    fetchAvailableJobs()
  }, [filterItemType])

  const fetchAvailableJobs = async () => {
    setLoading(true)
    try {
      const itemTypeParam = filterItemType ? `&itemType=${filterItemType}` : ''
      const res = await fetch(`/api/courier/jobs/available?status=MENUNGGU${itemTypeParam}`)
      if (res.ok) {
        const data = await res.json()
        setJobs(data.jobs || [])
        setTotalAvailable(data.total || 0)
      }
    } catch (error) {
      console.error('Error fetching available jobs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTakeJob = async (jobId: number) => {
    setTakingJob(jobId)
    try {
      const res = await fetch(`/api/courier/jobs/available/${jobId}`, {
        method: 'POST'
      })
      
      if (res.ok) {
        const data = await res.json()
        setShowSuccess(data.job)
        setTimeout(() => {
          setShowSuccess(null)
          fetchAvailableJobs()
        }, 2000)
      } else {
        const error = await res.json()
        alert(error.error || 'Gagal mengambil job')
      }
    } catch (error) {
      console.error('Error taking job:', error)
      alert('Gagal mengambil job')
    } finally {
      setTakingJob(null)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const filteredJobs = jobs.filter(job => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      job.trackingCode?.toLowerCase().includes(query) ||
      job.senderName?.toLowerCase().includes(query) ||
      job.receiverName?.toLowerCase().includes(query) ||
      job.destinationAddress?.toLowerCase().includes(query) ||
      job.destinationCity?.toLowerCase().includes(query)
    )
  })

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
              <h1 className="font-bold text-gray-900 dark:text-white">Job Tersedia</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {totalAvailable} job tersedia untuk diambil
              </p>
            </div>
          </div>
          <button 
            onClick={fetchAvailableJobs}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Cari job..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => setFilterItemType('')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filterItemType === ''
                ? 'bg-blue-500 text-white'
                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
            }`}
          >
            Semua
          </button>
          <button
            onClick={() => setFilterItemType('Dokumen')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filterItemType === 'Dokumen'
                ? 'bg-blue-500 text-white'
                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
            }`}
          >
            Dokumen
          </button>
          <button
            onClick={() => setFilterItemType('Paket')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filterItemType === 'Paket'
                ? 'bg-blue-500 text-white'
                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
            }`}
          >
            Paket
          </button>
          <button
            onClick={() => setFilterItemType('Makanan')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filterItemType === 'Makanan'
                ? 'bg-blue-500 text-white'
                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
            }`}
          >
            Makanan
          </button>
        </div>

        {/* Jobs List */}
        <div className="space-y-3">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Daftar Job Tersedia
          </h2>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse bg-white dark:bg-slate-800 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Tidak ada job tersedia
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {searchQuery 
                  ? 'Tidak ada job yang sesuai dengan pencarian'
                  : 'Saat ini tidak ada job yang tersedia untuk diambil'}
              </p>
            </div>
          ) : (
            filteredJobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/20 rounded-xl">
                      <Package className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">
                        {job.trackingCode}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {job.itemType || 'Paket'}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs rounded-full">
                    Tersedia
                  </span>
                </div>

                {/* Sender Info */}
                <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Pengirim:</p>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {job.senderName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {job.senderAddress || 'Alamat pengirim'}
                    </span>
                  </div>
                </div>

                {/* Receiver Info */}
                <div className="mb-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Penerima:</p>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900 dark:text-white">
                      {job.receiverName}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <MapPin className="w-3 h-3 text-gray-400" />
                    <span className="text-xs text-gray-500 dark:text-gray-400 truncate">
                      {job.destinationAddress}
                    </span>
                  </div>
                  {job.destinationCity && (
                    <span className="inline-block mt-1 px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-xs text-gray-600 dark:text-gray-400 rounded">
                      {job.destinationCity}
                    </span>
                  )}
                </div>

                {/* Job Details */}
                <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                    <div className="flex items-center gap-1 text-gray-400 mb-1">
                      <Weight className="w-3 h-3" />
                      <span>Berat</span>
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {job.weight} kg
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                    <div className="flex items-center gap-1 text-gray-400 mb-1">
                      <Navigation className="w-3 h-3" />
                      <span>Jarak</span>
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {job.distance || 0} km
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                    <div className="flex items-center gap-1 text-gray-400 mb-1">
                      <DollarSign className="w-3 h-3" />
                      <span>Biaya</span>
                    </div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(job.totalCost || 0)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    <span>{formatDate(job.createdAt)}</span>
                  </div>
                  <button
                    onClick={() => handleTakeJob(job.id)}
                    disabled={takingJob === job.id}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg font-medium text-sm hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    {takingJob === job.id ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Mengambil...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Ambil Job
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowSuccess(null)}
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 text-center max-w-sm relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowSuccess(null)}
              className="absolute top-3 right-3 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Job Berhasil Diambil!
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              {showSuccess.trackingCode}
            </p>
            <div className="space-y-2">
              <button
                onClick={() => router.push(`/courier/jobs/${showSuccess.id}`)}
                className="w-full px-4 py-2 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
              >
                Lihat Detail Job
              </button>
              <button
                onClick={() => {
                  setShowSuccess(null)
                  router.push('/courier/jobs')
                }}
                className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                Lihat di Daftar Jobs
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
