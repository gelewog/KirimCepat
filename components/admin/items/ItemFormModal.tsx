'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ItemType, ItemFormData, CATEGORIES, VEHICLE_OPTIONS, INITIAL_FORM_DATA } from '@/types/item'

interface ItemFormModalProps {
  isOpen: boolean
  editingItem: ItemType | null
  formData: ItemFormData
  onClose: () => void
  onSubmit: (e: React.FormEvent) => void
  onFormDataChange: (data: ItemFormData) => void
}

export function ItemFormModal({
  isOpen,
  editingItem,
  formData,
  onClose,
  onSubmit,
  onFormDataChange,
}: ItemFormModalProps) {
  const toggleVehicle = (vehicle: string) => {
    onFormDataChange({
      ...formData,
      allowedVehicles: formData.allowedVehicles.includes(vehicle)
        ? formData.allowedVehicles.filter(v => v !== vehicle)
        : [...formData.allowedVehicles, vehicle]
    })
  }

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
              max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white dark:bg-gray-900 
              border-b border-gray-200 dark:border-gray-700 p-6 
              flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                {editingItem ? 'Edit Jenis Barang' : 'Tambah Jenis Barang'}
              </h2>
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

            <form onSubmit={onSubmit} className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 
                  dark:text-white border-b pb-2">
                  Informasi Dasar
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Nama *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => onFormDataChange({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Contoh: Dokumen, Elektronik"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Kategori *
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => onFormDataChange({ ...formData, category: e.target.value })}
                      required
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="">Pilih Kategori</option>
                      {CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium 
                    text-gray-700 dark:text-gray-300 mb-1">
                    Deskripsi
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => onFormDataChange({ ...formData, description: e.target.value })}
                    rows={2}
                    className="w-full px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-xl bg-white 
                      dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    placeholder="Deskripsi jenis barang..."
                  />
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 
                  dark:text-white border-b pb-2">
                  Harga & Perhitungan
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Harga Dasar (Rp) *
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={formData.basePrice}
                      onChange={(e) => onFormDataChange({ ...formData, basePrice: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Multiplier Berat
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      value={formData.weightMultiplier}
                      onChange={(e) => onFormDataChange({ ...formData, weightMultiplier: parseFloat(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Harga akhir = Harga dasar x Multiplier x Berat
                    </p>
                  </div>
                </div>
              </div>

              {/* Weight Range */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 
                  dark:text-white border-b pb-2">
                  Rentang Berat
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Berat Minimal (kg)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.minWeight}
                      onChange={(e) => onFormDataChange({ ...formData, minWeight: parseFloat(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-1">
                      Berat Maksimal (kg)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.1"
                      value={formData.maxWeight}
                      onChange={(e) => onFormDataChange({ ...formData, maxWeight: parseFloat(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Vehicle Selection */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 
                  dark:text-white border-b pb-2">
                  Kendaraan yang Diizinkan
                </h3>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {VEHICLE_OPTIONS.map(vehicle => (
                    <label
                      key={vehicle.value}
                      className={`flex items-center p-4 border-2 
                        rounded-xl cursor-pointer transition-all
                        ${formData.allowedVehicles.includes(vehicle.value)
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-indigo-200'
                        }`}
                    >
                      <input
                        type="checkbox"
                        checked={formData.allowedVehicles.includes(vehicle.value)}
                        onChange={() => toggleVehicle(vehicle.value)}
                        className="sr-only"
                      />
                      <div className="flex-1 text-center">
                        <span className="text-2xl block mb-1">{vehicle.icon}</span>
                        <span className="text-sm font-medium">
                          {vehicle.label}
                        </span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Special Handling */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 
                  dark:text-white border-b pb-2">
                  Penanganan Khusus
                </h3>

                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.isFragile}
                      onChange={(e) => onFormDataChange({ ...formData, isFragile: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded 
                        border-gray-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-gray-700">
                      Barang Rapuh (perlu penanganan ekstra)
                    </span>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.requiresSpecialHandling}
                      onChange={(e) => onFormDataChange({ ...formData, requiresSpecialHandling: e.target.checked })}
                      className="w-4 h-4 text-indigo-600 rounded 
                        border-gray-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-gray-700">
                      Memerlukan Penanganan Khusus
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-medium 
                    text-gray-700 dark:text-gray-300 mb-1">
                    Instruksi Penanganan
                  </label>
                  <textarea
                    value={formData.handlingInstructions}
                    onChange={(e) => onFormDataChange({ ...formData, handlingInstructions: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 
                      dark:border-gray-600 rounded-xl bg-white 
                      dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                    placeholder="Contoh: Jangan ditumpuk, posisi tegak, dll..."
                  />
                </div>
              </div>

              {/* Image */}
              <div>
                <label className="block text-sm font-medium 
                  text-gray-700 dark:text-gray-300 mb-1">
                  URL Gambar Contoh
                </label>
                <input
                  type="url"
                  value={formData.sampleImage}
                  onChange={(e) => onFormDataChange({ ...formData, sampleImage: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 
                    dark:border-gray-600 rounded-xl bg-white 
                    dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              {/* Form Actions */}
              <div className="flex justify-end space-x-3 pt-4 
                border-t border-gray-200 dark:border-gray-700">
                <button
                  type="button"
                  onClick={onClose}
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
                  {editingItem ? 'Update' : 'Simpan'} Jenis Barang
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
