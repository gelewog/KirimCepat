'use client'

import { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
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
import { format, subDays, subMonths, startOfMonth, endOfMonth } from 'date-fns'
import { id } from 'date-fns/locale'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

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

interface CourierPerformance {
  id: string
  name: string
  email: string
  phone: string
  avatar?: string
  vehicleType: string | null
  vehicleNumber: string | null
  isVerified: boolean
  joinDate: string
  stats: {
    total: number
    completed: number
    failed: number
    inProgress: number
    totalRevenue: number
    averageRating: number
    onTimeRate: number
    totalDistance: number
  }
  dailyStats?: Array<{
    date: string
    completed: number
    revenue: number
  }>
}

interface CourierDetail extends CourierPerformance {
  deliveries: any[]
  performanceHistory: Array<{
    month: string
    completed: number
    revenue: number
    rating: number
  }>
}

type DateRangeType = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom'

export default function CourierReportsPage() {
  const router = useRouter()
  const [couriers, setCouriers] = useState<CourierPerformance[]>([])
  const [selectedCourier, setSelectedCourier] = useState<CourierDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [exportLoading, setExportLoading] = useState(false)
  const [dateRangeType, setDateRangeType] = useState<DateRangeType>('month')
  const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'))
  const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'))
  const [showModal, setShowModal] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortField, setSortField] = useState<keyof CourierPerformance['stats']>('totalRevenue')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [selectedVerification, setSelectedVerification] = useState<'all' | 'verified' | 'unverified'>('all')
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table')

  useEffect(() => {
    fetchCourierData()
  }, [dateRangeType, startDate, endDate])

  const fetchCourierData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        startDate,
        endDate,
        includeDailyStats: 'true'
      })
      
      const response = await fetch(`/api/couriers/report?${params.toString()}`)
      const data = await response.json()
      setCouriers(data.couriers || [])
    } catch (error) {
      console.error('Error fetching courier data:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCourierDetail = async (courierId: string) => {
    try {
      const params = new URLSearchParams({
        courierId,
        startDate,
        endDate,
        includeHistory: 'true'
      })
      
      const response = await fetch(`/api/couriers/report?${params.toString()}`)
      const data = await response.json()
      setSelectedCourier(data)
      setShowModal(true)
    } catch (error) {
      console.error('Error fetching courier detail:', error)
    }
  }

  const handleDateRangeChange = (range: DateRangeType) => {
    setDateRangeType(range)
    const now = new Date()
    
    switch (range) {
      case 'today':
        setStartDate(format(now, 'yyyy-MM-dd'))
        setEndDate(format(now, 'yyyy-MM-dd'))
        break
      case 'week':
        setStartDate(format(subDays(now, 7), 'yyyy-MM-dd'))
        setEndDate(format(now, 'yyyy-MM-dd'))
        break
      case 'month':
        setStartDate(format(startOfMonth(now), 'yyyy-MM-dd'))
        setEndDate(format(endOfMonth(now), 'yyyy-MM-dd'))
        break
      case 'quarter':
        setStartDate(format(subMonths(now, 3), 'yyyy-MM-dd'))
        setEndDate(format(now, 'yyyy-MM-dd'))
        break
      case 'year':
        setStartDate(format(subMonths(now, 12), 'yyyy-MM-dd'))
        setEndDate(format(now, 'yyyy-MM-dd'))
        break
    }
  }

  // Filter and sort couriers
  const filteredCouriers = useMemo(() => {
    return couriers
      .filter(courier => {
        const matchesSearch = courier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             courier.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             courier.phone?.includes(searchTerm)
        
        const matchesVerification = selectedVerification === 'all' ? true :
                                    selectedVerification === 'verified' ? courier.isVerified :
                                    !courier.isVerified
        
        return matchesSearch && matchesVerification
      })
      .sort((a, b) => {
        const aValue = a.stats[sortField]
        const bValue = b.stats[sortField]
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue
      })
  }, [couriers, searchTerm, selectedVerification, sortField, sortDirection])

  // Calculate summary statistics
  const summaryStats = useMemo(() => {
    return {
      totalCouriers: couriers.length,
      verifiedCouriers: couriers.filter(c => c.isVerified).length,
      totalDeliveries: couriers.reduce((sum, c) => sum + c.stats.total, 0),
      completedDeliveries: couriers.reduce((sum, c) => sum + c.stats.completed, 0),
      failedDeliveries: couriers.reduce((sum, c) => sum + c.stats.failed, 0),
      totalRevenue: couriers.reduce((sum, c) => sum + c.stats.totalRevenue, 0),
      averageRating: couriers.reduce((sum, c) => sum + c.stats.averageRating, 0) / couriers.length || 0,
      averageOnTime: couriers.reduce((sum, c) => sum + c.stats.onTimeRate, 0) / couriers.length || 0
    }
  }, [couriers])

  // Chart data for delivery status distribution
  const statusChartData = {
    labels: ['Selesai', 'Dalam Proses', 'Gagal'],
    datasets: [
      {
        data: [
          summaryStats.completedDeliveries,
          couriers.reduce((sum, c) => sum + c.stats.inProgress, 0),
          summaryStats.failedDeliveries
        ],
        backgroundColor: [
          'rgba(34, 197, 94, 0.8)',
          'rgba(234, 179, 8, 0.8)',
          'rgba(239, 68, 68, 0.8)'
        ],
        borderColor: [
          'rgb(34, 197, 94)',
          'rgb(234, 179, 8)',
          'rgb(239, 68, 68)'
        ],
        borderWidth: 1
      }
    ]
  }

  // Export functions
  const exportToExcel = () => {
    setExportLoading(true)
    const worksheet = XLSX.utils.json_to_sheet(
      filteredCouriers.map(c => ({
        'Nama Kurir': c.name,
        'Email': c.email,
        'Telepon': c.phone,
        'Kendaraan': `${c.vehicleType || '-'} ${c.vehicleNumber || ''}`,
        'Status': c.isVerified ? 'Terverifikasi' : 'Menunggu',
        'Total Pengiriman': c.stats.total,
        'Selesai': c.stats.completed,
        'Gagal': c.stats.failed,
        'Dalam Proses': c.stats.inProgress,
        'Pendapatan': c.stats.totalRevenue,
        'Rating Rata-rata': c.stats.averageRating.toFixed(1),
        'Tepat Waktu': `${c.stats.onTimeRate.toFixed(1)}%`,
        'Total Jarak': `${c.stats.totalDistance} km`
      }))
    )
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Courier Reports')
    XLSX.writeFile(workbook, `courier-report-${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
    setExportLoading(false)
  }

  const exportToPDF = () => {
    setExportLoading(true)
    const doc = new jsPDF()
    
    doc.setFontSize(18)
    doc.text('Laporan Performa Kurir', 14, 22)
    doc.setFontSize(11)
    doc.text(`Periode: ${format(new Date(startDate), 'dd MMM yyyy')} - ${format(new Date(endDate), 'dd MMM yyyy')}`, 14, 32)
    
    const tableData = filteredCouriers.map(c => [
      c.name,
      c.vehicleType || '-',
      c.isVerified ? 'Terverifikasi' : 'Menunggu',
      c.stats.total.toString(),
      c.stats.completed.toString(),
      c.stats.failed.toString(),
      `Rp ${c.stats.totalRevenue.toLocaleString('id-ID')}`,
      `${c.stats.onTimeRate.toFixed(1)}%`
    ])
    
    autoTable(doc, {
      head: [['Nama', 'Kendaraan', 'Status', 'Total', 'Selesai', 'Gagal', 'Pendapatan', 'Tepat Waktu']],
      body: tableData,
      startY: 40,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [41, 128, 185] }
    })
    
    doc.save(`courier-report-${format(new Date(), 'yyyy-MM-dd')}.pdf`)
    setExportLoading(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header dengan Statistik Ringkasan */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
            to-purple-600 bg-clip-text text-transparent">
            Laporan Performa Kurir
          </h1>
          <p className="text-gray-500 mt-1">
            Analisis dan monitoring performa kurir secara real-time
          </p>
        </div>
        
        {/* Export Buttons */}
        <div className="flex items-center space-x-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={exportToExcel}
            disabled={exportLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 
              hover:bg-green-700 text-white rounded-xl transition-all 
              disabled:opacity-50 disabled:cursor-not-allowed shadow-lg 
              hover:shadow-xl"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Excel</span>
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={exportToPDF}
            disabled={exportLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 
              hover:bg-red-700 text-white rounded-xl transition-all 
              disabled:opacity-50 disabled:cursor-not-allowed shadow-lg 
              hover:shadow-xl"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <span>PDF</span>
          </motion.button>
        </div>
      </div>

      {/* Summary Cards dengan Animasi */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 
            hover:shadow-xl transition-all border-l-4 border-blue-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Kurir</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                {summaryStats.totalCouriers}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {summaryStats.verifiedCouriers} terverifikasi
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 
              rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600 dark:text-blue-400" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 
            hover:shadow-xl transition-all border-l-4 border-green-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Pengiriman</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                {summaryStats.totalDeliveries}
              </p>
              <p className="text-xs text-green-600 mt-2">
                {summaryStats.completedDeliveries} selesai
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 
              rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600 dark:text-green-400" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 
            hover:shadow-xl transition-all border-l-4 border-purple-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total Pendapatan</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                Rp {(summaryStats.totalRevenue / 1000000).toFixed(1)}Jt
              </p>
              <p className="text-xs text-gray-500 mt-2">
                {summaryStats.completedDeliveries} transaksi
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 
              rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600 dark:text-purple-400" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 
            hover:shadow-xl transition-all border-l-4 border-yellow-500"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Rating & Tepat Waktu</p>
              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                {summaryStats.averageRating.toFixed(1)} ⭐
              </p>
              <p className="text-xs text-yellow-600 mt-2">
                {summaryStats.averageOnTime.toFixed(1)}% tepat waktu
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/20 
              rounded-xl flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600 dark:text-yellow-400" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Delivery Status Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 
            lg:col-span-1"
        >
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Status Pengiriman
          </h3>
          <div className="h-64">
            <Doughnut 
              data={statusChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: 'bottom'
                  }
                }
              }}
            />
          </div>
        </motion.div>

        {/* Daily Performance Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 
            lg:col-span-2"
        >
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Performa Harian
          </h3>
          <div className="h-64">
            <Line
              data={{
                labels: couriers[0]?.dailyStats?.map(d => 
                  format(new Date(d.date), 'dd MMM')
                ) || [],
                datasets: [
                  {
                    label: 'Pengiriman Selesai',
                    data: couriers[0]?.dailyStats?.map(d => d.completed) || [],
                    borderColor: 'rgb(34, 197, 94)',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    fill: true,
                    tension: 0.4
                  },
                  {
                    label: 'Pendapatan (Rp)',
                    data: couriers[0]?.dailyStats?.map(d => d.revenue / 1000) || [],
                    borderColor: 'rgb(168, 85, 247)',
                    backgroundColor: 'rgba(168, 85, 247, 0.1)',
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  y: {
                    beginAtZero: true,
                    title: {
                      display: true,
                      text: 'Jumlah Pengiriman'
                    }
                  },
                  y1: {
                    beginAtZero: true,
                    position: 'right',
                    title: {
                      display: true,
                      text: 'Pendapatan (ribu)'
                    },
                    grid: {
                      drawOnChartArea: false
                    }
                  }
                }
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* Filter Controls */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Date Range Selector */}
          <div className="flex flex-wrap items-center gap-2">
            {(['today', 'week', 'month', 'quarter', 'year'] as DateRangeType[]).map((range) => (
              <motion.button
                key={range}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDateRangeChange(range)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${dateRangeType === range
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
              >
                {range === 'today' && 'Hari Ini'}
                {range === 'week' && 'Minggu Ini'}
                {range === 'month' && 'Bulan Ini'}
                {range === 'quarter' && '3 Bulan'}
                {range === 'year' && 'Tahun Ini'}
              </motion.button>
            ))}
          </div>

          {/* Custom Date Range */}
          {dateRangeType === 'custom' && (
            <div className="flex items-center space-x-4">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border border-gray-300 dark:border-gray-600 
                  rounded-xl px-4 py-2 bg-white dark:bg-gray-700 
                  text-gray-900 dark:text-white focus:ring-2 
                  focus:ring-indigo-500 focus:border-transparent"
              />
              <span className="text-gray-500">s/d</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border border-gray-300 dark:border-gray-600 
                  rounded-xl px-4 py-2 bg-white dark:bg-gray-700 
                  text-gray-900 dark:text-white focus:ring-2 
                  focus:ring-indigo-500 focus:border-transparent"
              />
            </div>
          )}

          {/* Search and Filter */}
          <div className="flex items-center space-x-3">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari kurir..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 
                  rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                  focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" 
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>

            <select
              value={selectedVerification}
              onChange={(e) => setSelectedVerification(e.target.value as any)}
              className="border border-gray-300 dark:border-gray-600 
                rounded-xl px-4 py-2 bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="verified">Terverifikasi</option>
              <option value="unverified">Menunggu Verifikasi</option>
            </select>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 dark:bg-gray-700 
              rounded-xl p-1">
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-lg transition-all
                  ${viewMode === 'table' 
                    ? 'bg-white dark:bg-gray-600 shadow-sm' 
                    : 'text-gray-500'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-lg transition-all
                  ${viewMode === 'grid' 
                    ? 'bg-white dark:bg-gray-600 shadow-sm' 
                    : 'text-gray-500'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Data Table/Grid View */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
      >
        {loading ? (
          <div className="p-12 text-center">
            <div className="inline-block animate-spin rounded-full h-8 w-8 
              border-4 border-indigo-500 border-t-transparent"></div>
            <p className="text-gray-500 mt-4">Memuat data...</p>
          </div>
        ) : filteredCouriers.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" 
              stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-500">Tidak ada data kurir</p>
          </div>
        ) : viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900/50">
                <tr>
                  {['Kurir', 'Kontak', 'Kendaraan', 'Status', 'Total', 'Selesai', 'Gagal', 'Pendapatan', 'Rating', 'Aksi'].map((header, i) => (
                    <th key={i} className="px-6 py-4 text-left text-xs font-medium 
                      text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredCouriers.map((courier, index) => (
                  <motion.tr
                    key={courier.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 
                      transition-colors cursor-pointer"
                    onClick={() => fetchCourierDetail(courier.id)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {courier.avatar ? (
                          <img
                            src={courier.avatar}
                            alt={courier.name}
                            className="w-10 h-10 rounded-xl object-cover"
                          />
                        ) : (
                          <img
                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(courier.name)}&backgroundColor=6366f1,8b5cf6,a855f7`}
                            alt={courier.name}
                            className="w-10 h-10 rounded-xl"
                          />
                        )}
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900 
                            dark:text-white">
                            {courier.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            ID: {String(courier.id).slice(0, 8)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm text-gray-900 dark:text-white">
                        {courier.email}
                      </p>
                      <p className="text-xs text-gray-500">
                        {courier.phone || '-'}
                      </p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 
                      dark:text-gray-300">
                      {courier.vehicleType || '-'}
                      {courier.vehicleNumber && (
                        <span className="text-xs text-gray-500 block">
                          {courier.vehicleNumber}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 
                        rounded-lg text-xs font-medium
                        ${courier.isVerified 
                          ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 dark:from-green-900/30 dark:to-green-900/30 dark:text-green-400' 
                          : 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 dark:from-yellow-900/30 dark:to-yellow-900/30 dark:text-yellow-400'
                        }`}>
                        {courier.isVerified ? '✓ Terverifikasi' : '⏳ Menunggu'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      font-semibold text-gray-900 dark:text-white">
                      {courier.stats.total}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      text-green-600 dark:text-green-400">
                      {courier.stats.completed}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      text-red-600 dark:text-red-400">
                      {courier.stats.failed}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      font-semibold text-gray-900 dark:text-white">
                      Rp {courier.stats.totalRevenue.toLocaleString('id-ID')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-medium text-gray-900 
                          dark:text-white mr-2">
                          {courier.stats?.averageRating?.toFixed(1) || '0.0'}
                        </span>
                        <div className="flex">
                          {[1,2,3,4,5].map((star) => (
                            <svg key={star} className={`w-4 h-4 ${
                              star <= Math.round(courier.stats?.averageRating || 0)
                                ? 'text-yellow-400'
                                : 'text-gray-300 dark:text-gray-600'
                            }`} fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          // Grid View
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
            {filteredCouriers.map((courier, index) => (
              <motion.div
                key={courier.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-gradient-to-br from-gray-50 to-gray-100 
                  dark:from-gray-800 dark:to-gray-900 rounded-2xl p-6 
                  shadow-lg hover:shadow-xl transition-all cursor-pointer
                  border border-gray-200 dark:border-gray-700"
                onClick={() => fetchCourierDetail(courier.id)}
              >
                <div className="flex items-center space-x-4 mb-4">
                  {courier.avatar ? (
                    <img
                      src={courier.avatar}
                      alt={courier.name}
                      className="w-16 h-16 rounded-2xl object-cover"
                    />
                  ) : (
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(courier.name)}&backgroundColor=6366f1,8b5cf6,a855f7`}
                      alt={courier.name}
                      className="w-16 h-16 rounded-2xl"
                    />
                  )}
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 
                      dark:text-white">
                      {courier.name}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {courier.email}
                    </p>
                    <span className={`inline-block mt-2 px-2 py-1 
                      rounded-lg text-xs font-medium
                      ${courier.isVerified 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      }`}>
                      {courier.isVerified ? 'Terverifikasi' : 'Menunggu'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center p-3 bg-white dark:bg-gray-800 
                    rounded-xl">
                    <p className="text-2xl font-bold text-indigo-600">
                      {courier.stats.completed}
                    </p>
                    <p className="text-xs text-gray-500">Selesai</p>
                  </div>
                  <div className="text-center p-3 bg-white dark:bg-gray-800 
                    rounded-xl">
                    <p className="text-2xl font-bold text-green-600">
                      Rp {(courier.stats.totalRevenue / 1000).toFixed(0)}K
                    </p>
                    <p className="text-xs text-gray-500">Pendapatan</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Rating</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                          {courier.stats?.averageRating?.toFixed(1) || '0.0'} ⭐
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Tepat Waktu</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {courier.stats?.onTimeRate?.toFixed(1) || '0.0'}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Total Jarak</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {courier.stats?.totalDistance || 0} km
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200 
                  dark:border-gray-700">
                  <button className="w-full py-2 text-sm text-indigo-600 
                    hover:text-indigo-700 font-medium">
                    Lihat Detail →
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Detail Modal */}
      <AnimatePresence>
        {showModal && selectedCourier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl 
                max-w-6xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-white dark:bg-gray-900 
                border-b border-gray-200 dark:border-gray-700 p-6 
                flex items-center justify-between z-10">
                <div className="flex items-center space-x-4">
                  {selectedCourier?.avatar ? (
                    <img
                      src={selectedCourier.avatar}
                      alt={selectedCourier.name}
                      className="w-16 h-16 rounded-2xl object-cover"
                    />
                  ) : (
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedCourier?.name || 'Kurir')}&backgroundColor=6366f1,8b5cf6,a855f7`}
                      alt={selectedCourier?.name}
                      className="w-16 h-16 rounded-2xl"
                    />
                  )}
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 
                      dark:text-white">
                      {selectedCourier.name}
                    </h2>
                    <p className="text-gray-500">{selectedCourier.email}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium
                        ${selectedCourier.isVerified 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'}`}>
                        {selectedCourier.isVerified ? 'Terverifikasi' : 'Menunggu Verifikasi'}
                      </span>
                      <span className="text-sm text-gray-500">
                        Bergabung: {selectedCourier?.joinDate ? format(new Date(selectedCourier.joinDate), 'dd MMM yyyy', { locale: id }) : '-'}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 
                    rounded-xl transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-500" fill="none" 
                    stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Performance Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 
                    dark:from-blue-900/20 dark:to-blue-900/30 rounded-xl p-4">
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Total Pengiriman
                    </p>
                    <p className="text-3xl font-bold text-blue-700 
                      dark:text-blue-300">
                      {selectedCourier?.stats?.total || 0}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 
                    dark:from-green-900/20 dark:to-green-900/30 rounded-xl p-4">
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Selesai
                    </p>
                    <p className="text-3xl font-bold text-green-700 
                      dark:text-green-300">
                      {selectedCourier?.stats?.completed || 0}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 
                    dark:from-purple-900/20 dark:to-purple-900/30 rounded-xl p-4">
                    <p className="text-sm text-purple-600 dark:text-purple-400">
                      Pendapatan
                    </p>
                    <p className="text-3xl font-bold text-purple-700 
                      dark:text-purple-300">
                      Rp {((selectedCourier?.stats?.totalRevenue || 0) / 1000000).toFixed(1)}Jt
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 
                    dark:from-yellow-900/20 dark:to-yellow-900/30 rounded-xl p-4">
                    <p className="text-sm text-yellow-600 dark:text-yellow-400">
                      Rating
                    </p>
                    <p className="text-3xl font-bold text-yellow-700 
                      dark:text-yellow-300">
                      {(selectedCourier?.stats?.averageRating || 0).toFixed(1)}
                    </p>
                  </div>
                </div>

                {/* Performance Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Monthly Performance */}
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-gray-800 
                      dark:text-white mb-4">
                      Performa Bulanan
                    </h3>
                    <div className="h-64">
                      <Bar
                        data={{
                          labels: selectedCourier.performanceHistory?.map(h => 
                            format(new Date(h.month), 'MMM yyyy')
                          ) || [],
                          datasets: [
                            {
                              label: 'Pengiriman',
                              data: selectedCourier.performanceHistory?.map(h => h.completed) || [],
                              backgroundColor: 'rgba(99, 102, 241, 0.8)',
                              borderRadius: 8
                            }
                          ]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              display: false
                            }
                          }
                        }}
                      />
                    </div>
                  </div>

                  {/* Delivery Status Distribution */}
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4">
                    <h3 className="text-lg font-semibold text-gray-800 
                      dark:text-white mb-4">
                      Distribusi Status
                    </h3>
                    <div className="h-64">
                      <Doughnut
                        data={{
                          labels: ['Selesai', 'Dalam Proses', 'Gagal'],
                          datasets: [
                            {
                              data: [
                                selectedCourier?.stats?.completed || 0,
                                selectedCourier?.stats?.inProgress || 0,
                                selectedCourier?.stats?.failed || 0
                              ],
                              backgroundColor: [
                                'rgba(34, 197, 94, 0.8)',
                                'rgba(234, 179, 8, 0.8)',
                                'rgba(239, 68, 68, 0.8)'
                              ],
                              borderWidth: 0
                            }
                          ]
                        }}
                        options={{
                          responsive: true,
                          maintainAspectRatio: false,
                          plugins: {
                            legend: {
                              position: 'bottom'
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Recent Deliveries */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 
                    dark:text-white mb-4">
                    Riwayat Pengiriman Terbaru
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium 
                            text-gray-500 uppercase">Kode</th>
                          <th className="px-4 py-3 text-left text-xs font-medium 
                            text-gray-500 uppercase">Penerima</th>
                          <th className="px-4 py-3 text-left text-xs font-medium 
                            text-gray-500 uppercase">Alamat</th>
                          <th className="px-4 py-3 text-left text-xs font-medium 
                            text-gray-500 uppercase">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium 
                            text-gray-500 uppercase">Biaya</th>
                          <th className="px-4 py-3 text-left text-xs font-medium 
                            text-gray-500 uppercase">Tanggal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 
                        dark:divide-gray-700">
                        {selectedCourier.deliveries?.slice(0, 10).map((delivery, i) => (
                          <motion.tr
                            key={delivery.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                          >
                            <td className="px-4 py-3 text-sm font-medium 
                              text-indigo-600">
                              #{delivery.trackingCode}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900 
                              dark:text-white">
                              {delivery.receiverName}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500 
                              max-w-xs truncate">
                              {delivery.destinationAddress}
                            </td>
                            <td className="px-4 py-3">
                              <span className={`px-2 py-1 rounded-lg text-xs font-medium
                                ${delivery.status === 'TERKIRIM' 
                                  ? 'bg-green-100 text-green-800' 
                                  : delivery.status === 'GAGAL'
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-yellow-100 text-yellow-800'}`}>
                                {delivery.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900 
                              dark:text-white">
                              Rp {(delivery.totalCost || 0).toLocaleString('id-ID')}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-500">
                              {format(new Date(delivery.createdAt), 'dd MMM yyyy')}
                            </td>
                          </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}