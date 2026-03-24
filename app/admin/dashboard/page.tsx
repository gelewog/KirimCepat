'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
} from 'chart.js'
import { Bar, Doughnut, Line } from 'react-chartjs-2'
import { format, subDays, subMonths, startOfMonth, endOfMonth, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import StatusBadge from '@/components/ui/StatusBadge'
import { Delivery } from '@/types'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  Filler
)

interface DashboardStats {
  totalDeliveries: number
  todayDeliveries: number
  thisWeekDeliveries: number
  thisMonthDeliveries: number
  inProgress: number
  completed: number
  failed: number
  waiting: number
  assigned: number
  accepted: number
  totalRevenue: number
  todayRevenue: number
  thisWeekRevenue: number
  thisMonthRevenue: number
  averageDeliveryTime: number
  onTimeRate: number
  customerSatisfaction: number
  activeCouriers: number
  availableCouriers: number
  busyCouriers: number
}

interface ChartData {
  labels: string[]
  datasets: {
    label: string
    data: number[]
    backgroundColor?: string | string[]
    borderColor?: string
    fill?: boolean
    tension?: number
  }[]
}

interface DeliveryWithDetails extends Delivery {
  courier?: {
    id: number
    user: {
      name: string
    }
  }
  totalCost?: number
  deliveryTime?: number
}

type PeriodType = 'today' | 'week' | 'month' | 'year'

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalDeliveries: 0,
    todayDeliveries: 0,
    thisWeekDeliveries: 0,
    thisMonthDeliveries: 0,
    inProgress: 0,
    completed: 0,
    failed: 0,
    waiting: 0,
    assigned: 0,
    accepted: 0,
    totalRevenue: 0,
    todayRevenue: 0,
    thisWeekRevenue: 0,
    thisMonthRevenue: 0,
    averageDeliveryTime: 0,
    onTimeRate: 0,
    customerSatisfaction: 0,
    activeCouriers: 0,
    availableCouriers: 0,
    busyCouriers: 0,
  })

  const [recentDeliveries, setRecentDeliveries] = useState<DeliveryWithDetails[]>([])
  const [deliveryTrend, setDeliveryTrend] = useState<ChartData | null>(null)
  const [statusDistribution, setStatusDistribution] = useState<ChartData | null>(null)
  const [revenueTrend, setRevenueTrend] = useState<ChartData | null>(null)
  const [courierPerformance, setCourierPerformance] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('week')
  const [showRevenueDetails, setShowRevenueDetails] = useState(false)
  const [alerts, setAlerts] = useState<Array<{ id: number; type: 'warning' | 'info' | 'success'; message: string }>>([])

  useEffect(() => {
    fetchDashboardData()
  }, [selectedPeriod])

  const fetchDashboardData = async () => {
    setLoading(true)
    try {
      // Fetch dashboard stats from dedicated endpoint
      const statsRes = await fetch('/api/admin/dashboard/stats')
      const statsData = await statsRes.json()

      // Fetch deliveries
      const deliveriesRes = await fetch('/api/deliveries?includeStats=true&includeRevenue=true')
      const deliveriesData = await deliveriesRes.json()

      if (deliveriesRes.ok) {
        const deliveries = deliveriesData.deliveries || []
        const today = new Date()
today.setHours(0, 0, 0, 0)
        
        const weekAgo = subDays(new Date(), 7)
        const monthStart = startOfMonth(new Date())

        // Calculate statistics
        const todayDeliveries = deliveries.filter((d: Delivery) => 
          new Date(d.createdAt) >= today
        ).length

        const thisWeekDeliveries = deliveries.filter((d: Delivery) => 
          new Date(d.createdAt) >= weekAgo
        ).length

        const thisMonthDeliveries = deliveries.filter((d: Delivery) => 
          new Date(d.createdAt) >= monthStart
        ).length

        const completed = deliveries.filter((d: Delivery) => d.status === 'TERKIRIM').length
        const failed = deliveries.filter((d: Delivery) => d.status === 'GAGAL').length
        const totalDeliveries = deliveries.length

        // Revenue calculations
        const totalRevenue = deliveries.reduce((sum: number, d: DeliveryWithDetails) => 
          sum + (d.totalCost || 0), 0
        )

        const todayRevenue = deliveries
          .filter((d: Delivery) => new Date(d.createdAt) >= today)
          .reduce((sum: number, d: DeliveryWithDetails) => sum + (d.totalCost || 0), 0)

        const thisWeekRevenue = deliveries
          .filter((d: Delivery) => new Date(d.createdAt) >= weekAgo)
          .reduce((sum: number, d: DeliveryWithDetails) => sum + (d.totalCost || 0), 0)

        // Delivery time metrics
        const completedWithTime = deliveries.filter((d: DeliveryWithDetails) => 
          d.status === 'TERKIRIM' && d.deliveryTime
        )
        const averageDeliveryTime = completedWithTime.length > 0
          ? completedWithTime.reduce((sum: number, d: DeliveryWithDetails) => 
              sum + (d.deliveryTime || 0), 0) / completedWithTime.length
          : 0

        // On-time rate (delivery time < 24 hours)
        const onTimeDeliveries = completedWithTime.filter((d: DeliveryWithDetails) => 
          (d.deliveryTime || 0) < 24 * 60 // 24 hours in minutes
        ).length
        const onTimeRate = completedWithTime.length > 0
          ? (onTimeDeliveries / completedWithTime.length) * 100
          : 0

        // Use stats from API if available
        const courierStats = statsData.couriers || {}
        const activeCouriers = courierStats.active || courierStats.verified || 0
        const availableCouriers = courierStats.available || 0
        const busyCouriers = courierStats.busy || 0

        setStats({
          totalDeliveries,
          todayDeliveries,
          thisWeekDeliveries,
          thisMonthDeliveries,
          inProgress: deliveries.filter((d: Delivery) => d.status === 'DALAM_PERJALANAN').length,
          completed,
          failed,
          waiting: deliveries.filter((d: Delivery) => d.status === 'MENUNGGU').length,
          assigned: deliveries.filter((d: Delivery) => d.status === 'DITUGASKAN').length,
          accepted: deliveries.filter((d: Delivery) => d.status === 'DITERIMA').length,
          totalRevenue,
          todayRevenue,
          thisWeekRevenue,
          thisMonthRevenue: totalRevenue - (deliveries
            .filter((d: Delivery) => new Date(d.createdAt) < monthStart)
            .reduce((sum: number, d: DeliveryWithDetails) => sum + (d.totalCost || 0), 0)),
          averageDeliveryTime,
          onTimeRate,
          customerSatisfaction: 4.8, // TODO: Get from API - ratings data
          activeCouriers,
          availableCouriers,
          busyCouriers,
        })

        setRecentDeliveries(deliveries.slice(0, 10))

        // Generate trend data
        generateTrendData(deliveries)
        generateStatusDistribution(deliveries)
        generateRevenueTrend(deliveries)

        // Check for alerts
        checkAlerts(deliveries)
      }

      // Fetch courier performance
      const courierRes = await fetch('/api/couriers?performance=true&limit=5')
      const courierData = await courierRes.json()
      if (courierRes.ok) {
        setCourierPerformance(courierData.couriers || [])
      }

      // Fetch ratings for customer satisfaction
      try {
        const ratingsRes = await fetch('/api/admin/ratings/stats')
        const ratingsData = await ratingsRes.json()
        if (ratingsRes.ok && ratingsData.overview) {
          setStats(prev => ({
            ...prev,
            customerSatisfaction: ratingsData.overview.averageRating || 4.8
          }))
        }
      } catch (ratingError) {
        console.error('Error fetching ratings:', ratingError)
      }

    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateTrendData = (deliveries: Delivery[]) => {
    const days = selectedPeriod === 'today' ? 24 : 
                 selectedPeriod === 'week' ? 7 : 
                 selectedPeriod === 'month' ? 30 : 12

    const labels = []
    const data = []

    for (let i = 0; i < days; i++) {
      if (selectedPeriod === 'year') {
        const date = subMonths(new Date(), i)
        labels.unshift(format(date, 'MMM'))
        
        const monthStart = startOfMonth(date)
        const monthEnd = endOfMonth(date)
        const count = deliveries.filter(d => {
          const createdAt = new Date(d.createdAt)
          return createdAt >= monthStart && createdAt <= monthEnd
        }).length
        data.unshift(count)
      } else {
        const date = subDays(new Date(), i)
        labels.unshift(format(date, selectedPeriod === 'today' ? 'HH:mm' : 'dd MMM'))
        
        const dayStart = new Date(date)
        dayStart.setHours(0, 0, 0, 0)
        const dayEnd = new Date(date)
        dayEnd.setHours(23, 59, 59, 999)
        
        const count = deliveries.filter(d => {
          const createdAt = new Date(d.createdAt)
          return createdAt >= dayStart && createdAt <= dayEnd
        }).length
        data.unshift(count)
      }
    }

    setDeliveryTrend({
      labels,
      datasets: [
        {
          label: 'Jumlah Pengiriman',
          data,
          borderColor: 'rgb(99, 102, 241)',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    })
  }

  const generateStatusDistribution = (deliveries: Delivery[]) => {
    const statuses = [
      { label: 'Menunggu', key: 'MENUNGGU', color: '#6b7280' },
      { label: 'Ditugaskan', key: 'DITUGASKAN', color: '#3b82f6' },
      { label: 'Diterima', key: 'DITERIMA', color: '#8b5cf6' },
      { label: 'Dalam Perjalanan', key: 'DALAM_PERJALANAN', color: '#f59e0b' },
      { label: 'Terkirim', key: 'TERKIRIM', color: '#10b981' },
      { label: 'Gagal', key: 'GAGAL', color: '#ef4444' },
    ]

    setStatusDistribution({
      labels: statuses.map(s => s.label),
      datasets: [
        {
          data: statuses.map(s => 
            deliveries.filter(d => d.status === s.key).length
          ),
          backgroundColor: statuses.map(s => s.color),
          borderWidth: 0
        }
      ]
    })
  }

  const generateRevenueTrend = (deliveries: DeliveryWithDetails[]) => {
    const days = 7
    const labels = []
    const data = []

    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(new Date(), i)
      labels.push(format(date, 'dd MMM'))
      
      const dayStart = new Date(date)
      dayStart.setHours(0, 0, 0, 0)
      const dayEnd = new Date(date)
      dayEnd.setHours(23, 59, 59, 999)
      
      const revenue = deliveries
        .filter(d => {
          const createdAt = new Date(d.createdAt)
          return createdAt >= dayStart && createdAt <= dayEnd && d.status === 'TERKIRIM'
        })
        .reduce((sum, d) => sum + (d.totalCost || 0), 0)
      
      data.push(revenue / 1000000) // Convert to millions
    }

    setRevenueTrend({
      labels,
      datasets: [
        {
          label: 'Pendapatan (Juta Rp)',
          data,
          backgroundColor: 'rgba(16, 185, 129, 0.8)',
          borderRadius: 8
        }
      ]
    })
  }

  const checkAlerts = (deliveries: Delivery[]) => {
    const newAlerts = []

    // Check for deliveries waiting too long
    const waitingTooLong = deliveries.filter(d => {
      if (d.status !== 'MENUNGGU') return false
      const createdAt = new Date(d.createdAt)
      const hoursWaiting = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60)
      return hoursWaiting > 24
    }).length

    if (waitingTooLong > 0) {
      newAlerts.push({
        id: 1,
        type: 'warning',
        message: `${waitingTooLong} pengiriman menunggu lebih dari 24 jam`
      })
    }

    // Check for courier availability
    if (stats.availableCouriers === 0) {
      newAlerts.push({
        id: 2,
        type: 'warning',
        message: 'Tidak ada kurir yang tersedia saat ini'
      })
    }

    // Check for high failure rate
    const failureRate = stats.totalDeliveries > 0 
      ? (stats.failed / stats.totalDeliveries) * 100 
      : 0
    if (failureRate > 10) {
      newAlerts.push({
        id: 3,
        type: 'warning',
        message: `Tingkat kegagalan tinggi (${failureRate.toFixed(1)}%)`
      })
    }

    setAlerts(newAlerts)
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
      {/* Header with Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <motion.h1 
            initial={{ x: -20 }}
            animate={{ x: 0 }}
            className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
              to-purple-600 bg-clip-text text-transparent"
          >
            Dashboard Admin
          </motion.h1>
          <p className="text-gray-500 mt-1">
            {format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })}
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {/* Period Selector */}
          <div className="flex items-center bg-white dark:bg-gray-800 
            rounded-xl shadow-lg p-1">
            {(['today', 'week', 'month', 'year'] as PeriodType[]).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedPeriod(period)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${selectedPeriod === period
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700'
                  }`}
              >
                {period === 'today' && 'Hari Ini'}
                {period === 'week' && 'Minggu Ini'}
                {period === 'month' && 'Bulan Ini'}
                {period === 'year' && 'Tahun Ini'}
              </button>
            ))}
          </div>

          {/* Quick Actions */}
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
            <span>Buat Pengiriman</span>
          </Link>
        </div>
      </div>

      {/* Alerts */}
      <AnimatePresence>
        {alerts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            {alerts.map(alert => (
              <div
                key={alert.id}
                className={`flex items-center space-x-3 p-4 rounded-xl
                  ${alert.type === 'warning' ? 'bg-yellow-50 text-yellow-800 border border-yellow-200' :
                    alert.type === 'info' ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                    'bg-green-50 text-green-800 border border-green-200'}`}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <p className="text-sm font-medium">{alert.message}</p>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Deliveries */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-blue-500 to-cyan-500 
            rounded-2xl p-6 shadow-lg text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Total Pengiriman</p>
              <p className="text-3xl font-bold mt-1">{stats.totalDeliveries}</p>
              <div className="flex items-center mt-2 space-x-2">
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  Hari ini: +{stats.todayDeliveries}
                </span>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  Minggu: +{stats.thisWeekDeliveries}
                </span>
              </div>
            </div>
            <div className="text-4xl bg-white/20 w-16 h-16 rounded-2xl 
              flex items-center justify-center">
              📦
            </div>
          </div>
        </motion.div>

        {/* Revenue */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-green-500 to-emerald-500 
            rounded-2xl p-6 shadow-lg text-white cursor-pointer"
          onClick={() => setShowRevenueDetails(!showRevenueDetails)}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Pendapatan</p>
              <p className="text-3xl font-bold mt-1">
                Rp {(stats.totalRevenue / 1000000).toFixed(1)}Jt
              </p>
              <div className="flex items-center mt-2 space-x-2">
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  Hari: Rp {(stats.todayRevenue / 1000).toFixed(0)}K
                </span>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  Minggu: Rp {(stats.thisWeekRevenue / 1000000).toFixed(1)}Jt
                </span>
              </div>
            </div>
            <div className="text-4xl bg-white/20 w-16 h-16 rounded-2xl 
              flex items-center justify-center">
              💰
            </div>
          </div>

          {/* Revenue Details (expandable) */}
          <AnimatePresence>
            {showRevenueDetails && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 pt-4 border-t border-white/20"
              >
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-white/60">Rata-rata per hari</p>
                    <p className="font-semibold">
                      Rp {(stats.thisWeekRevenue / 7 / 1000).toFixed(0)}K
                    </p>
                  </div>
                  <div>
                    <p className="text-white/60">Proyeksi bulan</p>
                    <p className="font-semibold">
                      Rp {(stats.thisMonthRevenue * 1.2 / 1000000).toFixed(1)}Jt
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Performance Metrics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-purple-500 to-pink-500 
            rounded-2xl p-6 shadow-lg text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Performa</p>
              <p className="text-3xl font-bold mt-1">{stats.onTimeRate.toFixed(1)}%</p>
              <p className="text-sm text-white/80 mt-2">Tepat Waktu</p>
            </div>
            <div className="text-4xl bg-white/20 w-16 h-16 rounded-2xl 
              flex items-center justify-center">
              ⚡
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-2">
            <div className="flex-1 h-2 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.onTimeRate}%` }}
                transition={{ duration: 1, delay: 0.5 }}
                className="h-full bg-white rounded-full"
              />
            </div>
            <span className="text-sm">{stats.customerSatisfaction} ⭐</span>
          </div>
        </motion.div>

        {/* Courier Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          whileHover={{ y: -4 }}
          className="bg-gradient-to-br from-orange-500 to-red-500 
            rounded-2xl p-6 shadow-lg text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">Kurir Aktif</p>
              <p className="text-3xl font-bold mt-1">{stats.activeCouriers}</p>
              <div className="flex items-center mt-2 space-x-2">
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  Tersedia: {stats.availableCouriers}
                </span>
                <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                  Sibuk: {stats.busyCouriers}
                </span>
              </div>
            </div>
            <div className="text-4xl bg-white/20 w-16 h-16 rounded-2xl 
              flex items-center justify-center">
              🚚
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span className="text-xs">Available</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
              <span className="text-xs">On Delivery</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Delivery Trend Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Tren Pengiriman
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                Total: {stats.thisWeekDeliveries} pengiriman
              </span>
            </div>
          </div>
          {deliveryTrend && (
            <div className="h-64">
              <Line
                data={deliveryTrend}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => `${context.parsed.y} pengiriman`
                      }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        stepSize: 1
                      }
                    }
                  }
                }}
              />
            </div>
          )}
        </motion.div>

        {/* Status Distribution */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Status Pengiriman
          </h3>
          {statusDistribution && (
            <div className="h-64">
              <Doughnut
                data={statusDistribution}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: {
                        boxWidth: 12,
                        padding: 15
                      }
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => {
                          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
                          const value = context.parsed
                          const percentage = ((value / total) * 100).toFixed(1)
                          return `${context.label}: ${value} (${percentage}%)`
                        }
                      }
                    }
                  },
                  cutout: '60%'
                }}
              />
            </div>
          )}
        </motion.div>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Tren Pendapatan (7 Hari)
            </h3>
            <div className="text-sm text-green-600 font-medium">
              +12.5% vs minggu lalu
            </div>
          </div>
          {revenueTrend && (
            <div className="h-64">
              <Bar
                data={revenueTrend}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false
                    },
                    tooltip: {
                      callbacks: {
                        label: (context) => `Rp ${(context.parsed.y * 1000000).toLocaleString('id-ID')}`
                      }
                    }
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        callback: (value) => `Rp ${value}Jt`
                      }
                    }
                  }
                }}
              />
            </div>
          )}
        </motion.div>

        {/* Courier Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Top Performa Kurir
            </h3>
            <Link
              href="/admin/couriers"
              className="text-sm text-indigo-600 hover:text-indigo-700"
            >
              Lihat Semua →
            </Link>
          </div>

          <div className="space-y-4">
            {courierPerformance.length > 0 ? (
              courierPerformance.map((courier, index) => (
                <motion.div
                  key={courier.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-center space-x-3 p-3 bg-gray-50 
                    dark:bg-gray-700/50 rounded-xl"
                >
                  {/* Avatar with DiceBear fallback */}
                  {courier.profile?.profilePhoto ? (
                    <img
                      src={courier.profile.profilePhoto}
                      alt={courier.user?.name || 'Kurir'}
                      className="w-10 h-10 rounded-xl object-cover"
                    />
                  ) : (
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(courier.user?.name || 'Kurir')}&backgroundColor=6366f1,8b5cf6,a855f7`}
                      alt={courier.user?.name || 'Kurir'}
                      className="w-10 h-10 rounded-xl"
                    />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 
                      dark:text-white">
                      {courier.user?.name || 'Unknown'}
                    </p>
                    <div className="flex items-center space-x-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {courier.stats?.completed || 0} selesai
                      </span>
                      <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                      <span className="text-xs text-green-600">
                        {courier.stats?.onTimeRate || 0}% tepat waktu
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-gray-900 
                      dark:text-white">
                      ⭐ {courier.stats?.averageRating?.toFixed(1) || '0.0'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {courier.stats?.totalDeliveries || 0} total
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <p className="text-center text-gray-500 py-4">
                Belum ada data kurir
              </p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent Deliveries */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 
          flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
              Pengiriman Terbaru
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {recentDeliveries.length} pengiriman terakhir
            </p>
          </div>
          <Link
            href="/admin/deliveries"
            className="text-indigo-600 hover:text-indigo-700 text-sm font-medium 
              flex items-center space-x-1"
          >
            <span>Lihat Semua</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        {recentDeliveries.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-500">Belum ada pengiriman</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Tracking
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Pengirim → Penerima
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Kurir
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Waktu
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Biaya
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentDeliveries.map((delivery, index) => (
                  <motion.tr
                    key={delivery.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 
                      transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full 
                          ${getStatusColor(delivery.status)}`} />
                        <span className="ml-2 text-sm font-medium 
                          text-indigo-600">
                          #{delivery.trackingCode}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {delivery.senderName}
                      </div>
                      <div className="text-xs text-gray-500 flex items-center">
                        <span>→ {delivery.receiverName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      text-gray-600 dark:text-gray-300">
                      {delivery.courier?.user?.name || (
                        <span className="text-gray-400">Belum ditugaskan</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={delivery.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      text-gray-500">
                      {formatDistanceToNow(new Date(delivery.createdAt), 
                        { addSuffix: true, locale: id })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      font-medium text-gray-900 dark:text-white">
                      Rp {(delivery.totalCost || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <Link
                        href={`/admin/deliveries/${delivery.id}`}
                        className="inline-flex items-center space-x-1 
                          text-indigo-600 hover:text-indigo-700 
                          text-sm font-medium"
                      >
                        <span>Detail</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}