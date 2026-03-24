'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Calendar, Clock, Eye, Globe, Star, TrendingUp, Sparkles } from 'lucide-react'
import type { BlogPost } from '../types'

interface BlogPostHeaderProps {
  post: BlogPost
}

const getDifficultyColor = (difficulty?: string): string => {
  switch (difficulty) {
    case 'Pemula': return 'text-green-400 bg-green-400/20 border-green-400/20'
    case 'Menengah': return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/20'
    case 'Lanjutan': return 'text-red-400 bg-red-400/20 border-red-400/20'
    default: return 'text-slate-400 bg-slate-400/20 border-slate-400/20'
  }
}

export default function BlogPostHeader({ post }: BlogPostHeaderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <Link 
          href={`/blog?category=${post.category}`}
          className="px-3 py-1 bg-cyan-500/20 text-cyan-400 rounded-full text-sm font-medium border border-cyan-500/20 hover:bg-cyan-500/30 transition-colors"
        >
          {post.category}
        </Link>
        {post.featured && (
          <span className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-full text-xs font-medium border border-yellow-500/20 flex items-center gap-1">
            <Star className="w-3 h-3" />
            Featured
          </span>
        )}
        {post.trending && (
          <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs font-medium border border-red-500/20 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Trending
          </span>
        )}
        {post.difficulty && (
          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getDifficultyColor(post.difficulty)}`}>
            {post.difficulty}
          </span>
        )}
        {post.estimatedValue === 'Premium' && (
          <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-medium border border-purple-500/20 flex items-center gap-1">
            <Sparkles className="w-3 h-3" />
            Premium
          </span>
        )}
      </div>

      <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
        {post.title}
      </h1>

      <div className="flex flex-wrap items-center gap-6 mb-6 text-slate-400">
        <Link href={`/blog/author/${post.author.id}`} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-lg overflow-hidden">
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
          <div>
            <div className="text-white font-medium">{post.author.name}</div>
            <div className="text-sm text-slate-500">{post.author.role}</div>
          </div>
        </Link>
        
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4" />
          <span>{new Date(post.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
        </div>
        
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          <span>{post.readTime}</span>
        </div>
        
        <div className="flex items-center gap-1">
          <Eye className="w-4 h-4" />
          <span>{post.views.toLocaleString()} views</span>
        </div>

        {post.language && (
          <div className="flex items-center gap-1">
            <Globe className="w-4 h-4" />
            <span>{post.language}</span>
          </div>
        )}
      </div>
    </motion.div>
  )
}
