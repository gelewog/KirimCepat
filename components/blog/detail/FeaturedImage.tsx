'use client'

import Link from 'next/link'
import type { BlogPost } from '../types'

interface FeaturedImageProps {
  post: BlogPost
}

export default function FeaturedImage({ post }: FeaturedImageProps) {
  return (
    <div className="relative w-full mb-8 overflow-hidden rounded-2xl group">
      {post.image ? (
        <div className="w-full bg-gradient-to-r from-blue-500/20 to-cyan-400/20">
          <img 
            src={post.image} 
            alt={post.imageAlt || post.title}
            className="w-full h-auto object-contain"
            style={{ display: 'block', width: '100%' }}
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none'
              const container = (e.target as HTMLImageElement).parentElement
              if (container) {
                const noImage = document.createElement('div')
                noImage.className = 'w-full h-64 flex items-center justify-center text-slate-500 text-sm font-medium bg-gradient-to-r from-blue-500/20 to-cyan-400/20'
                noImage.textContent = 'No Image'
                container.appendChild(noImage)
              }
            }}
          />
        </div>
      ) : (
        <div className="relative aspect-video bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl">
          <div className="absolute inset-0 flex items-center justify-center">
            📦 text-8xl
          </div>
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
      <div className="absolute bottom-6 left-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag) => (
            <Link
              key={tag}
              href={`/blog?tag=${tag}`}
              className="px-3 py-1 bg-white/10 backdrop-blur-sm rounded-full text-sm text-white hover:bg-white/20 transition-colors"
            >
              #{tag}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
