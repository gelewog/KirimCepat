'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Search, 
  Settings, 
  Newspaper, 
  Users, 
  BookOpen,
  Sparkles 
} from 'lucide-react'
import { Category, Author, Series, DateRange } from './types'

interface BlogHeroProps {
  searchQuery: string
  setSearchQuery: (query: string) => void
  dateRange: DateRange
  setDateRange: (range: DateRange) => void
  readingTime: [number, number]
  setReadingTime: (time: [number, number]) => void
  onClearFilters: () => void
  categories: Category[]
  authors: Author[]
  series: Series[]
  totalArticles: number
}

export default function BlogHero({
  searchQuery,
  setSearchQuery,
  dateRange,
  setDateRange,
  readingTime,
  setReadingTime,
  onClearFilters,
  categories,
  authors,
  series,
  totalArticles
}: BlogHeroProps) {
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const handleSearchChange = (value: string) => {
    setSearchQuery(value)
  }

  return (
    <section className="relative pt-32 pb-20 px-6 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto text-center relative z-10"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-white/10 mb-8"
        >
          <Sparkles className="w-4 h-4 text-cyan-400" />
          <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
            Insights & Updates
          </span>
        </motion.div>

        <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
          Blog &{' '}
          <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
            Artikel
          </span>
        </h1>
        
        <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
          Dapatkan wawasan terbaru tentang industri logistik, tips bisnis, 
          dan inovasi teknologi dari para ahli KirimCepat.
        </p>

        {/* Search Bar with Advanced Options */}
        <div className="max-w-2xl mx-auto relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Cari artikel, tips, atau topik..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full pl-12 pr-12 py-4 bg-slate-800/40 backdrop-blur-sm border border-white/10 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/50 transition-colors"
            />
            <button
              onClick={() => setShowAdvancedSearch(!showAdvancedSearch)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {/* Advanced Search */}
          <AnimatePresence>
            {showAdvancedSearch && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute top-full left-0 right-0 mt-2 p-4 bg-slate-800 rounded-xl border border-white/10 shadow-xl z-20"
              >
                <h4 className="text-white font-medium mb-3">Pencarian Lanjutan</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Rentang Tanggal</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={dateRange.start}
                        onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                        className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm"
                      />
                      <input
                        type="date"
                        value={dateRange.end}
                        onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                        className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Waktu Baca (menit)</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={readingTime[0]}
                        onChange={(e) => setReadingTime([parseInt(e.target.value) || 0, readingTime[1]])}
                        min="0"
                        max="60"
                        className="w-20 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm"
                        placeholder="Min"
                      />
                      <span className="text-slate-400">-</span>
                      <input
                        type="number"
                        value={readingTime[1]}
                        onChange={(e) => setReadingTime([readingTime[0], parseInt(e.target.value) || 30])}
                        min="0"
                        max="60"
                        className="w-20 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm"
                        placeholder="Max"
                      />
                    </div>
                  </div>
                  <button
                    onClick={onClearFilters}
                    className="w-full px-3 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors text-sm"
                  >
                    Reset Semua Filter
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Quick Stats */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-8">
          <div className="flex items-center gap-2 text-slate-400">
            <Newspaper className="w-4 h-4" />
            <span>{totalArticles} Artikel</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <Users className="w-4 h-4" />
            <span>{authors.length} Penulis</span>
          </div>
          <div className="flex items-center gap-2 text-slate-400">
            <BookOpen className="w-4 h-4" />
            <span>{series.length} Series</span>
          </div>
        </div>
      </motion.div>
    </section>
  )
}
