'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { refreshSidebarCounts } from '@/hooks/useSidebarRefresh'
import { useToast } from '@/components/toast/ToastProvider'
import { useCouriers } from './hooks/useCouriers'
import {
  CourierStats,
  CourierFilters,
  CourierTable,
  Pagination,
  BulkActions,
  ExportButton,
} from './components'
import { RejectModal, ConfirmModal, AuditLogModal, DocumentModal, DetailModal, BulkRejectModal } from './components/modals'
import { Courier, SortField } from './types'

// Rejection reason templates
const REJECTION_TEMPLATES = [
  'Dokumen SIM tidak jelas atau tidak valid',
  'Dokumen KTP tidak jelas atau tidak valid',
  'Foto kendaraan tidak sesuai dengan data',
  'Data kendaraan tidak valid',
  'Nomor HP tidak dapat dihubungi',
  'Data tidak lengkap',
]

export default function CouriersPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const toast = useToast()
  
  // Use custom hook for all courier logic
  const {
    couriers,
    loading,
    isSorting,
    isLoadingAuditLogs,
    statistics,
    pagination,
    filters,
    selectedCouriers,
    bulkActionMode,
    modals,
    selectedCourier,
    selectedDocument,
    auditLogs,
    rejectReason,
    bulkRejectReason,
    confirmModalConfig,
    confirming,
    setPage,
    setItemsPerPage,
    setSearchInput,
    handleSearchSubmit,
    isSearching,
    setFilterStatus,
    setFilterVehicle,
    handleSort,
    handleClearSearch,
    handleClearStatus,
    handleClearVehicle,
    handleClearAllFilters,
    setSelectedCouriers,
    setBulkActionMode,
    fetchCouriers,
    handleApprove,
    handleReject,
    handleSuspend,
    handleActivate,
    handleReverify,
    handleBulkApprove,
    handleBulkReject,
    confirmBulkReject,
    fetchAuditLogs,
    setModalState,
    setSelectedCourier,
    setSelectedDocument,
    setRejectReason,
    setBulkRejectReason,
    setConfirmModalConfig,
    recentlyUpdatedIds,
  } = useCouriers()

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    router.push('/login')
    return null
  }

  // Keyboard shortcut: Ctrl+A to select all
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+A or Cmd+A (Mac)
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        // Don't select all if user is typing in an input
        const target = e.target as HTMLElement
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
          return
        }
        e.preventDefault()
        setSelectedCouriers(couriers.map(c => c.id))
      }
      // Escape to clear selection
      if (e.key === 'Escape') {
        setSelectedCouriers([])
        setBulkActionMode('selected')
      }
    }
    
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [couriers, setSelectedCouriers, setBulkActionMode])

  // Get sort icon based on current sort state
  const getSortIcon = (field: SortField) => {
    if (filters.sortBy !== field) return null
    if (isSorting) {
      return (
        <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )
    }
    return filters.sortDirection === 'asc' ? '↑' : '↓'
  }

  // Get status badge for courier
  const getStatusBadge = (courier: Courier) => {
    if (courier.isVerified) {
      return { label: 'Terverifikasi', color: 'bg-gradient-to-r from-green-500 to-emerald-500', textColor: 'text-white', icon: '✓' }
    } else if (courier.user.status === 'REJECTED') {
      return { label: 'Ditolak', color: 'bg-gradient-to-r from-red-500 to-pink-500', textColor: 'text-white', icon: '✕' }
    } else if (courier.user.status === 'SUSPENDED') {
      return { label: 'Ditangguhkan', color: 'bg-gradient-to-r from-orange-500 to-red-500', textColor: 'text-white', icon: '⚠' }
    } else {
      return { label: 'Menunggu', color: 'bg-gradient-to-r from-yellow-500 to-amber-500', textColor: 'text-white', icon: '⏳' }
    }
  }

  // Handle export
  const handleExport = async (format: 'csv' | 'json' = 'csv') => {
    try {
      const params = new URLSearchParams()
      params.set('format', format)
      if (filters.search) params.set('search', filters.search)
      if (filters.filterStatus === 'verified') params.set('verified', 'true')
      if (filters.filterStatus === 'pending') {
        params.set('verified', 'false')
        params.set('status', 'ACTIVE')
      }
      if (filters.filterStatus === 'rejected') params.set('status', 'REJECTED')
      if (filters.filterStatus === 'suspended') params.set('status', 'SUSPENDED')
      if (filters.filterVehicle !== 'all') params.set('vehicleType', filters.filterVehicle)

      const url = `/api/couriers/export?${params.toString()}`
      
      if (format === 'json') {
        const res = await fetch(url)
        const data = await res.json()
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const downloadUrl = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = downloadUrl
        a.download = `couriers-${new Date().toISOString().split('T')[0]}.json`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(downloadUrl)
      } else {
        const a = document.createElement('a')
        a.href = url
        a.download = `couriers-${new Date().toISOString().split('T')[0]}.csv`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
      }
      
      toast.showSuccess(`Data kurir berhasil diexport ke ${format.toUpperCase()}`)
    } catch (error) {
      console.error('Export error:', error)
      toast.showError('Gagal mengexport data kurir')
    }
  }

  // Handle select courier (toggle single selection)
  const handleSelectCourier = (courierId: number, checked: boolean) => {
    if (checked) {
      setSelectedCouriers([...selectedCouriers, courierId])
    } else {
      setSelectedCouriers(selectedCouriers.filter(id => id !== courierId))
    }
  }

  // Handle reject confirmation
  const handleRejectConfirm = async () => {
    if (!selectedCourier || !rejectReason.trim()) {
      toast.showWarning('Alasan penolakan wajib diisi')
      return
    }

    try {
      const res = await fetch('/api/couriers/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courierId: selectedCourier.id,
          action: 'reject',
          reason: rejectReason,
        }),
      })

      if (res.ok) {
        setModalState('reject', false)
        setSelectedCourier(null)
        setRejectReason('')
        fetchCouriers()
        refreshSidebarCounts()
        toast.showSuccess('Kurir berhasil ditolak')
      } else {
        const data = await res.json()
        toast.showError(data.error || 'Terjadi kesalahan')
      }
    } catch (error) {
      console.error('Error rejecting courier:', error)
      toast.showError('Terjadi kesalahan')
    }
  }

  // Handle view audit log - close detail modal first, then show audit log
  const handleViewAuditLog = async (courier: Courier) => {
    // Close detail modal first
    setModalState('detail', false)
    // Small delay to allow animation to complete
    setTimeout(async () => {
      setSelectedCourier(courier)
      await fetchAuditLogs(courier.id)
      setModalState('auditLog', true)
    }, 150)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="p-6 space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ x: -20 }}
            animate={{ x: 0 }}
            className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
          >
            Manajemen Kurir
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Verifikasi dan kelola data kurir dengan mudah
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <ExportButton onExport={handleExport} />
          <BulkActions
            selectedCount={selectedCouriers.length}
            bulkActionMode={bulkActionMode}
            onModeChange={setBulkActionMode}
            onBulkApprove={handleBulkApprove}
            onBulkReject={handleBulkReject}
            onClearSelection={() => {
              setSelectedCouriers([])
              setBulkActionMode('selected')
            }}
          />
        </div>
      </div>

      {/* Statistics Cards */}
      <CourierStats
        statistics={statistics}
        activeFilter={filters.filterStatus}
        onStatClick={setFilterStatus}
        isLoading={loading}
      />

      {/* Filters */}
      <CourierFilters
        searchInput={filters.searchInput}
        filterStatus={filters.filterStatus}
        filterVehicle={filters.filterVehicle}
        search={filters.search}
        isLoading={loading || isSearching}
        onSearchInputChange={setSearchInput}
        onSearchSubmit={handleSearchSubmit}
        onFilterStatusChange={setFilterStatus}
        onFilterVehicleChange={setFilterVehicle}
        onClearSearch={handleClearSearch}
        onClearStatus={handleClearStatus}
        onClearVehicle={handleClearVehicle}
        onClearAll={handleClearAllFilters}
      />

      {/* Couriers Table */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden"
      >
        <CourierTable
          couriers={couriers}
          selectedCouriers={selectedCouriers}
          sortBy={filters.sortBy}
          sortDirection={filters.sortDirection}
          isSorting={isSorting}
          loading={loading}
          newCourierIds={recentlyUpdatedIds}
          onSelectAll={(checked) => {
            if (checked) {
              setSelectedCouriers(couriers.map(c => c.id))
            } else {
              setSelectedCouriers([])
            }
          }}
          onSelectCourier={handleSelectCourier}
          onSort={handleSort}
          onViewDetail={(courier) => {
            setSelectedCourier(courier)
            setModalState('detail', true)
          }}
          onApprove={handleApprove}
          onReject={handleReject}
          onSuspend={handleSuspend}
          onActivate={handleActivate}
          onReverify={handleReverify}
          getStatusBadge={getStatusBadge}
          getSortIcon={getSortIcon}
          onRetry={fetchCouriers}
        />

        {/* Pagination */}
        {pagination.totalPages >= 1 && (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalCount={pagination.totalCount}
            itemsPerPage={pagination.itemsPerPage}
            onPageChange={(newPage) => {
              if (newPage >= 1 && newPage <= pagination.totalPages) {
                setPage(newPage)
              }
            }}
            onItemsPerPageChange={(newItemsPerPage) => {
              setPage(1)
              setItemsPerPage(newItemsPerPage)
            }}
            onJumpToPage={(newPage) => {
              if (newPage >= 1 && newPage <= pagination.totalPages) {
                setPage(newPage)
              }
            }}
          />
        )}
      </motion.div>

      {/* Modals */}
      <RejectModal
        isOpen={modals.reject}
        onClose={() => {
          setModalState('reject', false)
          setSelectedCourier(null)
          setRejectReason('')
        }}
        courier={selectedCourier}
        rejectReason={rejectReason}
        onReasonChange={setRejectReason}
        onReject={handleRejectConfirm}
        templates={REJECTION_TEMPLATES}
      />

      <ConfirmModal
        isOpen={modals.confirm}
        onClose={() => setModalState('confirm', false)}
        config={confirmModalConfig}
        confirming={confirming}
      />

      <AuditLogModal
        isOpen={modals.auditLog}
        onClose={() => setModalState('auditLog', false)}
        courierName={selectedCourier?.user.name || ''}
        auditLogs={auditLogs}
        loading={isLoadingAuditLogs}
      />

      <BulkRejectModal
        isOpen={modals.bulkReject}
        onClose={() => {
          setModalState('bulkReject', false)
          setBulkRejectReason('')
        }}
        selectedCount={selectedCouriers.length}
        rejectReason={bulkRejectReason}
        onReasonChange={setBulkRejectReason}
        onConfirm={() => confirmBulkReject(bulkRejectReason)}
        confirming={confirming}
        templates={REJECTION_TEMPLATES}
      />

      <DocumentModal
        isOpen={modals.document}
        onClose={() => {
          setModalState('document', false)
          setSelectedDocument(null)
        }}
        document={selectedDocument}
      />

      <DetailModal
        isOpen={modals.detail}
        onClose={() => setModalState('detail', false)}
        courier={selectedCourier}
        onViewAuditLog={handleViewAuditLog}
        onApprove={handleApprove}
        onReject={handleReject}
        onSuspend={handleSuspend}
        onActivate={handleActivate}
        onReverify={handleReverify}
        confirming={confirming}
      />
    </motion.div>
  )
}
