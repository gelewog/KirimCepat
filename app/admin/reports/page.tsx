'use client'

import { useEffect, useState, useMemo } from 'react'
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
import { format, subDays, subMonths, startOfMonth, endOfMonth, parseISO } from 'date-fns'
import { id } from 'date-fns/locale'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { DeliveryExport } from '@/lib/exportUtils'
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css"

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

interface ReportData {
  data: DeliveryExport[]
  total: number
  summary: {
    totalDeliveries: number
    completed: number
    failed: number
    inProgress: number
    totalRevenue: number
    averageDeliveryTime: number
    onTimeRate: number
    customerSatisfaction: number
  }
  breakdown: {
    byStatus: { status: string; count: number; revenue: number }[]
    byCourier: { courier: string; deliveries: number; revenue: number }[]
    byVehicle: { vehicle: string; count: number }[]
    daily: { date: string; count: number; revenue: number }[]
  }
}

type PeriodType = 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom'
type ChartType = 'line' | 'bar' | 'pie'
type GroupByType = 'day' | 'week' | 'month' | 'courier' | 'status' | 'vehicle'

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodType>('month')
  const [startDate, setStartDate] = useState<Date | null>(startOfMonth(new Date()))
  const [endDate, setEndDate] = useState<Date | null>(new Date())
  const [groupBy, setGroupBy] = useState<GroupByType>('day')
  const [chartType, setChartType] = useState<ChartType>('line')
  const [selectedCourier, setSelectedCourier] = useState<string>('all')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)
  const [showExportModal, setShowExportModal] = useState(false)
  const [exportFormat, setExportFormat] = useState<'excel' | 'pdf' | 'csv'>('excel')
  const [includeCharts, setIncludeCharts] = useState(true)
  const [includeSummary, setIncludeSummary] = useState(true)
  const [includeDetails, setIncludeDetails] = useState(true)

  useEffect(() => {
    fetchReportData()
  }, [selectedPeriod, startDate, endDate])

  const fetchReportData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (startDate) params.append('startDate', format(startDate, 'yyyy-MM-dd'))
      if (endDate) params.append('endDate', format(endDate, 'yyyy-MM-dd'))
      params.append('includeBreakdown', 'true')
      
      const response = await fetch(`/api/deliveries/report?${params.toString()}`)
      const data = await response.json()
      setReportData(data)
    } catch (error) {
      console.error('Error fetching report data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handlePeriodChange = (period: PeriodType) => {
    setSelectedPeriod(period)
    const now = new Date()
    
    switch (period) {
      case 'today':
        setStartDate(now)
        setEndDate(now)
        break
      case 'week':
        setStartDate(subDays(now, 7))
        setEndDate(now)
        break
      case 'month':
        setStartDate(startOfMonth(now))
        setEndDate(endOfMonth(now))
        break
      case 'quarter':
        setStartDate(subMonths(now, 3))
        setEndDate(now)
        break
      case 'year':
        setStartDate(subMonths(now, 12))
        setEndDate(now)
        break
    }
  }

  // Filtered data berdasarkan courier dan status
  const filteredData = useMemo(() => {
    if (!reportData?.data) return []
    
    return reportData.data.filter(item => {
      const matchCourier = selectedCourier === 'all' || item['Nama Kurir'] === selectedCourier
      const matchStatus = selectedStatus === 'all' || item['Status'] === selectedStatus
      return matchCourier && matchStatus
    })
  }, [reportData, selectedCourier, selectedStatus])

  // Data untuk chart berdasarkan groupBy
  const chartData = useMemo(() => {
    if (!filteredData.length) return null

    let labels: string[] = []
    let values: number[] = []
    let revenues: number[] = []

    switch (groupBy) {
      case 'day':
        const dailyMap = new Map()
        filteredData.forEach(item => {
          const date = item['Tanggal']
          dailyMap.set(date, (dailyMap.get(date) || 0) + 1)
        })
        labels = Array.from(dailyMap.keys()).sort()
        values = Array.from(dailyMap.values())
        break

      case 'status':
        const statusMap = new Map()
        filteredData.forEach(item => {
          const status = item['Status']
          statusMap.set(status, (statusMap.get(status) || 0) + 1)
        })
        labels = Array.from(statusMap.keys())
        values = Array.from(statusMap.values())
        break

      case 'courier':
        const courierMap = new Map()
        filteredData.forEach(item => {
          const courier = item['Nama Kurir'] || 'Belum Ditugaskan'
          courierMap.set(courier, (courierMap.get(courier) || 0) + 1)
        })
        labels = Array.from(courierMap.keys())
        values = Array.from(courierMap.values())
        break

      case 'vehicle':
        const vehicleMap = new Map()
        filteredData.forEach(item => {
          const vehicle = item['Jenis Kendaraan'] || 'Tidak Diketahui'
          vehicleMap.set(vehicle, (vehicleMap.get(vehicle) || 0) + 1)
        })
        labels = Array.from(vehicleMap.keys())
        values = Array.from(vehicleMap.values())
        break
    }

    return { labels, values, revenues }
  }, [filteredData, groupBy])

  const handleExport = async () => {
    setExporting(true)
    try {
      const filename = `laporan-pengiriman-${format(new Date(), 'yyyy-MM-dd-HHmm')}`
      
      // Prepare data berdasarkan filter
      let exportData = filteredData
      
      if (exportFormat === 'excel') {
        const wb = XLSX.utils.book_new()
        
        // Summary Sheet
        if (includeSummary && reportData?.summary) {
          const summaryData = [
            ['Ringkasan Laporan'],
            ['Periode', `${format(startDate!, 'dd MMM yyyy')} - ${format(endDate!, 'dd MMM yyyy')}`],
            ['Total Pengiriman', reportData.summary.totalDeliveries],
            ['Selesai', reportData.summary.completed],
            ['Gagal', reportData.summary.failed],
            ['Dalam Proses', reportData.summary.inProgress],
            ['Total Pendapatan', `Rp ${reportData.summary.totalRevenue.toLocaleString('id-ID')}`],
            ['Rata-rata Waktu', `${reportData.summary.averageDeliveryTime} menit`],
            ['Tepat Waktu', `${reportData.summary.onTimeRate}%`],
          ]
          const wsSummary = XLSX.utils.aoa_to_sheet(summaryData)
          XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan')
        }
        
        // Breakdown Sheets
        if (reportData?.breakdown) {
          // Status Breakdown
          if (reportData.breakdown.byStatus) {
            const statusSheet = XLSX.utils.json_to_sheet(
              reportData.breakdown.byStatus.map(s => ({
                Status: s.status,
                Jumlah: s.count,
                Pendapatan: `Rp ${s.revenue.toLocaleString('id-ID')}`
              }))
            )
            XLSX.utils.book_append_sheet(wb, statusSheet, 'Per Status')
          }
          
          // Courier Breakdown
          if (reportData.breakdown.byCourier) {
            const courierSheet = XLSX.utils.json_to_sheet(
              reportData.breakdown.byCourier.map(c => ({
                Kurir: c.courier,
                Pengiriman: c.deliveries,
                Pendapatan: `Rp ${c.revenue.toLocaleString('id-ID')}`
              }))
            )
            XLSX.utils.book_append_sheet(wb, courierSheet, 'Per Kurir')
          }
        }
        
        // Details Sheet
        if (includeDetails) {
          const detailsSheet = XLSX.utils.json_to_sheet(exportData)
          XLSX.utils.book_append_sheet(wb, detailsSheet, 'Detail')
        }
        
        XLSX.writeFile(wb, `${filename}.xlsx`)
      }
      
      else if (exportFormat === 'pdf') {
        const doc = new jsPDF()
        let yPos = 20
        
        // Title
        doc.setFontSize(18)
        doc.text('Laporan Pengiriman', 14, yPos)
        yPos += 10
        
        // Period
        doc.setFontSize(11)
        doc.text(`Periode: ${format(startDate!, 'dd MMM yyyy')} - ${format(endDate!, 'dd MMM yyyy')}`, 14, yPos)
        yPos += 10
        
        // Summary
        if (includeSummary && reportData?.summary) {
          doc.setFontSize(14)
          doc.text('Ringkasan', 14, yPos)
          yPos += 10
          
          doc.setFontSize(10)
          const summaryLines = [
            `Total Pengiriman: ${reportData.summary.totalDeliveries}`,
            `Selesai: ${reportData.summary.completed}`,
            `Gagal: ${reportData.summary.failed}`,
            `Dalam Proses: ${reportData.summary.inProgress}`,
            `Total Pendapatan: Rp ${reportData.summary.totalRevenue.toLocaleString('id-ID')}`,
            `Tepat Waktu: ${reportData.summary.onTimeRate}%`,
          ]
          
          summaryLines.forEach(line => {
            doc.text(line, 14, yPos)
            yPos += 7
          })
          yPos += 5
        }
        
        // Details Table
        if (includeDetails && exportData.length > 0) {
          const tableData = exportData.map(item => [
            item['Kode Tracking'],
            item['Tanggal'],
            item['Nama Pengirim'],
            item['Nama Penerima'],
            item['Nama Kurir'] || '-',
            item['Status'],
            `Rp ${(item['Biaya'] || 0).toLocaleString('id-ID')}`
          ])
          
          autoTable(doc, {
            head: [['Tracking', 'Tanggal', 'Pengirim', 'Penerima', 'Kurir', 'Status', 'Biaya']],
            body: tableData,
            startY: yPos,
            styles: { fontSize: 8 },
            headStyles: { fillColor: [79, 70, 229] }
          })
        }
        
        doc.save(`${filename}.pdf`)
      }
      
    } catch (error) {
      console.error('Error exporting:', error)
      alert('Gagal mengekspor laporan')
    } finally {
      setExporting(false)
      setShowExportModal(false)
    }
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
            Laporan & Analitik
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Analisis data pengiriman dan performa bisnis
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {/* Export Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowExportModal(true)}
            disabled={exporting || !reportData?.data?.length}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
              from-green-600 to-emerald-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" 
                strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Export Laporan</span>
          </motion.button>

          {/* Filter Toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2 bg-white rounded-xl shadow-lg hover:shadow-xl 
              transition-all"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" 
                strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(['today', 'week', 'month', 'quarter', 'year', 'custom'] as PeriodType[]).map((period) => (
              <button
                key={period}
                onClick={() => handlePeriodChange(period)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
                  ${selectedPeriod === period
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                {period === 'today' && 'Hari Ini'}
                {period === 'week' && '7 Hari'}
                {period === 'month' && '30 Hari'}
                {period === 'quarter' && '3 Bulan'}
                {period === 'year' && '1 Tahun'}
                {period === 'custom' && 'Custom'}
              </button>
            ))}
          </div>

          {selectedPeriod === 'custom' && (
            <div className="flex items-center space-x-4">
              <DatePicker
                selected={startDate}
                onChange={(date) => setStartDate(date)}
                selectsStart
                startDate={startDate}
                endDate={endDate}
                className="border border-gray-300 rounded-lg px-3 py-2"
                placeholderText="Tanggal Mulai"
              />
              <span className="text-gray-500">-</span>
              <DatePicker
                selected={endDate}
                onChange={(date) => setEndDate(date)}
                selectsEnd
                startDate={startDate}
                endDate={endDate}
                minDate={startDate}
                className="border border-gray-300 rounded-lg px-3 py-2"
                placeholderText="Tanggal Akhir"
              />
            </div>
          )}
        </div>
      </div>

      {/* Advanced Filters */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 overflow-hidden"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Group By
                </label>
                <select
                  value={groupBy}
                  onChange={(e) => setGroupBy(e.target.value as GroupByType)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="day">Per Hari</option>
                  <option value="week">Per Minggu</option>
                  <option value="month">Per Bulan</option>
                  <option value="status">Per Status</option>
                  <option value="courier">Per Kurir</option>
                  <option value="vehicle">Per Kendaraan</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Chart Type
                </label>
                <select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value as ChartType)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="line">Line Chart</option>
                  <option value="bar">Bar Chart</option>
                  <option value="pie">Pie Chart</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter Kurir
                </label>
                <select
                  value={selectedCourier}
                  onChange={(e) => setSelectedCourier(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="all">Semua Kurir</option>
                  {reportData?.breakdown?.byCourier?.map(c => (
                    <option key={c.courier} value={c.courier}>{c.courier}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filter Status
                </label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value="all">Semua Status</option>
                  <option value="TERKIRIM">Terkirim</option>
                  <option value="DALAM_PERJALANAN">Dalam Perjalanan</option>
                  <option value="MENUNGGU">Menunggu</option>
                  <option value="GAGAL">Gagal</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Cards */}
      {reportData?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-indigo-500 to-purple-600 
              rounded-2xl p-6 shadow-lg text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Total Pengiriman</p>
                <p className="text-3xl font-bold mt-1">
                  {reportData.summary.totalDeliveries}
                </p>
                <p className="text-white/60 text-xs mt-2">
                  {reportData.summary.completed} selesai
                </p>
              </div>
              <span className="text-4xl">📦</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-green-500 to-emerald-600 
              rounded-2xl p-6 shadow-lg text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Pendapatan</p>
                <p className="text-3xl font-bold mt-1">
                  Rp {(reportData.summary.totalRevenue / 1000000).toFixed(1)}Jt
                </p>
                <p className="text-white/60 text-xs mt-2">
                  Rata-rata Rp {(reportData.summary.totalRevenue / reportData.summary.totalDeliveries / 1000).toFixed(0)}K/pengiriman
                </p>
              </div>
              <span className="text-4xl">💰</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-blue-500 to-cyan-600 
              rounded-2xl p-6 shadow-lg text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Tepat Waktu</p>
                <p className="text-3xl font-bold mt-1">
                  {reportData.summary.onTimeRate}%
                </p>
                <p className="text-white/60 text-xs mt-2">
                  Rata-rata {reportData.summary.averageDeliveryTime} menit
                </p>
              </div>
              <span className="text-4xl">⏱️</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-yellow-500 to-orange-600 
              rounded-2xl p-6 shadow-lg text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">Kepuasan</p>
                <p className="text-3xl font-bold mt-1">
                  {reportData.summary.customerSatisfaction}%
                </p>
                <p className="text-white/60 text-xs mt-2">
                  Dari {reportData.summary.completed} ulasan
                </p>
              </div>
              <span className="text-4xl">⭐</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 lg:col-span-2"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white">
              Analisis Pengiriman
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500">
                {filteredData.length} data
              </span>
            </div>
          </div>
          
          {chartData && (
            <div className="h-80">
              {chartType === 'line' && (
                <Line
                  data={{
                    labels: chartData.labels,
                    datasets: [
                      {
                        label: 'Jumlah Pengiriman',
                        data: chartData.values,
                        borderColor: 'rgb(99, 102, 241)',
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        fill: true,
                        tension: 0.4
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
              )}
              
              {chartType === 'bar' && (
                <Bar
                  data={{
                    labels: chartData.labels,
                    datasets: [
                      {
                        label: 'Jumlah Pengiriman',
                        data: chartData.values,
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
              )}
              
              {chartType === 'pie' && (
                <Doughnut
                  data={{
                    labels: chartData.labels,
                    datasets: [
                      {
                        data: chartData.values,
                        backgroundColor: [
                          'rgba(99, 102, 241, 0.8)',
                          'rgba(16, 185, 129, 0.8)',
                          'rgba(245, 158, 11, 0.8)',
                          'rgba(239, 68, 68, 0.8)',
                          'rgba(139, 92, 246, 0.8)',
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
              )}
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
            Distribusi Status
          </h3>
          
          {reportData?.breakdown?.byStatus && (
            <div className="space-y-4">
              {reportData.breakdown.byStatus.map((item, index) => {
                const percentage = (item.count / reportData.summary.totalDeliveries) * 100
                return (
                  <div key={item.status}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{item.status}</span>
                      <span className="font-medium">{item.count} ({percentage.toFixed(1)}%)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: 0.1 * index }}
                        className={`h-2 rounded-full ${
                          item.status === 'TERKIRIM' ? 'bg-green-500' :
                          item.status === 'GAGAL' ? 'bg-red-500' :
                          item.status === 'DALAM_PERJALANAN' ? 'bg-yellow-500' :
                          'bg-gray-500'
                        }`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Breakdown Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Courier Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Performa Kurir
          </h3>
          
          <div className="space-y-3">
            {reportData?.breakdown?.byCourier.map((courier, index) => (
              <motion.div
                key={courier.courier}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * index }}
                className="flex items-center justify-between p-3 bg-gray-50 
                  dark:bg-gray-700/50 rounded-xl"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {courier.courier}
                  </p>
                  <p className="text-sm text-gray-500">
                    {courier.deliveries} pengiriman
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-indigo-600">
                    Rp {courier.revenue.toLocaleString('id-ID')}
                  </p>
                  <p className="text-xs text-gray-500">
                    Rata-rata Rp {(courier.revenue / courier.deliveries / 1000).toFixed(0)}K
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Vehicle Usage */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Penggunaan Kendaraan
          </h3>
          
          {reportData?.breakdown?.byVehicle && (
            <div className="space-y-3">
              {reportData.breakdown.byVehicle.map((vehicle, index) => {
                const percentage = (vehicle.count / reportData.summary.totalDeliveries) * 100
                return (
                  <div key={vehicle.vehicle}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{vehicle.vehicle}</span>
                      <span className="font-medium">{vehicle.count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        transition={{ duration: 1, delay: 0.1 * index }}
                        className="h-2 rounded-full bg-indigo-500"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Data Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 
          flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
              Detail Pengiriman
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Menampilkan {filteredData.length} dari {reportData?.total || 0} data
            </p>
          </div>
        </div>

        {filteredData.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" 
                strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p className="text-gray-500">Tidak ada data</p>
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
                    Tanggal
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Pengirim
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Penerima
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Kurir
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium 
                    text-gray-500 uppercase tracking-wider">
                    Biaya
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredData.slice(0, 20).map((item, index) => (
                  <motion.tr
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/50 
                      transition-colors"
                  >
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      font-mono text-indigo-600">
                      {item['Kode Tracking']}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      text-gray-600 dark:text-gray-300">
                      {item['Tanggal']}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 
                      dark:text-gray-300">
                      {item['Nama Pengirim']}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 
                      dark:text-gray-300">
                      {item['Nama Penerima']}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 
                      dark:text-gray-300">
                      {item['Nama Kurir'] || '-'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 
                        rounded-lg text-xs font-medium
                        ${item['Status'] === 'TERKIRIM' ? 'bg-green-100 text-green-800' :
                          item['Status'] === 'GAGAL' ? 'bg-red-100 text-red-800' :
                          item['Status'] === 'DALAM_PERJALANAN' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'}`}>
                        {item['Status']}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm 
                      text-right font-medium text-gray-900 dark:text-white">
                      Rp {(item['Biaya'] || 0).toLocaleString('id-ID')}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {filteredData.length > 20 && (
          <div className="p-4 text-center text-sm text-gray-500 border-t 
            dark:border-gray-700">
            Menampilkan 20 dari {filteredData.length} data. 
            Silahkan export untuk melihat semua data.
          </div>
        )}
      </motion.div>

      {/* Export Modal */}
      <AnimatePresence>
        {showExportModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => setShowExportModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-md w-full overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <h2 className="text-xl font-bold text-gray-900 
                  dark:text-white mb-4">
                  Export Laporan
                </h2>

                <div className="space-y-4">
                  {/* Format Selection */}
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Format File
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => setExportFormat('excel')}
                        className={`p-3 border-2 rounded-xl text-center
                          ${exportFormat === 'excel'
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-gray-300'
                          }`}
                      >
                        <span className="text-2xl block mb-1">📊</span>
                        <span className="text-xs">Excel</span>
                      </button>
                      <button
                        onClick={() => setExportFormat('pdf')}
                        className={`p-3 border-2 rounded-xl text-center
                          ${exportFormat === 'pdf'
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 hover:border-gray-300'
                          }`}
                      >
                        <span className="text-2xl block mb-1">📄</span>
                        <span className="text-xs">PDF</span>
                      </button>
                      <button
                        onClick={() => setExportFormat('csv')}
                        className={`p-3 border-2 rounded-xl text-center
                          ${exportFormat === 'csv'
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                          }`}
                      >
                        <span className="text-2xl block mb-1">📃</span>
                        <span className="text-xs">CSV</span>
                      </button>
                    </div>
                  </div>

                  {/* Include Options */}
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Sertakan
                    </label>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={includeSummary}
                          onChange={(e) => setIncludeSummary(e.target.checked)}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Ringkasan
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={includeCharts}
                          onChange={(e) => setIncludeCharts(e.target.checked)}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Charts (Excel only)
                        </span>
                      </label>
                      <label className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={includeDetails}
                          onChange={(e) => setIncludeDetails(e.target.checked)}
                          className="w-4 h-4 text-indigo-600 rounded"
                        />
                        <span className="text-sm text-gray-700">
                          Detail Data
                        </span>
                      </label>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 
                    rounded-xl p-3 text-sm text-blue-800 
                    dark:text-blue-200">
                    <p>
                      <strong>Total data:</strong> {filteredData.length} pengiriman
                    </p>
                    <p>
                      <strong>Periode:</strong> {format(startDate!, 'dd MMM yyyy')} - {format(endDate!, 'dd MMM yyyy')}
                    </p>
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    onClick={() => setShowExportModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 
                      rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleExport}
                    disabled={exporting}
                    className="flex-1 px-4 py-2 bg-gradient-to-r 
                      from-indigo-600 to-purple-600 text-white rounded-lg 
                      hover:from-indigo-700 hover:to-purple-700 
                      transition-all disabled:opacity-50"
                  >
                    {exporting ? 'Exporting...' : 'Export'}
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