'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ItemType, VEHICLE_OPTIONS } from '@/types/item'

interface ItemDetailModalProps {
  isOpen: boolean
  item: ItemType | null
  onClose: () => void
}

export function ItemDetailModal({ isOpen, item, onClose }: ItemDetailModalProps) {
  if (!item) return null

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex 
            items-center justify-center z-50 p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl 
              max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-900 
              border-b border-gray-200 dark:border-gray-700 p-6 
              flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 rounded-2xl 
                  bg-gradient-to-r from-indigo-500 to-purple-600 
                  flex items-center justify-center text-white 
                  font-bold text-2xl">
                  {item.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 
                    dark:text-white">
                    {item.name}
                  </h2>
                  <p className="text-gray-500">
                    ID: #{item.id}
                  </p>
                  <div className="flex items-center space-x-2 mt-2">
                    <span className={`px-3 py-1 rounded-lg text-xs font-medium
                      ${item.isActive 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'}`}>
                      {item.isActive ? 'Aktif' : 'Tidak Aktif'}
                    </span>
                    <span className="px-3 py-1 bg-indigo-100 
                      text-indigo-800 rounded-lg text-xs font-medium">
                      {item.category}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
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

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Description */}
              {item.description && (
                <div className="bg-gray-50 dark:bg-gray-800/50 
                  rounded-xl p-4">
                  <h3 className="text-sm font-medium text-gray-500 mb-2">
                    Deskripsi
                  </h3>
                  <p className="text-gray-900 dark:text-white">
                    {item.description}
                  </p>
                </div>
              )}

              {/* Pricing Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 dark:bg-gray-800/50 
                  rounded-xl p-4">
                  <p className="text-sm text-gray-500">Harga Dasar</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    Rp {item.basePrice.toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 
                  rounded-xl p-4">
                  <p className="text-sm text-gray-500">Multiplier Berat</p>
                  <p className="text-2xl font-bold text-indigo-600">
                    x{item.weightMultiplier}
                  </p>
                </div>
              </div>

              {/* Weight Range */}
              <div className="bg-gray-50 dark:bg-gray-800/50 
                rounded-xl p-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Rentang Berat
                </h3>
                <p className="text-gray-900 dark:text-white">
                  {item.minWeight} kg - {item.maxWeight} kg
                </p>
              </div>

              {/* Allowed Vehicles */}
              <div className="bg-gray-50 dark:bg-gray-800/50 
                rounded-xl p-4">
                <h3 className="text-sm font-medium text-gray-500 mb-2">
                  Kendaraan yang Diizinkan
                </h3>
                <div className="flex space-x-4">
                  {item.allowedVehicles.map(v => {
                    const vehicle = VEHICLE_OPTIONS.find(vo => vo.value === v)
                    return (
                      <div key={v} className="text-center">
                        <span className="text-2xl block">{vehicle?.icon}</span>
                        <span className="text-xs text-gray-600">
                          {vehicle?.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Special Handling */}
              {(item.isFragile || item.requiresSpecialHandling) && (
                <div className="bg-yellow-50 dark:bg-yellow-900/20 
                  rounded-xl p-4">
                  <h3 className="text-sm font-medium text-yellow-800 
                    dark:text-yellow-200 mb-2">
                    Warning: Penanganan Khusus
                  </h3>
                  {item.isFragile && (
                    <p className="text-sm text-yellow-700 
                      dark:text-yellow-300">
                      - Barang rapuh, perlu penanganan ekstra
                    </p>
                  )}
                  {item.requiresSpecialHandling && (
                    <p className="text-sm text-yellow-700 
                      dark:text-yellow-300">
                      - Memerlukan penanganan khusus
                    </p>
                  )}
                  {item.handlingInstructions && (
                    <div className="mt-2">
                      <p className="text-xs text-yellow-600 
                        dark:text-yellow-400 font-medium">
                        Instruksi:
                      </p>
                      <p className="text-sm text-yellow-700 
                        dark:text-yellow-300 mt-1">
                        {item.handlingInstructions}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Sample Image */}
              {item.sampleImage && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">
                    Contoh Gambar
                  </h3>
                  <img
                    src={item.sampleImage}
                    alt={item.name}
                    className="w-full rounded-xl"
                  />
                </div>
              )}

              {/* Usage Stats */}
              <div className="bg-indigo-50 dark:bg-indigo-900/20 
                rounded-xl p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-indigo-600 
                      dark:text-indigo-400">
                      Jumlah Penggunaan
                    </p>
                    <p className="text-3xl font-bold text-indigo-700 
                      dark:text-indigo-300">
                      {item.usageCount}
                    </p>
                  </div>
                  <span className="text-4xl">Stat</span>
                </div>
              </div>

              {/* Timestamps */}
              <div className="text-xs text-gray-400">
                <p>Dibuat: {new Date(item.createdAt).toLocaleString('id-ID')}</p>
                <p>Diupdate: {new Date(item.updatedAt).toLocaleString('id-ID')}</p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
