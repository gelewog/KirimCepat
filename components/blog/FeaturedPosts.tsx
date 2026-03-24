'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Calendar, 
  Clock, 
  Heart, 
  Bookmark, 
  Share2,
  Star,
  ChevronLeft,
  ChevronRight,
  BookOpen
} from 'lucide-react'
import { BlogPost } from './types'

interface FeaturedPostsProps {
  posts: BlogPost[]
  loading?: boolean
  likedPosts: string[]
  savedPosts: string[]
  onToggleLike: (postId: string) => void
  onToggleSave: (postId: string) => void
  onShare: (post: BlogPost) => void
}

export default function FeaturedPosts({
  posts,
  loading,
  likedPosts,
  savedPosts,
  onToggleLike,
  onToggleSave,
  onShare
}: FeaturedPostsProps) {
  const featuredPosts = posts.filter(post => post.featured)
  const [currentIndex, setCurrentIndex] = useState(0)
  const postsPerSlide = 3
  const totalSlides = Math.ceil(featuredPosts.length / postsPerSlide)

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides)
  }

  const visiblePosts = featuredPosts.slice(
    currentIndex * postsPerSlide,
    (currentIndex + 1) * postsPerSlide
  )

  if (loading) {
    return (
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-400 rounded-xl">
                <Star className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Artikel Unggulan</h2>
            </div>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-slate-800/40 rounded-2xl border border-white/5 p-6 animate-pulse">
                <div className="h-48 bg-slate-700/50 rounded-xl mb-4" />
                <div className="h-4 bg-slate-700/50 rounded w-24 mb-2" />
                <div className="h-6 bg-slate-700/50 rounded w-3/4 mb-4" />
                <div className="h-4 bg-slate-700/50 rounded w-full mb-2" />
                <div className="h-4 bg-slate-700/50 rounded w-2/3" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (featuredPosts.length === 0) return null

  return (
    <section className="py-12 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-r from-yellow-500 to-orange-400 rounded-xl">
              <Star className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Artikel Unggulan</h2>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={prevSlide}
              disabled={totalSlides <= 1}
              className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5 text-slate-400" />
            </button>
            <button 
              onClick={nextSlide}
              disabled={totalSlides <= 1}
              className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Carousel Container - Grid of visible posts */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visiblePosts.map((post, index) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              className="group relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/20 to-orange-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden group-hover:border-white/10 transition-all duration-300">
                <div className="relative h-48 bg-gradient-to-r from-blue-500/20 to-cyan-400/20">
                  {post.image ? (
                    <img 
                      src={post.image} 
                      alt={post.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).style.display = 'none'
                        const container = (e.target as HTMLImageElement).parentElement
                        if (container) {
                          const noImage = document.createElement('div')
                          noImage.className = 'absolute inset-0 flex items-center justify-center text-slate-500 text-sm font-medium'
                          noImage.textContent = 'No Image'
                          container.appendChild(noImage)
                        }
                      }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-6xl">
                      📦
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium border border-yellow-500/20">
                      Featured
                    </span>
                  </div>
                  {post.sponsored && (
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-medium border border-purple-500/20">
                        Sponsored
                      </span>
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-4 mb-3">
                    <Link href={`/blog?category=${encodeURIComponent(post.category)}`} className="text-cyan-400 text-sm font-medium hover:text-cyan-300 transition-colors">
                      {post.category}
                    </Link>
                    <span className="text-slate-500 text-sm flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(post.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    <span className="text-slate-500 text-sm flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {post.readTime}
                    </span>
                  </div>
                  <Link href={`/blog/${post.slug || post.id}`} className="block">
                    <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                  </Link>
                  <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-sm overflow-hidden">
                        {post.author.avatar && !post.author.avatar.startsWith('/') ? (
                          <span>{post.author.avatar}</span>
                        ) : post.author.avatar && post.author.avatar.startsWith('/') ? (
                          <img 
                            src={post.author.avatar} 
                            alt={post.author.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(post.author.name)}`
                            }}
                          />
                        ) : (
                          <img 
                            src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(post.author.name)}`}
                            alt={post.author.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>
                      <Link href={`/blog/author/${post.author.id}`} className="hover:opacity-80 transition-opacity">
                        <div className="text-white text-sm font-medium">{post.author.name}</div>
                        <div className="text-slate-500 text-xs">{post.author.role}</div>
                      </Link>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onToggleLike(post.id)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          likedPosts.includes(post.id)
                            ? 'text-red-400 hover:text-red-300'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={likedPosts.includes(post.id) ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        onClick={() => onToggleSave(post.id)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          savedPosts.includes(post.id)
                            ? 'text-yellow-400 hover:text-yellow-300'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={savedPosts.includes(post.id) ? 'currentColor' : 'none'} />
                      </button>
                      <button
                        onClick={() => onShare(post)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {post.series && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pagination Dots */}
        {totalSlides > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: totalSlides }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIndex 
                    ? 'bg-yellow-500 w-6' 
                    : 'bg-slate-600 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
