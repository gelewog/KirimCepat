'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { ItemType } from '@/types/item'

interface ItemDeleteModalProps {
  isOpen: boolean
  item: ItemType | null
  onClose: () => void
  onConfirm: () => void
}

export function ItemDeleteModal({ isOpen, item, onClose, onConfirm }: ItemDeleteModalProps) {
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
                    Hapus Jenis Barang
                  </h2>
                  <p className="text-sm text-gray-500">
                    {item.name}
                  </p>
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 mb-4">
                Apakah Anda yakin ingin menghapus jenis barang ini? 
                Tindakan ini akan menghapus data secara permanen.
              </p>

              {item.usageCount > 0 && (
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
                      Jenis barang ini telah digunakan {item.usageCount} kali. 
                      Menghapusnya dapat mempengaruhi data pengiriman yang sudah ada.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-end space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 border border-gray-300 
                    dark:border-gray-600 rounded-lg hover:bg-gray-50 
                    dark:hover:bg-gray-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={onConfirm}
                  className="px-4 py-2 bg-gradient-to-r from-red-600 
                    to-pink-600 text-white rounded-lg hover:from-red-700 
                    hover:to-pink-700 transition-all shadow-lg 
                    hover:shadow-xl"
                >
                  Hapus Permanen
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
