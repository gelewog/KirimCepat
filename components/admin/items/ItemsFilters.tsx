'use client'

import { motion } from 'framer-motion'
import { CATEGORIES, VEHICLE_OPTIONS, VehicleType } from '@/types/item'

interface ItemsFiltersProps {
  search: string
  filterCategory: string
  filterVehicle: VehicleType | 'all'
  showInactive: boolean
  itemCount: number
  onSearchChange: (value: string) => void
  onCategoryChange: (value: string) => void
  onVehicleChange: (value: VehicleType | 'all') => void
  onShowInactiveChange: (value: boolean) => void
}

export function ItemsFilters({
  search,
  filterCategory,
  filterVehicle,
  showInactive,
  itemCount,
  onSearchChange,
  onCategoryChange,
  onVehicleChange,
  onShowInactiveChange,
}: ItemsFiltersProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.4 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 
            dark:text-gray-300 mb-2">
            Cari Jenis Barang
          </label>
          <div className="relative">
            <input
              type="text"
              placeholder="Nama atau deskripsi..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 
                dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                text-gray-900 dark:text-white focus:ring-2 
                focus:ring-indigo-500 focus:border-transparent"
            />
            <svg className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" 
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" 
                strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Category Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 
            dark:text-gray-300 mb-2">
            Kategori
          </label>
          <select
            value={filterCategory}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 
              dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
              text-gray-900 dark:text-white focus:ring-2 
              focus:ring-indigo-500"
          >
            <option value="all">Semua Kategori</option>
            {CATEGORIES.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        {/* Vehicle Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 
            dark:text-gray-300 mb-2">
            Kendaraan
          </label>
          <select
            value={filterVehicle}
            onChange={(e) => onVehicleChange(e.target.value as VehicleType | 'all')}
            className="w-full px-4 py-3 border border-gray-300 
              dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
              text-gray-900 dark:text-white focus:ring-2 
              focus:ring-indigo-500"
          >
            <option value="all">Semua Kendaraan</option>
            {VEHICLE_OPTIONS.map(v => (
              <option key={v.value} value={v.value}>
                {v.icon} {v.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Additional Filters */}
      <div className="flex items-center space-x-4 mt-4 pt-4 
        border-t border-gray-200 dark:border-gray-700">
        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={showInactive}
            onChange={(e) => onShowInactiveChange(e.target.checked)}
            className="w-4 h-4 text-indigo-600 rounded 
              border-gray-300 focus:ring-indigo-500"
          />
          <span className="text-sm text-gray-700 dark:text-gray-300">
            Tampilkan tidak aktif
          </span>
        </label>

        <span className="text-sm text-gray-500">
          Menampilkan {itemCount} jenis barang
        </span>
      </div>
    </motion.div>
  )
}
