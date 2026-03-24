'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'
import type { BlogPost } from '../types'

interface RelatedPostsProps {
  posts: BlogPost[]
}

const getDifficultyColor = (difficulty?: string): string => {
  switch (difficulty) {
    case 'Pemula': return 'text-green-400 bg-green-400/20 border-green-400/20'
    case 'Menengah': return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/20'
    case 'Lanjutan': return 'text-red-400 bg-red-400/20 border-red-400/20'
    default: return 'text-slate-400 bg-slate-400/20 border-slate-400/20'
  }
}

export default function RelatedPosts({ posts }: RelatedPostsProps) {
  if (!posts || posts.length === 0) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.6 }}
      className="mt-12"
    >
      <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
        <BookOpen className="w-5 h-5 text-cyan-400" />
        Artikel Terkait
      </h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {posts.map((relatedPost) => (
          <div
            key={relatedPost.id}
            className="group"
          >
            <Link
              href={`/blog/${relatedPost.slug || relatedPost.id}`}
              className="block"
            >
              <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden group-hover:border-white/20 transition-all">
                {relatedPost.image ? (
                  <img 
                    src={relatedPost.image} 
                    alt={relatedPost.title}
                    className="h-32 w-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                      const container = (e.target as HTMLImageElement).parentElement
                      if (container) {
                        const noImage = document.createElement('div')
                        noImage.className = 'h-32 flex items-center justify-center text-slate-500 text-sm font-medium'
                        noImage.textContent = 'No Image'
                        container.appendChild(noImage)
                      }
                    }}
                  />
                ) : (
                  <div className="h-32 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 flex items-center justify-center text-4xl">
                    📦
                  </div>
                )}
                <div className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Link href={`/blog?category=${relatedPost.category}`} className="text-cyan-400 text-xs font-medium hover:underline">
                      {relatedPost.category}
                    </Link>
                    <span className="text-slate-500 text-xs">•</span>
                    <span className="text-slate-500 text-xs">{relatedPost.readTime}</span>
                  </div>
                  <h4 className="text-white font-medium mb-2 line-clamp-2 group-hover:text-cyan-400 transition-colors">
                    {relatedPost.title}
                  </h4>
                  <p className="text-slate-400 text-xs line-clamp-2">
                    {relatedPost.excerpt}
                  </p>
                  {relatedPost.difficulty && (
                    <div className={`mt-2 text-xs px-2 py-0.5 rounded-full inline-block ${getDifficultyColor(relatedPost.difficulty)}`}>
                      {relatedPost.difficulty}
                    </div>
                  )}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </motion.div>
  )
}
