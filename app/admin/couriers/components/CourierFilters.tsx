'use client'

import { FilterStatus, VehicleType } from '../types'

// Label mappings for display
const STATUS_LABELS: Record<FilterStatus, string> = {
  all: 'Semua',
  verified: 'Terverifikasi',
  pending: 'Menunggu',
  rejected: 'Ditolak',
  suspended: 'Ditangguhkan',
}

const VEHICLE_LABELS: Record<VehicleType, string> = {
  all: 'Semua',
  motor: 'Motor',
  mobil: 'Mobil',
  truck: 'Truck',
}

interface CourierFiltersProps {
  searchInput: string
  filterStatus: FilterStatus
  filterVehicle: VehicleType
  search: string
  isLoading?: boolean
  onSearchInputChange: (value: string) => void
  onSearchSubmit: () => void
  onFilterStatusChange: (value: FilterStatus) => void
  onFilterVehicleChange: (value: VehicleType) => void
  onClearSearch: () => void
  onClearStatus: () => void
  onClearVehicle: () => void
  onClearAll: () => void
}

export function CourierFilters({
  searchInput,
  filterStatus,
  filterVehicle,
  search,
  isLoading = false,
  onSearchInputChange,
  onSearchSubmit,
  onFilterStatusChange,
  onFilterVehicleChange,
  onClearSearch,
  onClearStatus,
  onClearVehicle,
  onClearAll,
}: CourierFiltersProps) {
  const hasActiveFilters = search || filterStatus !== 'all' || filterVehicle !== 'all'
  
  // Handle Enter key press
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      onSearchSubmit()
    }
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="md:col-span-2">
          <label htmlFor="search-courier" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Cari Kurir
          </label>
          <div className="relative">
            <input
              id="search-courier"
              type="text"
              placeholder="Nama, email, no. HP, atau plat kendaraan..."
              value={searchInput}
              onChange={(e) => onSearchInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full pl-10 pr-24 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
              aria-label="Cari kurir berdasarkan nama, email, nomor HP, atau plat kendaraan"
            />
            <svg className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <div className="absolute right-2 top-2 flex gap-1">
              {searchInput && (
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600"
                  aria-label="Hapus pencarian"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                onClick={onSearchSubmit}
                disabled={isLoading}
                className="px-3 py-1.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
              >
                {isLoading ? (
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <span>Cari</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label htmlFor="status-filter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Status
          </label>
          <select
            id="status-filter"
            value={filterStatus}
            onChange={(e) => onFilterStatusChange(e.target.value as FilterStatus)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
            aria-label="Filter berdasarkan status kurir"
          >
            <option value="all">Semua Status</option>
            <option value="verified">Terverifikasi</option>
            <option value="pending">Menunggu</option>
            <option value="rejected">Ditolak</option>
            <option value="suspended">Ditangguhkan</option>
          </select>
        </div>

        {/* Vehicle Filter */}
        <div>
          <label htmlFor="vehicle-filter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Jenis Kendaraan
          </label>
          <select
            id="vehicle-filter"
            value={filterVehicle}
            onChange={(e) => onFilterVehicleChange(e.target.value as VehicleType)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors"
            aria-label="Filter berdasarkan jenis kendaraan"
          >
            <option value="all">Semua Kendaraan</option>
            <option value="motor">Motor</option>
            <option value="mobil">Mobil</option>
            <option value="truck">Truck</option>
          </select>
        </div>
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <span className="text-sm text-gray-500">Filter aktif:</span>
          {search && (
            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm flex items-center gap-1">
              Pencarian: {search}
              <button onClick={onClearSearch} className="ml-1 hover:text-indigo-600" aria-label="Hapus filter pencarian">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          )}
          {filterStatus !== 'all' && (
            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm flex items-center gap-1">
              Status: {STATUS_LABELS[filterStatus]}
              <button onClick={onClearStatus} className="ml-1 hover:text-indigo-600" aria-label="Hapus filter status">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          )}
          {filterVehicle !== 'all' && (
            <span className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm flex items-center gap-1">
              Kendaraan: {VEHICLE_LABELS[filterVehicle]}
              <button onClick={onClearVehicle} className="ml-1 hover:text-indigo-600" aria-label="Hapus filter kendaraan">
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </span>
          )}
          <button 
            onClick={onClearAll}
            className="px-3 py-1 text-sm text-red-600 hover:text-red-800 hover:underline"
            aria-label="Hapus semua filter"
          >
            Hapus semua
          </button>
        </div>
      )}
    </div>
  )
}
