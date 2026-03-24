'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Layers, ArrowLeft, ArrowRight } from 'lucide-react'
import type { SeriesInfo } from '../types'

interface SeriesNavigationProps {
  series: SeriesInfo
}

export default function SeriesNavigation({ series }: SeriesNavigationProps) {
  if (!series) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.6 }}
      className="mt-8"
    >
      <div className="bg-gradient-to-r from-blue-500/10 to-cyan-400/10 rounded-2xl border border-white/5 p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-lg">
            <Layers className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{series.name}</h3>
            {series.description && (
              <p className="text-sm text-slate-400">{series.description}</p>
            )}
          </div>
        </div>

        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm text-slate-400">Bagian {series.part} dari {series.total}</span>
            <span className="text-sm text-cyan-400">{Math.round((series.part / series.total) * 100)}% selesai</span>
          </div>
          <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
              initial={{ width: 0 }}
              animate={{ width: `${(series.part / series.total) * 100}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="flex justify-between mt-4 gap-4">
            {series.part > 1 && series.previousArticle ? (
              <Link 
                href={`/blog/${series.previousArticle.slug}`}
                className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="truncate max-w-[150px]">{series.previousArticle.title}</span>
              </Link>
            ) : series.part > 1 ? (
              <span className="flex items-center gap-2 text-sm text-slate-500 cursor-not-allowed">
                <ArrowLeft className="w-4 h-4" />
                Bagian Sebelumnya
              </span>
            ) : (
              <span />
            )}
            {series.part < series.total && series.nextArticle ? (
              <Link 
                href={`/blog/${series.nextArticle.slug}`}
                className="flex items-center gap-2 text-sm text-cyan-400 hover:text-cyan-300 transition-colors ml-auto"
              >
                <span className="truncate max-w-[150px]">{series.nextArticle.title}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : series.part < series.total ? (
              <span className="flex items-center gap-2 text-sm text-slate-500 cursor-not-allowed ml-auto">
                Bagian Selanjutnya
                <ArrowRight className="w-4 h-4" />
              </span>
            ) : (
              <span />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
