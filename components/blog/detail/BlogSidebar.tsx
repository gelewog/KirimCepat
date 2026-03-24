'use client'

import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import type { BlogPost, ReadingProgress } from '../types'

interface BlogSidebarProps {
  relatedPosts: BlogPost[]
  readingProgress: ReadingProgress
  showTOC: boolean
  onToggleTOC: () => void
}

export default function BlogSidebar({ 
  relatedPosts, 
  readingProgress, 
  showTOC, 
  onToggleTOC 
}: BlogSidebarProps) {
  return (
    <AnimatePresence>
      {showTOC && (
        <motion.aside
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="hidden lg:block w-72 flex-shrink-0"
        >
          <div className="sticky top-24 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
            <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              Artikel Terbaru
            </h3>
            <nav className="space-y-3 max-h-[calc(100vh-200px)] overflow-y-auto">
              {relatedPosts.length > 0 ? (
                relatedPosts.slice(0, 5).map((relatedPost, index) => (
                  <Link
                    key={relatedPost.id || index}
                    href={`/blog/${relatedPost.slug || relatedPost.id}`}
                    className="block w-full text-left text-sm py-2 px-3 rounded-lg transition-all text-slate-400 hover:text-white hover:bg-white/5"
                  >
                    <span className="line-clamp-2">{relatedPost.title}</span>
                  </Link>
                ))
              ) : (
                <p className="text-slate-500 text-sm">Tidak ada artikel terkait</p>
              )}
            </nav>

            <div className="mt-6 pt-6 border-t border-white/10">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Kata:</span>
                  <span className="text-white">{readingProgress.wordCount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Waktu Baca:</span>
                  <span className="text-white">{readingProgress.timeLeft} menit</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-400">Progress:</span>
                  <span className="text-cyan-400">{Math.round(readingProgress.percentage)}%</span>
                </div>
              </div>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
