'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Package,
  Truck,
  Clock,
  MapPin,
  RefreshCw,
  DollarSign,
  AlertCircle,
  PackageX,
  Calendar,
  Download,
  X
} from 'lucide-react'

interface TrendData {
  deliveries: number
  spent: number
}

interface MonthlyData {
  month: string
  deliveries: number
  spent: number
}

interface AnalyticsData {
  totalDeliveries: number
  deliveredCount: number
  inTransitCount: number
  pendingCount: number
  cancelledCount: number
  totalSpent: number
  averageDeliveryTime: number
  mostUsedRoute: {
    origin: string
    destination: string
    count: number
  } | null
  monthlyData: MonthlyData[]
  trends: TrendData
  dateRange: {
    start: string
    end: string
  }
}

export default function AnalyticsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [period, setPeriod] = useState<'week' | 'month' | 'year' | 'custom'>('month')
  const [showDatePicker, setShowDatePicker] = useState(false)
  const [customStartDate, setCustomStartDate] = useState('')
  const [customEndDate, setCustomEndDate] = useState('')

  const fetchAnalytics = useCallback(async (customPeriod?: string, customStart?: string, customEnd?: string) => {
    setLoading(true)
    setError(null)
    try {
      // Use 'month' as default if custom or use the provided period
      const periodParam = (customPeriod === 'custom' || !customPeriod) ? period : customPeriod
      let url = `/api/customer/analytics?period=${periodParam}`
      if (customStart && customEnd) {
        url += `&startDate=${customStart}&endDate=${customEnd}`
      } else if (customPeriod === 'custom' && customStartDate && customEndDate) {
        url += `&startDate=${customStartDate}&endDate=${customEndDate}`
      }
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      } else if (response.status === 401) {
        setError('Silakan login terlebih dahulu')
      } else {
        setError('Gagal memuat data analitik')
      }
    } catch (err) {
      console.error('Error fetching analytics:', err)
      setError('Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchAnalytics()
    } else if (status === 'unauthenticated') {
      setLoading(false)
      setError('Silakan login untuk melihat analitik')
    }
  }, [status, fetchAnalytics])

  const handlePeriodChange = (newPeriod: 'week' | 'month' | 'year') => {
    setPeriod(newPeriod)
    setShowDatePicker(false)
    fetchAnalytics(newPeriod)
  }

  const handleCustomDateSubmit = () => {
    if (customStartDate && customEndDate) {
      setPeriod('custom')
      fetchAnalytics('month', customStartDate, customEndDate)
      setShowDatePicker(false)
    }
  }

  const handleExport = () => {
    if (!analytics) return
    
    // Create CSV content
    const headers = ['Metric', 'Value']
    const rows = [
      ['Total Pengiriman', analytics.totalDeliveries.toString()],
      ['Pengiriman Berhasil', analytics.deliveredCount.toString()],
      ['Dalam Proses', analytics.inTransitCount.toString()],
      ['Menunggu', analytics.pendingCount.toString()],
      ['Dibatalkan', analytics.cancelledCount.toString()],
      ['Total Pengeluaran', `Rp ${analytics.totalSpent.toLocaleString()}`],
      ['Rata-rata Waktu Pengiriman', `${analytics.averageDeliveryTime} hari`],
      ['Tren Pengiriman', `${analytics.trends.deliveries}%`],
      ['Tren Pengeluaran', `${analytics.trends.spent}%`]
    ]
    
    if (analytics.mostUsedRoute) {
      rows.push(['Rute Terpopuler', `${analytics.mostUsedRoute.origin} → ${analytics.mostUsedRoute.destination}`])
    }

    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `analytics_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
  }

  const stats = [
    {
      label: 'Total Pengiriman',
      value: analytics?.totalDeliveries || 0,
      icon: Package,
      color: 'bg-blue-500',
      trend: analytics?.trends.deliveries || 0
    },
    {
      label: 'Berhasil',
      value: analytics?.deliveredCount || 0,
      icon: TrendingUp,
      color: 'bg-green-500',
      trend: null
    },
    {
      label: 'Dalam Proses',
      value: analytics?.inTransitCount || 0,
      icon: Truck,
      color: 'bg-orange-500',
      trend: null
    },
    {
      label: 'Total Pengeluaran',
      value: `Rp ${(analytics?.totalSpent || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'bg-purple-500',
      trend: analytics?.trends.spent || 0
    }
  ]

  // Find max deliveries for chart scaling
  const maxMonthlyDeliveries = analytics?.monthlyData 
    ? Math.max(...analytics.monthlyData.map(m => m.deliveries), 1)
    : 1

  // Render loading state
  if (loading && !analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Analitik</h1>
            </div>
          </div>
        </div>
        <div className="flex justify-center items-center h-64">
          <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
        </div>
      </div>
    )
  }

  // Render error state
  if (error && !analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Analitik</h1>
            </div>
            <button
              onClick={() => fetchAnalytics()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <RefreshCw className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
          </div>
        </div>
        <div className="flex flex-col items-center justify-center h-64 px-4">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-gray-600 dark:text-gray-300 text-center mb-4">{error}</p>
          <button
            onClick={() => fetchAnalytics()}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    )
  }

  // Render empty state
  if (!analytics || analytics.totalDeliveries === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
          <div className="px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.back()}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              >
                <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">Analitik</h1>
            </div>
            <button
              onClick={() => fetchAnalytics()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Period Filter */}
        <div className="px-4 py-3">
          <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {(['week', 'month', 'year'] as const).map((p) => (
              <button
                key={p}
                onClick={() => handlePeriodChange(p)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  period === p 
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {p === 'week' ? 'Minggu' : p === 'month' ? 'Bulan' : 'Tahun'}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center h-64 px-4">
          <PackageX className="w-16 h-16 text-gray-400 mb-4" />
          <p className="text-gray-600 dark:text-gray-300 text-center font-medium">
            Belum Ada Data Pengiriman
          </p>
          <p className="text-gray-500 dark:text-gray-400 text-sm text-center mt-2">
            Mulai kirim paket untuk melihat analitik pengiriman Anda
          </p>
        </div>
      </div>
    )
  }

  // Render main content
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Analitik</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleExport}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              title="Export CSV"
            >
              <Download className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <button
              onClick={() => fetchAnalytics()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Period Filter */}
      <div className="px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
            {(['week', 'month', 'year'] as const).map((p) => (
              <button
                key={p}
                onClick={() => handlePeriodChange(p)}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                  period === p 
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {p === 'week' ? 'Minggu' : p === 'month' ? 'Bulan' : 'Tahun'}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowDatePicker(!showDatePicker)}
            className={`p-2 rounded-xl transition-colors ${
              showDatePicker 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
            }`}
            title="Pilih Tanggal Custom"
          >
            <Calendar className="w-5 h-5" />
          </button>
        </div>

        {/* Custom Date Range Picker */}
        {showDatePicker && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-lg"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Pilih Tanggal</h3>
              <button onClick={() => setShowDatePicker(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Mulai</label>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">Selesai</label>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
                />
              </div>
            </div>
            <button
              onClick={handleCustomDateSubmit}
              disabled={!customStartDate || !customEndDate}
              className="w-full py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Terapkan
            </button>
          </motion.div>
        )}
      </div>

      <div className="px-4 space-y-4">
        {/* Stats Grid with Trend Indicators */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm"
            >
              <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center mb-3`}>
                <stat.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
              <div className="flex items-end justify-between">
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  {typeof stat.value === 'number' ? stat.value.toLocaleString() : stat.value}
                </p>
                {stat.trend !== null && (
                  <div className={`flex items-center text-xs ${stat.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {stat.trend >= 0 ? <TrendingUp className="w-3 h-3 mr-1" /> : <TrendingDown className="w-3 h-3 mr-1" />}
                    {Math.abs(stat.trend)}%
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Monthly Chart */}
        {analytics.monthlyData && analytics.monthlyData.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              Grafik Pengiriman per Bulan
            </h3>
            <div className="flex items-end justify-between h-40 gap-2">
              {analytics.monthlyData.slice(0, 6).reverse().map((data) => (
                <div key={data.month} className="flex-1 flex flex-col items-center">
                  <div 
                    className="w-full bg-blue-500 rounded-t-lg transition-all hover:bg-blue-600"
                    style={{ 
                      height: `${(data.deliveries / maxMonthlyDeliveries) * 100}%`,
                      minHeight: '4px'
                    }}
                    title={`${data.deliveries} pengiriman`}
                  />
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                    {data.month.slice(5)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Most Used Route */}
        {analytics?.mostUsedRoute && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blue-500" />
              Rute Terpopuler
            </h3>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {analytics.mostUsedRoute.origin} → {analytics.mostUsedRoute.destination}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {analytics.mostUsedRoute.count} pengiriman
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Average Delivery Time */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-orange-500" />
            Rata-rata Waktu Pengiriman
          </h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {analytics?.averageDeliveryTime || 0} hari
          </p>
        </div>

        {/* Delivery Status Breakdown */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
            Status Pengiriman
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Berhasil</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">
                {analytics?.deliveredCount || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Dalam Proses</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">
                {analytics?.inTransitCount || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Menunggu</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">
                {analytics?.pendingCount || 0}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <span className="text-sm text-gray-600 dark:text-gray-300">Dibatalkan</span>
              </div>
              <span className="font-medium text-gray-900 dark:text-white">
                {analytics?.cancelledCount || 0}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
