'use client'

import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import { Courier, AuditLog, ConfirmModalConfig } from '../types'

interface RejectModalProps {
  isOpen: boolean
  onClose: () => void
  courier: Courier | null
  rejectReason: string
  onReasonChange: (value: string) => void
  onReject: () => void
  templates: string[]
}

export function RejectModal({
  isOpen,
  onClose,
  courier,
  rejectReason,
  onReasonChange,
  onReject,
  templates,
}: RejectModalProps) {
  if (!isOpen || !courier) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tolak Kurir</h2>
                  <p className="text-sm text-gray-500">{courier.user.name}</p>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Apakah Anda yakin ingin menolak kurir ini? Tindakan ini tidak dapat dibatalkan.
              </p>

              <div className="mb-4">
                <label htmlFor="reject-reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Alasan Penolakan <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="reject-reason"
                  value={rejectReason}
                  onChange={(e) => onReasonChange(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows={4}
                  placeholder="Berikan alasan penolakan..."
                  aria-required="true"
                />
                <p className="text-xs text-red-500 mt-1">* Alasan penolakan wajib diisi</p>

                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-2">Template alasan:</p>
                  <div className="flex flex-wrap gap-2">
                    {templates.map((template, index) => (
                      <button
                        key={index}
                        onClick={() => onReasonChange(template)}
                        className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
                        type="button"
                      >
                        {template.length > 30 ? template.substring(0, 30) + '...' : template}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={onReject}
                  className="px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:from-red-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl"
                >
                  Tolak Kurir
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface ConfirmModalProps {
  isOpen: boolean
  onClose: () => void
  config: ConfirmModalConfig | null
  confirming: boolean
}

export function ConfirmModal({
  isOpen,
  onClose,
  config,
  confirming,
}: ConfirmModalProps) {
  if (!isOpen || !config) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden max-h-[80vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {config.courier && (
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-6">
                <div className="flex items-center space-x-4">
                  {config.courier.profile?.profilePhoto ? (
                    <img
                      src={config.courier.profile.profilePhoto}
                      alt={config.courier.user.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-white"
                    />
                  ) : (
                    <img
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(config.courier.user.name)}`}
                      alt={config.courier.user.name}
                      className="w-16 h-16 rounded-2xl border-2 border-white object-cover bg-white"
                    />
                  )}
                  <div className="text-white">
                    <h3 className="text-lg font-bold">{config.courier.user.name}</h3>
                    <p className="text-white/80 text-sm">{config.courier.user.email}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="p-6 flex-1 overflow-y-auto">
              <p className="text-gray-600 dark:text-gray-400 mb-6">{config.message}</p>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={config.onConfirm}
                  disabled={confirming}
                  className={`px-4 py-2 text-white rounded-lg transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed ${
                    config.type === 'approve' || config.type === 'activate'
                      ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700'
                      : config.type === 'suspend'
                      ? 'bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700'
                      : 'bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700'
                  }`}
                >
                  {confirming ? 'Memproses...' : 'Konfirmasi'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface AuditLogModalProps {
  isOpen: boolean
  onClose: () => void
  courierName: string
  auditLogs: AuditLog[]
  loading?: boolean
}

export function AuditLogModal({
  isOpen,
  onClose,
  courierName,
  auditLogs,
  loading = false,
}: AuditLogModalProps) {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  const getActionIcon = (action: string) => {
    const actionLower = action.toLowerCase()
    if (actionLower.includes('approve') || actionLower.includes('verify')) {
      return { icon: '✓', color: 'bg-green-500' }
    }
    if (actionLower.includes('reject')) {
      return { icon: '✕', color: 'bg-red-500' }
    }
    if (actionLower.includes('suspend')) {
      return { icon: '⏸', color: 'bg-orange-500' }
    }
    if (actionLower.includes('activate')) {
      return { icon: '▶', color: 'bg-blue-500' }
    }
    return { icon: '•', color: 'bg-indigo-500' }
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                      Riwayat Aktivitas
                    </h2>
                    <p className="text-sm text-gray-500">{courierName}</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  aria-label="Tutup modal audit log"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {loading ? (
                // Loading skeleton
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl animate-pulse">
                      <div className="w-2 h-2 rounded-full bg-gray-300 mt-2 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="h-4 bg-gray-300 rounded w-3/4 mb-2" />
                        <div className="h-3 bg-gray-200 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : auditLogs.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                    Belum Ada Aktivitas
                  </h3>
                  <p className="text-gray-500">
                    Riwayat aktivitas kurir akan muncul di sini
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {auditLogs.map((log) => {
                    const actionInfo = getActionIcon(log.action)
                    return (
                      <div key={log.id} className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                        <div className={`w-8 h-8 rounded-full ${actionInfo.color} flex items-center justify-center flex-shrink-0 text-white text-sm font-bold`}>
                          {actionInfo.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {log.action.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                            </svg>
                            {log.user.name}
                          </p>
                          <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {format(new Date(log.createdAt), 'dd MMMM yyyy, HH:mm', { locale: id })}
                            <span className="text-gray-300">•</span>
                            {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true, locale: id })}
                          </p>
                          {log.details && (
                            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2 bg-white dark:bg-gray-900 p-2 rounded-lg">
                              {log.details}
                            </p>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <button
                onClick={onClose}
                className="w-full px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm font-medium"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface BulkRejectModalProps {
  isOpen: boolean
  onClose: () => void
  selectedCount: number
  rejectReason: string
  onReasonChange: (value: string) => void
  onConfirm: () => void
  confirming: boolean
  templates: string[]
}

export function BulkRejectModal({
  isOpen,
  onClose,
  selectedCount,
  rejectReason,
  onReasonChange,
  onConfirm,
  confirming,
  templates,
}: BulkRejectModalProps) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-r from-red-500 to-pink-500 flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tolak Massal</h2>
                  <p className="text-sm text-gray-500">{selectedCount} kurir dipilih</p>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Apakah Anda yakin ingin menolak {selectedCount} kurir ini? Tindakan ini tidak dapat dibatalkan.
              </p>

              <div className="mb-4">
                <label htmlFor="bulk-reject-reason" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Alasan Penolakan <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="bulk-reject-reason"
                  value={rejectReason}
                  onChange={(e) => onReasonChange(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  rows={4}
                  placeholder="Berikan alasan penolakan..."
                  aria-required="true"
                />
                <p className="text-xs text-red-500 mt-1">* Alasan penolakan wajib diisi</p>

                <div className="mt-3">
                  <p className="text-xs text-gray-500 mb-2">Template alasan:</p>
                  <div className="flex flex-wrap gap-2">
                    {templates.map((template, index) => (
                      <button
                        key={index}
                        onClick={() => onReasonChange(template)}
                        className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
                        type="button"
                      >
                        {template.length > 30 ? template.substring(0, 30) + '...' : template}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={onConfirm}
                  disabled={confirming || !rejectReason.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-red-600 to-pink-600 text-white rounded-lg hover:from-red-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {confirming ? 'Memproses...' : `Tolak ${selectedCount} Kurir`}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface DetailModalProps {
  isOpen: boolean
  onClose: () => void
  courier: Courier | null
  onViewAuditLog?: (courier: Courier) => void
  onApprove?: (courierId: number) => void
  onReject?: (courier: Courier) => void
  onSuspend?: (courierId: number) => void
  onActivate?: (courierId: number) => void
  onReverify?: (courierId: number) => void
  confirming?: boolean
}

export function DetailModal({
  isOpen,
  onClose,
  courier,
  onViewAuditLog,
  onApprove,
  onReject,
  onSuspend,
  onActivate,
  onReverify,
  confirming = false,
}: DetailModalProps) {
  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleEscape)
    return () => window.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen || !courier) return null

  const getStatusBadge = () => {
    if (courier.isVerified) {
      return { label: 'Terverifikasi', color: 'bg-green-500', textColor: 'text-white', icon: '✓' }
    } else if (courier.user.status === 'REJECTED') {
      return { label: 'Ditolak', color: 'bg-red-500', textColor: 'text-white', icon: '✕' }
    } else if (courier.user.status === 'SUSPENDED') {
      return { label: 'Ditangguhkan', color: 'bg-orange-500', textColor: 'text-white', icon: '⚠' }
    } else {
      return { label: 'Menunggu Verifikasi', color: 'bg-yellow-500', textColor: 'text-white', icon: '⏳' }
    }
  }

  const statusBadge = getStatusBadge()

  const getVehicleIcon = (type: string) => {
    const t = type?.toUpperCase() || ''
    if (t.includes('MOTOR') || t.includes('MOTORCYCLE')) return '🏍️'
    if (t.includes('MOBIL') || t.includes('CAR')) return '🚗'
    if (t.includes('PICKUP') || t.includes('TRUCK')) return '🛻'
    return '🚙'
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  {courier.profile?.profilePhoto ? (
                    <img
                      src={courier.profile.profilePhoto}
                      alt={courier.user.name}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-white"
                    />
                  ) : (
                    <img
                      src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(courier.user.name)}&backgroundColor=6366f1,8b5cf6,a855f7&backgroundType=gradientLinear`}
                      alt={courier.user.name}
                      className="w-16 h-16 rounded-2xl border-2 border-white bg-white"
                    />
                  )}
                  <div className="text-white">
                    <h3 className="text-xl font-bold">{courier.user.name}</h3>
                    <p className="text-white/80 text-sm">{courier.user.email}</p>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium mt-1 ${statusBadge.color} ${statusBadge.textColor}`}>
                      {statusBadge.icon} {statusBadge.label}
                    </span>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                  aria-label="Tutup modal detail"
                >
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[50vh]">
              {/* Informasi Pribadi */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Informasi Pribadi
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Nomor HP</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.phone}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.user.email}</p>
                  </div>
                  {courier.emergencyContact && (
                    <div>
                      <p className="text-xs text-gray-500">Kontak Darurat</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.emergencyContact}</p>
                    </div>
                  )}
                  {courier.emergencyPhone && (
                    <div>
                      <p className="text-xs text-gray-500">Telepon Darurat</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.emergencyPhone}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Informasi Kendaraan */}
              <div className="mb-6">
                <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                  Informasi Kendaraan
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-500">Jenis Kendaraan</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
                      <span>{getVehicleIcon(courier.vehicleType)}</span>
                      {courier.vehicleType}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Merek</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.vehicleBrand || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Tahun</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.vehicleYear || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Plat Nomor</p>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.licensePlate || '-'}</p>
                  </div>
                  {courier.color && (
                    <div>
                      <p className="text-xs text-gray-500">Warna</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.color}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Performa */}
              {courier.stats && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Performa
                  </h4>
                  <div className="grid grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-2xl font-bold text-indigo-600">{courier.stats.totalDeliveries || 0}</p>
                      <p className="text-xs text-gray-500">Total Kiriman</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-2xl font-bold text-green-600">{courier.stats.completedDeliveries || 0}</p>
                      <p className="text-xs text-gray-500">Selesai</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-2xl font-bold text-yellow-600">
                        {(courier.stats.averageRating || 0).toFixed(1)}
                      </p>
                      <p className="text-xs text-gray-500">Rating</p>
                    </div>
                    <div className="text-center p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                      <p className="text-2xl font-bold text-purple-600">
                        {courier.stats.totalEarnings ? `Rp ${(courier.stats.totalEarnings / 1000).toFixed(0)}k` : 'Rp 0'}
                      </p>
                      <p className="text-xs text-gray-500">Total Pendapatan</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Dokumen */}
              {courier.documents && (
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                    Dokumen
                  </h4>
                  <div className="grid grid-cols-3 gap-3">
                    {courier.documents.sim && (
                      <a
                        href={courier.documents.sim.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-center"
                      >
                        <p className="text-2xl mb-1">🪪</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300">SIM</p>
                      </a>
                    )}
                    {courier.documents.ktp && (
                      <a
                        href={courier.documents.ktp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-center"
                      >
                        <p className="text-2xl mb-1">🪪</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300">KTP</p>
                      </a>
                    )}
                    {courier.documents.vehiclePhoto && (
                      <a
                        href={courier.documents.vehiclePhoto.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-center"
                      >
                        <p className="text-2xl mb-1">🚗</p>
                        <p className="text-xs font-medium text-gray-700 dark:text-gray-300">Kendaraan</p>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Alasan Penolakan (jika ada) */}
              {courier.rejectionReason && (
                <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">
                  <h4 className="text-sm font-semibold text-red-800 dark:text-red-400 mb-2">
                    Alasan Penolakan
                  </h4>
                  <p className="text-sm text-red-700 dark:text-red-300">
                    {courier.rejectionReason}
                  </p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex flex-wrap gap-2 justify-end">
              {onViewAuditLog && (
                <button
                  onClick={() => onViewAuditLog(courier)}
                  className="px-4 py-2 text-indigo-600 dark:text-indigo-400 border border-indigo-300 dark:border-indigo-600 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors text-sm"
                >
                  Lihat Log Aktivitas
                </button>
              )}

              {!courier.isVerified && courier.user.status === 'ACTIVE' && (
                <>
                  {onApprove && (
                    <button
                      onClick={() => onApprove(courier.id)}
                      disabled={confirming}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm disabled:opacity-50"
                    >
                      Verifikasi
                    </button>
                  )}
                  {onReject && (
                    <button
                      onClick={() => onReject(courier)}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                    >
                      Tolak
                    </button>
                  )}
                </>
              )}

              {courier.user.status === 'REJECTED' && onReverify && (
                <button
                  onClick={() => onReverify(courier.id)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  Verifikasi Ulang
                </button>
              )}

              {courier.isVerified && onSuspend && (
                <button
                  onClick={() => onSuspend(courier.id)}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
                >
                  Tangguhkan
                </button>
              )}

              {courier.user.status === 'SUSPENDED' && onActivate && (
                <button
                  onClick={() => onActivate(courier.id)}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  Aktifkan
                </button>
              )}

              <button
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

interface DocumentModalProps {
  isOpen: boolean
  onClose: () => void
  document: { url: string, type: string } | null
}

export function DocumentModal({
  isOpen,
  onClose,
  document,
}: DocumentModalProps) {
  if (!isOpen || !document) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-5xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                {document.type}
              </h3>
              <div className="flex items-center space-x-2">
                <a
                  href={document.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center"
                >
                  <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  Buka Baru
                </a>
                <button
                  onClick={onClose}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"
                  aria-label="Tutup viewer dokumen"
                >
                  <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="p-4 max-h-[80vh] overflow-auto">
              <img
                src={document.url}
                alt={document.type}
                className="w-full h-auto rounded-lg"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
