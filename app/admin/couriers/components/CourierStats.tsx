'use client'

import { motion } from 'framer-motion'
import { Courier, CourierStats as CourierStatsType, FilterStatus } from '../../types'

interface StatCard {
  label: string
  value: number
  icon: string
  color: string
  status: FilterStatus
}

interface CourierStatsProps {
  statistics: CourierStatsType
  activeFilter: FilterStatus
  onStatClick: (status: FilterStatus) => void
  isLoading?: boolean
}

export function CourierStats({ statistics, activeFilter, onStatClick, isLoading = false }: CourierStatsProps) {
  const stats: StatCard[] = [
    { 
      label: 'Total Kurir', 
      value: statistics.total, 
      icon: '👥', 
      color: 'from-blue-500 to-cyan-500',
      status: 'all'
    },
    { 
      label: 'Terverifikasi', 
      value: statistics.verified, 
      icon: '✓', 
      color: 'from-green-500 to-emerald-500',
      status: 'verified'
    },
    { 
      label: 'Menunggu', 
      value: statistics.pending, 
      icon: '⏳', 
      color: 'from-yellow-500 to-amber-500',
      status: 'pending'
    },
    { 
      label: 'Ditolak', 
      value: statistics.rejected, 
      icon: '✕', 
      color: 'from-red-500 to-pink-500',
      status: 'rejected'
    },
    { 
      label: 'Ditangguhkan', 
      value: statistics.suspended, 
      icon: '⚠', 
      color: 'from-orange-500 to-red-500',
      status: 'suspended'
    },
  ]

  // Show loading skeleton when loading
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="bg-gray-200 dark:bg-gray-700 rounded-2xl p-6 animate-pulse"
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="h-3 w-16 bg-gray-300 dark:bg-gray-600 rounded mb-2" />
                <div className="h-6 w-10 bg-gray-300 dark:bg-gray-600 rounded" />
              </div>
              <div className="h-8 w-8 bg-gray-300 dark:bg-gray-600 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-4">
      {stats.map((stat, index) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          whileHover={{ y: -4 }}
          onClick={() => onStatClick(stat.status)}
          className={`bg-gradient-to-br ${stat.color} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer ${
            activeFilter === stat.status ? 'ring-4 ring-white ring-opacity-60' : ''
          }`}
          role="button"
          tabIndex={0}
          aria-label={`Filter ${stat.label}: ${stat.value}`}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              onStatClick(stat.status)
            }
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/80 text-sm">{stat.label}</p>
              <p className="text-3xl font-bold text-white mt-1">{stat.value}</p>
            </div>
            <span className="text-3xl text-white/50">{stat.icon}</span>
          </div>
        </motion.div>
      ))}
    </div>
  )
}
