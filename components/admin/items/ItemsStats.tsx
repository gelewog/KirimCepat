'use client'

import { motion } from 'framer-motion'
import { ItemStats } from '@/types/item'

interface ItemsStatsProps {
  stats: ItemStats | null
}

export function ItemsStats({ stats }: ItemsStatsProps) {
  if (!stats) return null

  // Handle both API response formats
  const categories = stats.categories || []
  const mostUsed = stats.mostUsed || []
  const totalItems = stats.totalItems ?? stats.total ?? 0
  const activeItems = stats.activeItems ?? stats.active ?? 0

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-gradient-to-br from-blue-500 to-cyan-500 
          rounded-2xl p-6 shadow-lg text-white"
      >
        <p className="text-white/80 text-sm">Total Jenis Barang</p>
        <p className="text-3xl font-bold mt-1">{totalItems}</p>
        <p className="text-white/60 text-xs mt-2">
          {activeItems} aktif
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-gradient-to-br from-purple-500 to-pink-500 
          rounded-2xl p-6 shadow-lg text-white"
      >
        <p className="text-white/80 text-sm">Kategori</p>
        <p className="text-3xl font-bold mt-1">{categories.length}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {categories.slice(0, 3).map(cat => (
            <span key={cat.name} className="text-xs bg-white/20 px-2 py-1 rounded-full">
              {cat.name}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-green-500 to-emerald-500 
          rounded-2xl p-6 shadow-lg text-white lg:col-span-2"
      >
        <p className="text-white/80 text-sm">Paling Sering Digunakan</p>
        <div className="flex items-center space-x-4 mt-2">
          {mostUsed.length > 0 ? mostUsed.map((item, i) => (
            <div key={item.name} className="flex items-center space-x-2">
              <span className="text-xl">{['🥇', '🥈', '🥉'][i]}</span>
              <div>
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-white/60">{item.count}x digunakan</p>
              </div>
            </div>
          )) : (
            <p className="text-sm text-white/60">Belum ada data</p>
          )}
        </div>
      </motion.div>
    </div>
  )
}
