'use client'

import { useState, useEffect, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import useSWR from 'swr'
import * as XLSX from 'xlsx'
import { refreshSidebarCounts } from '@/hooks/useSidebarRefresh'
import { useTemporaryHighlight } from '@/hooks/useTemporaryHighlight'

interface Customer {
  id: number
  name: string
  phone: string
  email: string | null
  address: string | null
  addressDetail?: string | null
  city?: string | null
  province?: string | null
  postalCode?: string | null
  notes: string | null
  tags?: string[]
  isActive: boolean
  lastOrderAt?: string
  totalOrders?: number
  totalSpent?: number
  createdAt: string
  updatedAt: string
  alternativePhones?: string[]
  addresses?: CustomerAddress[]
}

interface CustomerAddress {
  id: number
  label: string
  address: string
  addressDetail?: string
  city: string
  province: string
  postalCode: string
  isDefault: boolean
  latitude?: number
  longitude?: number
}

interface CustomerStats {
  totalCustomers: number
  activeCustomers: number
  newCustomersThisMonth: number
  totalOrders: number
  averageOrderValue: number
  topCustomers: Array<{ id: number; name: string; totalOrders: number; totalSpent: number }>
}

export default function CustomersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  const [customers, setCustomers] = useState<Customer[]>([])
  const [stats, setStats] = useState<CustomerStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all')
  const [filterTag, setFilterTag] = useState<string>('')
  const [sortBy, setSortBy] = useState<'name' | 'lastOrder' | 'totalOrders' | 'totalSpent'>('name')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  
  // Fetch sidebar badge counts
  const { data: sidebarData } = useSWR(
    '/api/admin/sidebar/counts',
    (url) => fetch(url).then(res => res.json()),
    { refreshInterval: 0 }
  )
  
  // Use the temporary highlight hook
  const itemsPerPage = 10
  const { highlightedIds: newCustomerIds } = useTemporaryHighlight({
    sidebarData: sidebarData as any,
    items: customers,
    menuName: 'customers',
    itemsPerPage,
    getId: (customer) => customer.id,
    getCreatedAt: (customer) => customer.createdAt,
  })
  
  const [showModal, setShowModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [exportLoading, setExportLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    addressDetail: '',
    city: '',
    province: '',
    postalCode: '',
    notes: '',
    tags: [] as string[],
    alternativePhones: [] as string[],
  })

  // Available tags for selection
  const availableTags = ['VIP', 'Regular', 'Korporat', 'Langganan', 'Baru', 'Potensial']

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      fetchCustomers()
      fetchStats()
    }
  }, [session, search, filterStatus, filterTag, sortBy, sortDirection, page])

  const fetchCustomers = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        search,
        status: filterStatus,
        tag: filterTag,
        sortBy,
        sortDirection,
        page: page.toString(),
        limit: '10'
      })
      
      const res = await fetch(`/api/customers?${params}`)
      const data = await res.json()
      if (res.ok) {
        setCustomers(data.customers)
        setTotalPages(data.pagination.totalPages)
      }
    } catch (error) {
      console.error('Error fetching customers:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStats = async () => {
    try {
      const res = await fetch('/api/customers/stats')
      const data = await res.json()
      if (res.ok) {
        setStats(data)
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
    }
  }
  


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const url = editingCustomer ? `/api/customers/${editingCustomer.id}` : '/api/customers'
    const method = editingCustomer ? 'PUT' : 'POST'

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setShowModal(false)
        setEditingCustomer(null)
        resetForm()
        fetchCustomers()
        fetchStats()
        refreshSidebarCounts()
      } else {
        const data = await res.json()
        alert(data.error || 'Terjadi kesalahan')
      }
    } catch (error) {
      console.error('Error saving customer:', error)
    }
  }

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer)
    setFormData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || '',
      address: customer.address || '',
      addressDetail: customer.addressDetail || '',
      city: customer.city || '',
      province: customer.province || '',
      postalCode: customer.postalCode || '',
      notes: customer.notes || '',
      tags: customer.tags || [],
      alternativePhones: customer.alternativePhones || [],
    })
    setShowModal(true)
  }

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/customers/${id}`, { method: 'DELETE' })
      if (res.ok) {
        setShowDeleteConfirm(false)
        setSelectedCustomer(null)
        fetchCustomers()
        fetchStats()
        refreshSidebarCounts()
      } else {
        const data = await res.json()
        alert(data.error || 'Terjadi kesalahan')
      }
    } catch (error) {
      console.error('Error deleting customer:', error)
    }
  }

  const handleViewDetail = (customer: Customer) => {
    setSelectedCustomer(customer)
    setShowDetailModal(true)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      phone: '',
      email: '',
      address: '',
      addressDetail: '',
      city: '',
      province: '',
      postalCode: '',
      notes: '',
      tags: [],
      alternativePhones: [],
    })
  }

  const addAlternativePhone = () => {
    setFormData({
      ...formData,
      alternativePhones: [...formData.alternativePhones, '']
    })
  }

  const updateAlternativePhone = (index: number, value: string) => {
    const newPhones = [...formData.alternativePhones]
    newPhones[index] = value
    setFormData({ ...formData, alternativePhones: newPhones })
  }

  const removeAlternativePhone = (index: number) => {
    setFormData({
      ...formData,
      alternativePhones: formData.alternativePhones.filter((_, i) => i !== index)
    })
  }

  const toggleTag = (tag: string) => {
    if (formData.tags.includes(tag)) {
      setFormData({
        ...formData,
        tags: formData.tags.filter(t => t !== tag)
      })
    } else {
      setFormData({
        ...formData,
        tags: [...formData.tags, tag]
      })
    }
  }

  const exportToExcel = async () => {
    setExportLoading(true)
    try {
      const worksheet = XLSX.utils.json_to_sheet(
        customers.map(c => ({
          'Nama': c.name,
          'No. HP': c.phone,
          'Email': c.email || '-',
          'Alamat': c.address || '-',
          'Kota': c.city || '-',
          'Provinsi': c.province || '-',
          'Total Pesanan': c.totalOrders || 0,
          'Total Belanja': c.totalSpent || 0,
          'Terakhir Order': c.lastOrderAt ? format(new Date(c.lastOrderAt), 'dd/MM/yyyy') : '-',
          'Status': c.isActive ? 'Aktif' : 'Tidak Aktif',
          'Tags': c.tags?.join(', ') || '-',
          'Catatan': c.notes || '-',
        }))
      )
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers')
      XLSX.writeFile(workbook, `customers-${format(new Date(), 'yyyy-MM-dd')}.xlsx`)
    } catch (error) {
      console.error('Error exporting:', error)
    } finally {
      setExportLoading(false)
    }
  }

  if (status === 'loading') {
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
      className="p-6 space-y-6"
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
            Manajemen Pelanggan
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Kelola data pelanggan dan pantau aktivitas mereka
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          {/* Export Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={exportToExcel}
            disabled={exportLoading}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 
              hover:bg-green-700 text-white rounded-xl transition-all 
              disabled:opacity-50 shadow-lg hover:shadow-xl"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <span>Export Excel</span>
          </motion.button>

          {/* Add Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => {
              resetForm()
              setEditingCustomer(null)
              setShowModal(true)
            }}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r 
              from-indigo-600 to-purple-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
            </svg>
            <span>Tambah Pelanggan</span>
          </motion.button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-blue-500 to-cyan-500 
              rounded-2xl p-6 shadow-lg text-white"
          >
            <p className="text-white/80 text-sm">Total Pelanggan</p>
            <p className="text-3xl font-bold mt-1">{stats.totalCustomers}</p>
            <p className="text-white/60 text-xs mt-2">
              +{stats.newCustomersThisMonth} bulan ini
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-green-500 to-emerald-500 
              rounded-2xl p-6 shadow-lg text-white"
          >
            <p className="text-white/80 text-sm">Pelanggan Aktif</p>
            <p className="text-3xl font-bold mt-1">{stats.activeCustomers}</p>
            <p className="text-white/60 text-xs mt-2">
              {((stats.activeCustomers / stats.totalCustomers) * 100).toFixed(1)}% dari total
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-purple-500 to-pink-500 
              rounded-2xl p-6 shadow-lg text-white"
          >
            <p className="text-white/80 text-sm">Total Pesanan</p>
            <p className="text-3xl font-bold mt-1">{stats.totalOrders}</p>
            <p className="text-white/60 text-xs mt-2">
              Rp {(stats.averageOrderValue).toLocaleString('id-ID')}/order
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gradient-to-br from-orange-500 to-red-500 
              rounded-2xl p-6 shadow-lg text-white lg:col-span-2"
          >
            <p className="text-white/80 text-sm">Top Pelanggan</p>
            <div className="flex items-center space-x-4 mt-2">
              {stats.topCustomers.slice(0, 3).map((customer, i) => (
                <div key={customer.id} className="flex items-center space-x-2">
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(customer.name)}&backgroundColor=6366f1,8b5cf6,a855f7`}
                    alt={customer.name}
                    className="w-8 h-8 rounded-lg"
                  />
                  <div>
                    <p className="text-sm font-medium">{customer.name}</p>
                    <p className="text-xs text-white/60">
                      {customer.totalOrders} pesanan
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Search & Filters */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 
              dark:text-gray-300 mb-2">
              Cari Pelanggan
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Nama, email, atau nomor HP..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 
                  dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                  text-gray-900 dark:text-white focus:ring-2 
                  focus:ring-indigo-500 focus:border-transparent"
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
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="w-full px-4 py-3 border border-gray-300 
                dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="active">Aktif</option>
              <option value="inactive">Tidak Aktif</option>
            </select>
          </div>

          {/* Tag Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 
              dark:text-gray-300 mb-2">
              Tags
            </label>
            <select
              value={filterTag}
              onChange={(e) => setFilterTag(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 
                dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="">Semua Tags</option>
              {availableTags.map(tag => (
                <option key={tag} value={tag}>{tag}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Sort Options */}
        <div className="flex items-center space-x-4 mt-4 pt-4 
          border-t border-gray-200 dark:border-gray-700">
          <span className="text-sm text-gray-500">Urutkan:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 
              rounded-lg bg-white dark:bg-gray-700 text-sm"
          >
            <option value="name">Nama</option>
            <option value="lastOrder">Terakhir Order</option>
            <option value="totalOrders">Total Pesanan</option>
            <option value="totalSpent">Total Belanja</option>
          </select>
          <button
            onClick={() => setSortDirection(d => d === 'asc' ? 'desc' : 'asc')}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 
              rounded-lg transition-colors"
          >
            {sortDirection === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </motion.div>

      {/* Customers Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium 
                  text-gray-500 uppercase tracking-wider">
                  Pelanggan
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium 
                  text-gray-500 uppercase tracking-wider">
                  Kontak
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium 
                  text-gray-500 uppercase tracking-wider">
                  Alamat
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium 
                  text-gray-500 uppercase tracking-wider">
                  Tags
                </th>
                <th className="px-6 py-4 text-left text-xs font-medium 
                  text-gray-500 uppercase tracking-wider">
                  Statistik
                </th>
                <th className="px-6 py-4 text-right text-xs font-medium 
                  text-gray-500 uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <div className="inline-block animate-spin rounded-full 
                      h-8 w-8 border-4 border-indigo-500 border-t-transparent"></div>
                    <p className="text-gray-500 mt-2">Memuat data...</p>
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center">
                    <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                    <p className="text-gray-500">Tidak ada data pelanggan</p>
                  </td>
                </tr>
              ) : (
                customers.map((customer, index) => (
                  <motion.tr
                    key={customer.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                    className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 
                      transition-all duration-500 cursor-pointer ${
                        newCustomerIds.has(customer.id) 
                          ? 'bg-primary-50/80 dark:bg-primary-900/30' 
                          : ''
                      }`}
                    onClick={() => handleViewDetail(customer)}
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(customer.name)}&backgroundColor=6366f1,8b5cf6,a855f7`}
                          alt={customer.name}
                          className="w-10 h-10 rounded-xl"
                        />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-900 
                            dark:text-white">
                            {customer.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            Customer ID: #{customer.id}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <p className="text-sm text-gray-900 dark:text-white">
                        {customer.phone}
                      </p>
                      {customer.email && (
                        <p className="text-xs text-gray-500">
                          {customer.email}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm text-gray-500 truncate max-w-xs">
                        {customer.address || '-'}
                      </p>
                      {customer.city && (
                        <p className="text-xs text-gray-400">
                          {customer.city}, {customer.province}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {customer.tags?.map(tag => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-indigo-100 text-indigo-800 
                              dark:bg-indigo-900/30 dark:text-indigo-400 
                              rounded-lg text-xs font-medium"
                          >
                            {tag}
                          </span>
                        ))}
                        {!customer.tags?.length && '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <span className="text-gray-500 w-16">Orders:</span>
                          <span className="font-medium text-gray-900 
                            dark:text-white">
                            {customer.totalOrders || 0}
                          </span>
                        </div>
                        <div className="flex items-center text-sm">
                          <span className="text-gray-500 w-16">Total:</span>
                          <span className="font-medium text-green-600">
                            Rp {(customer.totalSpent || 0).toLocaleString('id-ID')}
                          </span>
                        </div>
                        {customer.lastOrderAt && (
                          <div className="flex items-center text-xs text-gray-400">
                            <span>Terakhir: {formatDistanceToNow(
                              new Date(customer.lastOrderAt), 
                              { addSuffix: true, locale: id }
                            )}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation()
                            handleEdit(customer)
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 
                            dark:hover:bg-blue-900/20 rounded-lg 
                            transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" 
                              strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </motion.button>
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedCustomer(customer)
                            setShowDeleteConfirm(true)
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 
                            dark:hover:bg-red-900/20 rounded-lg 
                            transition-colors"
                          title="Hapus"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" 
                              strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </motion.button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 
            dark:border-gray-700 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Menampilkan halaman {page} dari {totalPages}
            </p>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="p-2 border border-gray-300 rounded-lg 
                  disabled:opacity-50 disabled:cursor-not-allowed
                  hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" 
                    strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum = page
                if (page <= 3) {
                  pageNum = i + 1
                } else if (page >= totalPages - 2) {
                  pageNum = totalPages - 4 + i
                } else {
                  pageNum = page - 2 + i
                }
                if (pageNum > 0 && pageNum <= totalPages) {
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setPage(pageNum)}
                      className={`w-10 h-10 rounded-lg transition-colors
                        ${page === pageNum
                          ? 'bg-indigo-600 text-white'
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
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="p-2 border border-gray-300 rounded-lg 
                  disabled:opacity-50 disabled:cursor-not-allowed
                  hover:bg-gray-50 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" 
                    strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          </div>
        )}
      </motion.div>

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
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
              className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl 
                max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sticky top-0 bg-white dark:bg-gray-900 
                border-b border-gray-200 dark:border-gray-700 p-6 
                flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {editingCustomer ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru'}
                </h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 
                    rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" 
                    stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Personal Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 
                    dark:text-white border-b pb-2">
                    Informasi Pribadi
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium 
                        text-gray-700 dark:text-gray-300 mb-1">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium 
                        text-gray-700 dark:text-gray-300 mb-1">
                        No. HP *
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium 
                        text-gray-700 dark:text-gray-300 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Alternative Phones */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-800 
                      dark:text-white">
                      Nomor Alternatif
                    </h3>
                    <button
                      type="button"
                      onClick={addAlternativePhone}
                      className="text-sm text-indigo-600 hover:text-indigo-700 
                        font-medium"
                    >
                      + Tambah Nomor
                    </button>
                  </div>
                  
                  {formData.alternativePhones.map((phone, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => updateAlternativePhone(index, e.target.value)}
                        placeholder={`Nomor alternatif ${index + 1}`}
                        className="flex-1 px-4 py-2 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800"
                      />
                      <button
                        type="button"
                        onClick={() => removeAlternativePhone(index)}
                        className="p-2 text-red-600 hover:bg-red-50 
                          rounded-lg transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>

                {/* Address */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 
                    dark:text-white border-b pb-2">
                    Alamat
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Alamat Jalan
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Detail Alamat (RT/RW, Gedung, dll)
                    </label>
                    <input
                      type="text"
                      value={formData.addressDetail}
                      onChange={(e) => setFormData({ ...formData, addressDetail: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium 
                        text-gray-700 dark:text-gray-300 mb-1">
                        Kota
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium 
                        text-gray-700 dark:text-gray-300 mb-1">
                        Provinsi
                      </label>
                      <input
                        type="text"
                        value={formData.province}
                        onChange={(e) => setFormData({ ...formData, province: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium 
                        text-gray-700 dark:text-gray-300 mb-1">
                        Kode Pos
                      </label>
                      <input
                        type="text"
                        value={formData.postalCode}
                        onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-300 
                          dark:border-gray-600 rounded-xl bg-white 
                          dark:bg-gray-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 
                    dark:text-white border-b pb-2 mb-4">
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {availableTags.map(tag => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleTag(tag)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium 
                          transition-all
                          ${formData.tags.includes(tag)
                            ? 'bg-indigo-600 text-white shadow-lg'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium 
                    text-gray-700 dark:text-gray-300 mb-1">
                    Catatan
                  </label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-xl bg-white 
                      dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    placeholder="Catatan tambahan tentang pelanggan..."
                  />
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-4 
                  border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-gradient-to-r from-indigo-600 
                      to-purple-600 text-white rounded-lg hover:from-indigo-700 
                      hover:to-purple-700 transition-all shadow-lg 
                      hover:shadow-xl"
                  >
                    {editingCustomer ? 'Update' : 'Simpan'} Pelanggan
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Detail Modal */}
      <AnimatePresence>
        {showDetailModal && selectedCustomer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => {
              setShowDetailModal(false)
              setSelectedCustomer(null)
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl 
                max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Detail Modal Header */}
              <div className="sticky top-0 bg-white dark:bg-gray-900 
                border-b border-gray-200 dark:border-gray-700 p-6 
                flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <img
                    src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedCustomer.name)}&backgroundColor=6366f1,8b5cf6,a855f7`}
                    alt={selectedCustomer.name}
                    className="w-16 h-16 rounded-2xl"
                  />
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 
                      dark:text-white">
                      {selectedCustomer.name}
                    </h2>
                    <p className="text-gray-500">
                      Customer ID: #{selectedCustomer.id}
                    </p>
                    <div className="flex items-center space-x-2 mt-2">
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium
                        ${selectedCustomer.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'}`}>
                        {selectedCustomer.isActive ? 'Aktif' : 'Tidak Aktif'}
                      </span>
                      {selectedCustomer.tags?.map(tag => (
                        <span
                          key={tag}
                          className="px-3 py-1 bg-indigo-100 text-indigo-800 
                            rounded-lg text-xs font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowDetailModal(false)
                    setSelectedCustomer(null)
                  }}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 
                    rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" 
                    stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" 
                      strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Detail Modal Content */}
              <div className="p-6 space-y-6">
                {/* Contact Information */}
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-800 
                    dark:text-white mb-4">
                    Informasi Kontak
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg 
                        flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-600" 
                          fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">No. HP</p>
                        <p className="text-base font-medium text-gray-900 
                          dark:text-white">
                          {selectedCustomer.phone}
                        </p>
                      </div>
                    </div>

                    {selectedCustomer.email && (
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-100 rounded-lg 
                          flex items-center justify-center">
                          <svg className="w-5 h-5 text-purple-600" 
                            fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" 
                              strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Email</p>
                          <p className="text-base font-medium text-gray-900 
                            dark:text-white">
                            {selectedCustomer.email}
                          </p>
                        </div>
                      </div>
                    )}

                    {selectedCustomer.alternativePhones?.map((phone, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-100 rounded-lg 
                          flex items-center justify-center">
                          <svg className="w-5 h-5 text-green-600" 
                            fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" 
                              strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">
                            No. Alternatif {index + 1}
                          </p>
                          <p className="text-base font-medium text-gray-900 
                            dark:text-white">
                            {phone}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Address Information */}
                {selectedCustomer.address && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-800 
                      dark:text-white mb-4">
                      Alamat
                    </h3>
                    <div className="space-y-2">
                      <p className="text-gray-900 dark:text-white">
                        {selectedCustomer.address}
                      </p>
                      {selectedCustomer.addressDetail && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                          {selectedCustomer.addressDetail}
                        </p>
                      )}
                      <p className="text-gray-600 dark:text-gray-400">
                        {[selectedCustomer.city, selectedCustomer.province, selectedCustomer.postalCode]
                          .filter(Boolean).join(', ')}
                      </p>
                    </div>
                  </div>
                )}

                {/* Statistics */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 
                    dark:from-blue-900/20 dark:to-blue-900/30 rounded-xl p-4">
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Total Pesanan
                    </p>
                    <p className="text-2xl font-bold text-blue-700 
                      dark:text-blue-300">
                      {selectedCustomer.totalOrders || 0}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 
                    dark:from-green-900/20 dark:to-green-900/30 rounded-xl p-4">
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Total Belanja
                    </p>
                    <p className="text-2xl font-bold text-green-700 
                      dark:text-green-300">
                      Rp {(selectedCustomer.totalSpent || 0).toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 
                    dark:from-purple-900/20 dark:to-purple-900/30 rounded-xl p-4">
                    <p className="text-sm text-purple-600 dark:text-purple-400">
                      Terakhir Order
                    </p>
                    <p className="text-lg font-bold text-purple-700 
                      dark:text-purple-300">
                      {selectedCustomer.lastOrderAt 
                        ? formatDistanceToNow(new Date(selectedCustomer.lastOrderAt), 
                            { addSuffix: true, locale: id })
                        : 'Belum pernah'
                      }
                    </p>
                  </div>
                </div>

                {/* Notes */}
                {selectedCustomer.notes && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-800 
                      dark:text-white mb-2">
                      Catatan
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {selectedCustomer.notes}
                    </p>
                  </div>
                )}

                {/* Timestamps */}
                <div className="text-xs text-gray-400 text-right">
                  <p>Dibuat: {format(new Date(selectedCustomer.createdAt), 'dd MMMM yyyy HH:mm', { locale: id })}</p>
                  <p>Diupdate: {format(new Date(selectedCustomer.updatedAt), 'dd MMMM yyyy HH:mm', { locale: id })}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteConfirm && selectedCustomer && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
              items-center justify-center z-50 p-4"
            onClick={() => {
              setShowDeleteConfirm(false)
              setSelectedCustomer(null)
            }}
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
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-r 
                    from-red-500 to-pink-500 flex items-center justify-center">
                    <svg className="w-6 h-6 text-white" fill="none" 
                      stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 
                      dark:text-white">
                      Hapus Pelanggan
                    </h2>
                    <p className="text-sm text-gray-500">
                      {selectedCustomer.name}
                    </p>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Apakah Anda yakin ingin menghapus pelanggan ini? 
                  Tindakan ini akan menghapus semua data pelanggan dan 
                  tidak dapat dibatalkan.
                </p>

                <div className="bg-yellow-50 dark:bg-yellow-900/20 
                  border border-yellow-200 dark:border-yellow-800 
                  rounded-xl p-4 mb-4">
                  <div className="flex items-start space-x-2">
                    <svg className="w-5 h-5 text-yellow-600 mt-0.5" 
                      fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Pelanggan ini memiliki {selectedCustomer.totalOrders || 0} 
                      riwayat pesanan yang juga akan terhapus.
                    </p>
                  </div>
                </div>

                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setShowDeleteConfirm(false)
                      setSelectedCustomer(null)
                    }}
                    className="px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-lg hover:bg-gray-50 
                      dark:hover:bg-gray-800 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={() => handleDelete(selectedCustomer.id)}
                    className="px-4 py-2 bg-gradient-to-r from-red-600 
                      to-pink-600 text-white rounded-lg hover:from-red-700 
                      hover:to-pink-700 transition-all shadow-lg 
                      hover:shadow-xl"
                  >
                    Hapus Pelanggan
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