'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { 
  Calendar, 
  Clock, 
  Heart, 
  Bookmark, 
  Share2,
  ArrowRight,
  Eye,
  TrendingUp,
  Zap,
  BookOpen
} from 'lucide-react'
import { BlogPost } from './types'

interface PostCardProps {
  post: BlogPost
  viewMode: 'grid' | 'list'
  likedPosts: string[]
  savedPosts: string[]
  onToggleLike: (postId: string) => void
  onToggleSave: (postId: string) => void
  onShare: (post: BlogPost) => void
}

export default function PostCard({
  post,
  viewMode,
  likedPosts,
  savedPosts,
  onToggleLike,
  onToggleSave,
  onShare
}: PostCardProps) {
  const isLiked = likedPosts.includes(post.id)
  const isSaved = savedPosts.includes(post.id)

  const renderAuthorAvatar = () => (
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
  )

  if (viewMode === 'grid') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="group relative"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden group-hover:border-white/10 transition-all duration-300 cursor-pointer">
          <Link href={`/blog/${post.slug || post.id}`}>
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
              {post.trending && (
                <div className="absolute top-4 left-4">
                  <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium border border-red-500/20 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Trending
                  </span>
                </div>
              )}
              {post.popular && (
                <div className="absolute top-4 right-4">
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium border border-green-500/20 flex items-center gap-1">
                    <Zap className="w-3 h-3" />
                    Populer
                  </span>
                </div>
              )}
            </div>
          </Link>
          <div className="p-6">
            <div className="flex items-center gap-4 mb-3">
              <Link href={`/blog?category=${encodeURIComponent(post.category)}`} className="text-cyan-400 text-sm font-medium hover:text-cyan-300 transition-colors">{post.category}</Link>
              <span className="text-slate-500 text-sm flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(post.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
              </span>
            </div>
            <Link href={`/blog/${post.slug || post.id}`}>
              <h3 className="text-lg font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors line-clamp-2">
                {post.title}
              </h3>
            </Link>
            <p className="text-slate-400 text-sm mb-4 line-clamp-2">
              {post.excerpt}
            </p>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {renderAuthorAvatar()}
                <Link href={`/blog/author/${post.author.id}`} className="hover:opacity-80 transition-opacity">
                  <div>
                    <div className="text-white text-xs font-medium">{post.author.name}</div>
                    <div className="text-slate-500 text-xs">{post.readTime}</div>
                  </div>
                </Link>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <Eye className="w-3 h-3" />
                  {post.views.toLocaleString()}
                </span>
                <button
                  onClick={() => onToggleLike(post.id)}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isLiked
                      ? 'text-red-400 hover:text-red-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className="w-4 h-4" fill={isLiked ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
            {post.series && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs text-slate-400">{post.series.name}</span>
                  <span className="text-xs text-cyan-400">Part {post.series.part}/{post.series.total}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    )
  }

  // List View
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative"
    >
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden group-hover:border-white/10 transition-all duration-300 flex flex-col md:flex-row">
        <div className="md:w-48 h-48 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 flex items-center justify-center">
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
                  noImage.className = 'flex items-center justify-center text-slate-500 text-sm font-medium'
                  noImage.textContent = 'No Image'
                  container.appendChild(noImage)
                }
              }}
            />
          ) : (
            <span className="text-6xl">📦</span>
          )}
        </div>
        <div className="flex-1 p-6">
          <div className="flex items-center gap-4 mb-3 flex-wrap">
            <Link href={`/blog?category=${encodeURIComponent(post.category)}`} className="text-cyan-400 text-sm font-medium hover:text-cyan-300 transition-colors">{post.category}</Link>
            <span className="text-slate-500 text-sm flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {new Date(post.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
            </span>
            <span className="text-slate-500 text-sm flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {post.readTime}
            </span>
            {post.trending && (
              <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                Trending
              </span>
            )}
            {post.popular && (
              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-full text-xs font-medium flex items-center gap-1">
                <Zap className="w-3 h-3" />
                Populer
              </span>
            )}
          </div>
          <Link href={`/blog/${post.slug || post.id}`} className="block">
            <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
              {post.title}
            </h3>
          </Link>
          <p className="text-slate-400 text-sm mb-4">
            {post.excerpt}
          </p>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                {renderAuthorAvatar()}
                <Link href={`/blog/author/${post.author.id}`} className="hover:opacity-80 transition-opacity">
                  <div>
                    <div className="text-white text-sm font-medium">{post.author.name}</div>
                    <div className="text-slate-500 text-xs">{post.author.role}</div>
                  </div>
                </Link>
              </div>
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1">
                  <Eye className="w-3 h-3" />
                  {post.views.toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <Heart className="w-3 h-3" />
                  {post.likes}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.preventDefault()
                  onToggleSave(post.id)
                }}
                className={`p-2 rounded-lg transition-colors ${
                  isSaved
                    ? 'text-yellow-400 hover:text-yellow-300'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault()
                  onShare(post)
                }}
                className="p-2 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <Link 
                href={`/blog/${post.slug || post.id}`}
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-sm px-3 py-2 rounded-lg border border-cyan-400/20 hover:border-cyan-400/40 transition-all"
              >
                Baca <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
          {post.series && (
            <div className="mt-4 pt-4 border-t border-white/10">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <span className="text-xs text-slate-400">{post.series.name}</span>
                <span className="text-xs text-cyan-400">Part {post.series.part}/{post.series.total}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  )
}
