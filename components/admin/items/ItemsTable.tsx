'use client'

import { motion } from 'framer-motion'
import { ItemType, VEHICLE_OPTIONS } from '@/types/item'

interface ItemsTableProps {
  items: ItemType[]
  loading: boolean
  onEdit: (item: ItemType) => void
  onViewDetail: (item: ItemType) => void
  onToggleActive: (item: ItemType) => void
  onDelete: (item: ItemType) => void
}

export function ItemsTable({
  items,
  loading,
  onEdit,
  onViewDetail,
  onToggleActive,
  onDelete,
}: ItemsTableProps) {
  if (loading) {
    return (
      <div className="p-12 text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 
          border-4 border-indigo-500 border-t-transparent"></div>
        <p className="text-gray-500 mt-4">Memuat data...</p>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="p-12 text-center">
        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" 
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" 
            strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
        <p className="text-gray-500">Tidak ada data jenis barang</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-gray-900/50">
          <tr>
            <th className="px-6 py-4 text-left text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Nama
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Kategori
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Harga Dasar
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Kendaraan
            </th>
            <th className="px-6 py-4 text-left text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Berat (kg)
            </th>
            <th className="px-6 py-4 text-center text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-4 text-center text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Digunakan
            </th>
            <th className="px-6 py-4 text-right text-xs font-medium 
              text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {items.map((item, index) => (
            <motion.tr
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
              className="hover:bg-gray-50 dark:hover:bg-gray-700/50 
                transition-colors cursor-pointer"
              onClick={() => onViewDetail(item)}
            >
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-xl 
                    bg-gradient-to-r from-indigo-500 to-purple-600 
                    flex items-center justify-center text-white 
                    font-bold text-lg">
                    {item.name.charAt(0)}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900 
                      dark:text-white">
                      {item.name}
                    </p>
                    {item.description && (
                      <p className="text-xs text-gray-500 truncate max-w-xs">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className="px-3 py-1 bg-indigo-100 
                  text-indigo-800 rounded-lg text-xs font-medium">
                  {item.category}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <p className="text-sm font-medium text-gray-900">
                  Rp {item.basePrice.toLocaleString('id-ID')}
                </p>
                <p className="text-xs text-gray-500">
                  x{item.weightMultiplier}/kg
                </p>
              </td>
              <td className="px-6 py-4">
                <div className="flex space-x-1">
                  {item.allowedVehicles.map(v => (
                    <span key={v} className="text-lg" 
                      title={VEHICLE_OPTIONS.find(vo => vo.value === v)?.label}>
                      {VEHICLE_OPTIONS.find(vo => vo.value === v)?.icon}
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <p className="text-sm text-gray-900">
                  {item.minWeight} - {item.maxWeight} kg
                </p>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-center">
                <span className={`px-2 py-1 text-xs font-medium rounded-full
                  ${item.isActive 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-gray-100 text-gray-800'}`}>
                  {item.isActive ? 'Aktif' : 'Tidak Aktif'}
                </span>
                {item.isFragile && (
                  <span className="ml-2 text-yellow-600" title="Barang Rapuh">
                    ⚠️
                  </span>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-center">
                <span className="text-sm font-medium text-indigo-600">
                  {item.usageCount}
                </span>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right">
                <div className="flex items-center justify-end space-x-2">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onEdit(item)
                    }}
                    className="p-2 text-blue-600 hover:bg-blue-50 
                      rounded-lg transition-colors"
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
                      onToggleActive(item)
                    }}
                    className={`p-2 rounded-lg transition-colors
                      ${item.isActive 
                        ? 'text-yellow-600 hover:bg-yellow-50' 
                        : 'text-green-600 hover:bg-green-50'}`}
                    title={item.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                  >
                    {item.isActive ? (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" 
                          strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" 
                          strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onDelete(item)
                    }}
                    className="p-2 text-red-600 hover:bg-red-50 
                      rounded-lg transition-colors"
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
          ))}
        </tbody>
      </table>
    </div>
  )
}
