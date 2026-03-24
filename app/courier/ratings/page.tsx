'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Star, 
  Package,
  Calendar,
  RefreshCw,
  MessageCircle
} from 'lucide-react'

interface Rating {
  id: number
  rating: number
  note: string | null
  createdAt: string
  delivery: {
    id: number
    trackingCode: string
    receiverName: string
    destinationAddress: string
    completedAt: string | null
  }
}

interface Stats {
  totalRatings: number
  averageRating: number
  satisfactionRate: number
  distribution: {
    star: number
    count: number
    percentage: number
  }[]
  periodRating: number
  periodCount: number
}

interface Pagination {
  page: number
  limit: number
  totalPages: number
  totalRatings: number
}

type PeriodFilter = 'ALL' | 'WEEK' | 'MONTH' | 'YEAR'

export default function RatingsPage() {
  const router = useRouter()
  const [ratings, setRatings] = useState<Rating[]>([])
  const [stats, setStats] = useState<Stats>({
    totalRatings: 0,
    averageRating: 0,
    satisfactionRate: 0,
    distribution: [],
    periodRating: 0,
    periodCount: 0
  })
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    totalPages: 1,
    totalRatings: 0
  })
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<PeriodFilter>('ALL')

  useEffect(() => {
    fetchRatings()
  }, [period, pagination.page])

  const fetchRatings = async () => {
    setLoading(true)
    try {
      const res = await fetch(
        `/api/courier/ratings?period=${period}&page=${pagination.page}`
      )
      if (res.ok) {
        const data = await res.json()
        setRatings(data.ratings || [])
        setStats(data.stats || {
          totalRatings: 0,
          averageRating: 0,
          satisfactionRate: 0,
          distribution: [],
          periodRating: 0,
          periodCount: 0
        })
        setPagination(data.pagination || {
          page: 1,
          limit: 20,
          totalPages: 1,
          totalRatings: 0
        })
      }
    } catch (error) {
      console.error('Error fetching ratings:', error)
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

  const renderStars = (rating: number, size: 'sm' | 'md' | 'lg' = 'md') => {
    const sizeClasses = {
      sm: 'w-3 h-3',
      md: 'w-5 h-5',
      lg: 'w-8 h-8'
    }
    
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${sizeClasses[size]} ${
              star <= rating 
                ? 'text-yellow-400 fill-yellow-400' 
                : 'text-gray-300 dark:text-gray-600'
            }`}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-gray-100 dark:from-slate-950 dark:to-slate-900 pb-20">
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
              <h1 className="font-bold text-gray-900 dark:text-white">Rating Saya</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Lihat semua rating dari pelanggan
              </p>
            </div>
          </div>
          <button 
            onClick={fetchRatings}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-2 bg-gradient-to-r from-yellow-500 to-orange-400 rounded-2xl p-5 text-white"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-white/20 rounded-xl">
                <Star className="w-6 h-6" />
              </div>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full">Rating Rata-rata</span>
            </div>
            <div className="flex items-end gap-2">
              <p className="text-4xl font-bold">{stats.averageRating.toFixed(1)}</p>
              <p className="text-lg mb-1">/ 5</p>
            </div>
            <div className="mt-2">
              {renderStars(Math.round(stats.averageRating), 'md')}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-2 mb-2">
              <Package className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Total Rating</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.totalRatings}
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4 text-green-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Kepuasan</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {stats.satisfactionRate}%
            </p>
          </motion.div>
        </div>

        {stats.distribution.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700"
          >
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              Distribusi Rating
            </h3>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const dist = stats.distribution.find(d => d.star === star)
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-sm text-gray-600 dark:text-gray-400 w-4">
                      {star}
                    </span>
                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                    <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${dist?.percentage || 0}%` }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="h-full bg-yellow-400 rounded-full"
                      />
                    </div>
                    <span className="text-xs text-gray-500 dark:text-gray-400 w-8 text-right">
                      {dist?.count || 0}
                    </span>
                  </div>
                )
              })}
            </div>
          </motion.div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {(['ALL', 'WEEK', 'MONTH', 'YEAR'] as PeriodFilter[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                period === p
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {p === 'ALL' ? 'Semua' : p === 'WEEK' ? 'Minggu Ini' : p === 'MONTH' ? 'Bulan Ini' : 'Tahun Ini'}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Riwayat Rating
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
          ) : ratings.length === 0 ? (
            <div className="text-center py-12">
              <Star className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Belum ada rating
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Rating akan muncul setelah pelanggan memberikan rating
              </p>
            </div>
          ) : (
            ratings.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {item.delivery.trackingCode}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {item.delivery.receiverName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {renderStars(item.rating, 'md')}
                  </div>
                </div>

                {item.note && (
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 mb-3">
                    <div className="flex items-start gap-2">
                      <MessageCircle className="w-4 h-4 text-gray-400 mt-0.5" />
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        "{item.note}"
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(item.createdAt)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Package className="w-3 h-3" />
                    {item.delivery.destinationAddress?.substring(0, 30)}...
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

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
