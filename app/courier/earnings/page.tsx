'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, 
  Wallet, 
  TrendingUp, 
  TrendingDown,
  Calendar,
  Filter,
  Download,
  CreditCard,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  DollarSign
} from 'lucide-react'

interface Earning {
  id: number
  deliveryId: number
  amount: number
  baseFee: number
  distanceFee: number
  bonus: number
  period: string
  paidAt: string | null
  createdAt: string
  delivery?: {
    trackingCode: string
    receiverName: string
    destinationAddress: string
    status: string
  }
}

interface Summary {
  totalEarnings: number
  totalBaseFee: number
  totalDistanceFee: number
  totalBonus: number
  totalUnpaid: number
  count: number
}

type PeriodFilter = 'DAILY' | 'WEEKLY' | 'MONTHLY'

export default function EarningsPage() {
  const router = useRouter()
  const [earnings, setEarnings] = useState<Earning[]>([])
  const [summary, setSummary] = useState<Summary>({
    totalEarnings: 0,
    totalBaseFee: 0,
    totalDistanceFee: 0,
    totalBonus: 0,
    totalUnpaid: 0,
    count: 0
  })
  const [loading, setLoading] = useState(true)
  const [period, setPeriod] = useState<PeriodFilter>('DAILY')
  const [withdrawing, setWithdrawing] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  useEffect(() => {
    fetchEarnings()
  }, [period])

  const fetchEarnings = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/courier/earnings?period=${period}`)
      if (res.ok) {
        const data = await res.json()
        setEarnings(data.earnings || [])
        setSummary(data.summary || {
          totalEarnings: 0,
          totalBaseFee: 0,
          totalDistanceFee: 0,
          totalBonus: 0,
          totalUnpaid: 0,
          count: 0
        })
      }
    } catch (error) {
      console.error('Error fetching earnings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleWithdraw = async () => {
    setWithdrawing(true)
    try {
      const res = await fetch('/api/courier/earnings?action=withdraw', {
        method: 'PATCH'
      })
      
      if (res.ok) {
        const data = await res.json()
        setShowSuccess(true)
        setTimeout(() => {
          setShowSuccess(false)
          fetchEarnings()
        }, 3000)
      } else {
        const error = await res.json()
        alert(error.error || 'Gagal menarik saldo')
      }
    } catch (error) {
      console.error('Error withdrawing:', error)
      alert('Gagal menarik saldo')
    } finally {
      setWithdrawing(false)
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
      year: 'numeric'
    })
  }

  const getStatusBadge = (paidAt: string | null) => {
    if (paidAt) {
      return (
        <span className="px-2 py-1 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 text-xs rounded-full">
          <CheckCircle className="w-3 h-3 inline mr-1" />
          Dibayar
        </span>
      )
    }
    return (
      <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 text-xs rounded-full">
        <Clock className="w-3 h-3 inline mr-1" />
        Menunggu
      </span>
    )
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
              <h1 className="font-bold text-gray-900 dark:text-white">Pendapatan</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Kelola saldo earnings Anda</p>
            </div>
          </div>
          <button 
            onClick={fetchEarnings}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 gap-3">
          {/* Total Earnings Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-2 bg-gradient-to-r from-green-500 to-emerald-400 rounded-2xl p-5 text-white"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="p-2 bg-white/20 rounded-xl">
                <Wallet className="w-6 h-6" />
              </div>
              <span className="text-xs bg-white/20 px-3 py-1 rounded-full">Total Pendapatan</span>
            </div>
            <p className="text-3xl font-bold">{formatCurrency(summary.totalEarnings)}</p>
            <p className="text-sm text-green-100 mt-1">{summary.count} pengiriman</p>
          </motion.div>

          {/* Unpaid Balance */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-4 h-4 text-yellow-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Saldo Belum Cair</span>
            </div>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(summary.totalUnpaid)}</p>
          </motion.div>

          {/* This Period */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-2 mb-2">
              <Calendar className="w-4 h-4 text-blue-500" />
              <span className="text-xs text-gray-500 dark:text-gray-400">Periode Ini</span>
            </div>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(summary.totalEarnings)}</p>
          </motion.div>
        </div>

        {/* Withdraw Button */}
        {summary.totalUnpaid > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/20 rounded-xl">
                  <CreditCard className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Tarik Saldo</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Tarik {formatCurrency(summary.totalUnpaid)} ke rekening bank
                  </p>
                </div>
              </div>
              <button
                onClick={handleWithdraw}
                disabled={withdrawing}
                className="px-4 py-2 bg-green-500 text-white rounded-xl font-medium text-sm hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                {withdrawing ? 'Memproses...' : 'Tarik'}
              </button>
            </div>
          </motion.div>
        )}

        {/* Period Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {(['DAILY', 'WEEKLY', 'MONTHLY'] as PeriodFilter[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                period === p
                  ? 'bg-blue-500 text-white'
                  : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700'
              }`}
            >
              {p === 'DAILY' ? 'Harian' : p === 'WEEKLY' ? 'Mingguan' : 'Bulanan'}
            </button>
          ))}
        </div>

        {/* Earnings List */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-900 dark:text-white">Riwayat Pendapatan</h2>
            <button className="text-sm text-blue-500 flex items-center gap-1">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>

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
          ) : earnings.length === 0 ? (
            <div className="text-center py-12">
              <DollarSign className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Belum ada pendapatan
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pendapatan akan muncul setelah menyelesaikan pengiriman
              </p>
            </div>
          ) : (
            earnings.map((earning, index) => (
              <motion.div
                key={earning.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {earning.delivery?.trackingCode || `#${earning.id}`}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {earning.delivery?.receiverName || 'Penerima'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600 dark:text-green-400">
                      +{formatCurrency(earning.amount)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatDate(earning.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Breakdown */}
                <div className="grid grid-cols-3 gap-2 mb-3 text-xs">
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                    <p className="text-gray-400">Base Fee</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(earning.baseFee)}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                    <p className="text-gray-400">Jarak</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(earning.distanceFee)}
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-2">
                    <p className="text-gray-400">Bonus</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {formatCurrency(earning.bonus)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {getStatusBadge(earning.paidAt)}
                  <span className="text-xs text-gray-400 capitalize">
                    {earning.period.toLowerCase()}
                  </span>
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
        >
          <motion.div
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 text-center max-w-sm"
          >
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Permintaan Diterima!
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Permintaan penarikan saldo sebesar {formatCurrency(summary.totalUnpaid)} telah diproses.
            </p>
          </motion.div>
        </motion.div>
      )}
    </div>
  )
}
