'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import DOMPurify from 'isomorphic-dompurify'
import { ExternalLink } from 'lucide-react'
import type { BlogPost } from '../types'

interface ArticleContentProps {
  post: BlogPost
  processedContent: string
  fontSize: number
}

export default function ArticleContent({ post, processedContent, fontSize }: ArticleContentProps) {
  const sanitizedContent = processedContent 
    ? DOMPurify.sanitize(processedContent) 
    : (post.content ? DOMPurify.sanitize(post.content) : '')

  const fontSizeStyle = { fontSize: fontSize + 'px' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.6 }}
      className="prose prose-invert max-w-none"
      style={fontSizeStyle}
    >
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-8">
        <div className="mb-8 pb-8 border-b border-white/10">
          <p className="text-xl text-slate-300 leading-relaxed italic">
            "{post.excerpt}"
          </p>
        </div>

        <div 
          className="html-content text-slate-300 leading-relaxed space-y-4"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
        />

        <div className="mt-8 pt-8 border-t border-white/10">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link
                key={tag}
                href={`/blog?tag=${tag}`}
                className="px-3 py-1 bg-white/5 text-slate-400 rounded-full text-sm hover:bg-cyan-500/20 hover:text-cyan-400 transition-colors"
              >
                #{tag}
              </Link>
            ))}
          </div>
        </div>

        {post.references && post.references.length > 0 && (
          <div className="mt-8 pt-8 border-t border-white/10">
            <h3 className="text-lg font-semibold text-white mb-4">Referensi</h3>
            <ul className="space-y-2">
              {post.references.map((ref, index) => (
                <li key={index}>
                  <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
                    {ref.title}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}

        {post.license && (
          <div className="mt-8 pt-8 border-t border-white/10 text-xs text-slate-500">
            <p>Lisensi: {post.license}</p>
            {post.lastUpdated && <p>Terakhir diperbarui: {new Date(post.lastUpdated).toLocaleDateString('id-ID')}</p>}
          </div>
        )}
      </div>
    </motion.div>
  )
}
