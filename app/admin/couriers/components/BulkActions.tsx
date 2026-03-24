'use client'

import { motion } from 'framer-motion'

interface BulkActionsProps {
  selectedCount: number
  bulkActionMode: 'selected' | 'all'
  onModeChange: (mode: 'selected' | 'all') => void
  onBulkApprove: () => void
  onBulkReject: () => void
  onClearSelection: () => void
}

export function BulkActions({
  selectedCount,
  bulkActionMode,
  onModeChange,
  onBulkApprove,
  onBulkReject,
  onClearSelection,
}: BulkActionsProps) {
  if (selectedCount === 0 && bulkActionMode === 'selected') {
    return null
  }

  return (
    <motion.div
      initial={{ scale: 0.9 }}
      animate={{ scale: 1 }}
      className="flex items-center space-x-3"
    >
      <span className="text-sm text-gray-600">
        {bulkActionMode === 'all' ? 'Semua data' : `${selectedCount} terpilih`}
      </span>

      <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
        <button
          onClick={() => onModeChange('selected')}
          className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
            bulkActionMode === 'selected'
              ? 'bg-white text-indigo-600 shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          aria-label="Mode pilih manual"
        >
          Pilih
        </button>
        <button
          onClick={() => onModeChange('all')}
          className={`px-3 py-1.5 text-xs rounded-md transition-colors ${
            bulkActionMode === 'all'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-gray-600 hover:text-gray-900'
          }`}
          aria-label="Mode semua data"
        >
          Semua Data
        </button>
      </div>

      <button
        onClick={onBulkReject}
        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center space-x-2"
        aria-label="Tolak kurir yang dipilih"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
        <span>Tolak</span>
      </button>
      <button
        onClick={onBulkApprove}
        className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-all shadow-lg hover:shadow-xl flex items-center space-x-2"
        aria-label="Verifikasi kurir yang dipilih"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
        <span>Verifikasi</span>
      </button>
      {selectedCount > 0 && bulkActionMode !== 'all' && (
        <button
          onClick={onClearSelection}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Batal pilih"
        >
          <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </motion.div>
  )
}
