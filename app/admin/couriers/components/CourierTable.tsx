'use client'

import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import { Courier, SortField, SortDirection } from '../../types'

interface CourierTableProps {
  couriers: Courier[]
  selectedCouriers: number[]
  sortBy: SortField
  sortDirection: SortDirection
  isSorting: boolean
  loading: boolean
  newCourierIds: Set<number>
  onSelectAll: (checked: boolean) => void
  onSelectCourier: (id: number, checked: boolean) => void
  onSort: (field: SortField) => void
  onViewDetail: (courier: Courier) => void
  onApprove: (id: number) => void
  onReject: (courier: Courier) => void
  onSuspend: (id: number) => void
  onActivate: (id: number) => void
  onReverify: (id: number) => void
  getStatusBadge: (courier: Courier) => {
    label: string
    color: string
    textColor: string
    icon: string
  }
  getSortIcon: (field: SortField) => React.ReactNode
  onRetry?: () => void
}

export function CourierTable({
  couriers,
  selectedCouriers,
  sortBy,
  sortDirection,
  isSorting,
  loading,
  newCourierIds,
  onSelectAll,
  onSelectCourier,
  onSort,
  onViewDetail,
  onApprove,
  onReject,
  onSuspend,
  onActivate,
  onReverify,
  getStatusBadge,
  getSortIcon,
  onRetry,
}: CourierTableProps) {
  if (loading || isSorting) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center space-x-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
              <div className="w-4 h-4 bg-gray-200 dark:bg-gray-600 rounded" />
              <div className="w-10 h-10 bg-gray-200 dark:bg-gray-600 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded w-3/4" />
                <div className="h-3 bg-gray-200 dark:bg-gray-600 rounded w-1/2" />
              </div>
              <div className="w-20 h-6 bg-gray-200 dark:bg-gray-600 rounded" />
              <div className="w-24 h-8 bg-gray-200 dark:bg-gray-600 rounded-lg" />
            </div>
          ))}
        </div>
        <p className="text-center text-gray-500 mt-4">
          {isSorting ? 'Mengurutkan data...' : 'Memuat data kurir...'}
        </p>
      </div>
    )
  }

  // Handle retry
  const handleRetry = () => {
    if (onRetry) {
      onRetry()
    } else {
      window.location.reload()
    }
  }

  if (couriers.length === 0 && !loading) {
    return (
      <div className="p-12 text-center">
        <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <p className="text-gray-500 mb-4">Tidak ada data kurir</p>
        <button
          onClick={handleRetry}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
        >
          Muat Ulang
        </button>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto min-w-0">
      <table className="w-full" role="table" aria-label="Tabel data kurir">
        <thead className="bg-gray-50 dark:bg-gray-900/50">
          <tr>
            <th scope="col" className="px-6 py-4 w-10">
              <input
                type="checkbox"
                checked={selectedCouriers.length === couriers.length && couriers.length > 0}
                onChange={(e) => onSelectAll(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                aria-label="Pilih semua kurir di halaman ini"
              />
            </th>
            <th
              scope="col"
              onClick={() => onSort('name')}
              className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Urutkan berdasarkan nama"
              aria-sort={sortBy === 'name' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
            >
              <span className="flex items-center gap-1">
                Kurir {getSortIcon('name')}
              </span>
            </th>
            <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Kontak
            </th>
            <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Kendaraan
            </th>
            <th scope="col" className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th
              scope="col"
              onClick={() => onSort('totalDeliveries')}
              className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800"
              aria-label="Urutkan berdasarkan performa"
              aria-sort={sortBy === 'totalDeliveries' ? (sortDirection === 'asc' ? 'ascending' : 'descending') : 'none'}
            >
              <span className="flex items-center gap-1">
                Performa {getSortIcon('totalDeliveries')}
              </span>
            </th>
            <th scope="col" className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Aksi
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {couriers.map((courier, index) => {
            const statusBadge = getStatusBadge(courier)
            return (
              <motion.tr
                key={courier.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ backgroundColor: 'rgba(0,0,0,0.02)' }}
                className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-500 ${
                  newCourierIds.has(courier.id)
                    ? 'bg-primary-50/80 dark:bg-primary-900/30'
                    : !courier.isVerified && courier.user.status === 'ACTIVE'
                      ? 'bg-yellow-50/50 dark:bg-yellow-900/10'
                      : ''
                }`}
              >
                <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                  <input
                    type="checkbox"
                    checked={selectedCouriers.includes(courier.id)}
                    onChange={(e) => onSelectCourier(courier.id, e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    aria-label={`Pilih ${courier.user.name}`}
                  />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    {courier.profile?.profilePhoto ? (
                      <img
                        src={courier.profile.profilePhoto}
                        alt={`Foto profil ${courier.user.name}`}
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                    ) : (
                      <img
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(courier.user.name)}&backgroundColor=6366f1,8b5cf6,a855f7&backgroundType=gradientLinear`}
                        alt={`Avatar ${courier.user.name}`}
                        className="w-10 h-10 rounded-xl"
                      />
                    )}
                    <div className="ml-3">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {courier.user.name}
                        </p>
                        {!courier.isVerified && courier.user.status === 'ACTIVE' && (
                          <span className="relative flex h-2 w-2" aria-label="Kurir baru">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-yellow-500"></span>
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">
                        Bergabung {formatDistanceToNow(new Date(courier.user.createdAt), { addSuffix: true, locale: id })}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <p className="text-sm text-gray-900 dark:text-white">{courier.phone}</p>
                  <p className="text-xs text-gray-500">{courier.user.email}</p>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{courier.vehicleType}</p>
                  {courier.licensePlate && (
                    <p className="text-xs text-gray-500">{courier.licensePlate}</p>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-medium ${statusBadge.color} ${statusBadge.textColor} shadow-sm`}>
                    {statusBadge.icon} {statusBadge.label}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {courier.stats?.totalDeliveries || 0}
                    </span>
                    <span className="text-xs text-gray-500">pengiriman</span>
                  </div>
                  <div className="flex items-center mt-1" aria-label={`Rating: ${courier.stats?.averageRating?.toFixed(1) || 0} dari 5`}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-3 h-3 ${
                          star <= Math.round(courier.stats?.averageRating || 0)
                            ? 'text-yellow-400'
                            : 'text-gray-300 dark:text-gray-600'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={(e) => {
                      e.stopPropagation()
                      onViewDetail(courier)
                    }}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                    title="Lihat Detail"
                    aria-label={`Lihat detail ${courier.user.name}`}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </motion.button>

                  {!courier.isVerified && courier.user.status === 'ACTIVE' && (
                    <>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          onApprove(courier.id)
                        }}
                        className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                        title="Verifikasi"
                        aria-label={`Verifikasi ${courier.user.name}`}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation()
                          onReject(courier)
                        }}
                        className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        title="Tolak"
                        aria-label={`Tolak ${courier.user.name}`}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </motion.button>
                    </>
                  )}

                  {courier.user.status === 'REJECTED' && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        onReverify(courier.id)
                      }}
                      className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                      title="Verifikasi Ulang"
                      aria-label={`Verifikasi ulang ${courier.user.name}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </motion.button>
                  )}

                  {courier.isVerified && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        onSuspend(courier.id)
                      }}
                      className="p-2 text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-900/20 rounded-lg transition-colors"
                      title="Tangguhkan"
                      aria-label={`Tangguhkan ${courier.user.name}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
                      </svg>
                    </motion.button>
                  )}

                  {courier.user.status === 'SUSPENDED' && (
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation()
                        onActivate(courier.id)
                      }}
                      className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                      title="Aktifkan"
                      aria-label={`Aktifkan ${courier.user.name}`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </motion.button>
                  )}
                </td>
              </motion.tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
