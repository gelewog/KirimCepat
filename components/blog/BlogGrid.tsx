'use client'

import { motion } from 'framer-motion'
import { Loader2, RefreshCw, ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { BlogPost } from './types'
import PostCard from './PostCard'

interface BlogGridProps {
  posts: BlogPost[]
  loading: boolean
  error: string
  viewMode: 'grid' | 'list'
  page: number
  totalPages: number
  totalPosts: number
  limit: number
  selectedTags: string[]
  likedPosts: string[]
  savedPosts: string[]
  hasMore: boolean
  onToggleLike: (postId: string) => void
  onToggleSave: (postId: string) => void
  onShare: (post: BlogPost) => void
  onRefresh: () => void
  onClearFilters: () => void
  onGoToPage: (page: number) => void
}

export default function BlogGrid({
  posts,
  loading,
  error,
  viewMode,
  page,
  totalPages,
  totalPosts,
  limit,
  selectedTags,
  likedPosts,
  savedPosts,
  hasMore,
  onToggleLike,
  onToggleSave,
  onShare,
  onRefresh,
  onClearFilters,
  onGoToPage
}: BlogGridProps) {
  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: (number | string)[] = []
    const maxVisible = 5
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i)
    } else {
      if (page <= 3) {
        for (let i = 1; i <= 4; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      } else if (page >= totalPages - 2) {
        pages.push(1)
        pages.push('...')
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i)
      } else {
        pages.push(1)
        pages.push('...')
        for (let i = page - 1; i <= page + 1; i++) pages.push(i)
        pages.push('...')
        pages.push(totalPages)
      }
    }
    
    return pages
  }

  return (
    <div className="space-y-6">
      {/* Posts */}
      <div className={`grid ${viewMode === 'grid' ? 'md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-6`}>
        {loading && page === 1 ? (
          // Skeleton Loading
          Array.from({ length: limit }).map((_, i) => (
            viewMode === 'grid' ? (
              <div key={i} className="bg-slate-800/40 rounded-2xl border border-white/5 p-6 animate-pulse">
                <div className="h-48 bg-slate-700/50 rounded-xl mb-4" />
                <div className="h-4 bg-slate-700/50 rounded w-3/4 mb-2" />
                <div className="h-4 bg-slate-700/50 rounded w-1/2 mb-4" />
                <div className="h-3 bg-slate-700/50 rounded w-full mb-2" />
                <div className="h-3 bg-slate-700/50 rounded w-2/3" />
              </div>
            ) : (
              <div key={i} className="bg-slate-800/40 rounded-2xl border border-white/5 p-6 animate-pulse flex flex-col md:flex-row gap-6">
                <div className="md:w-48 h-48 bg-slate-700/50 rounded-xl flex-shrink-0" />
                <div className="flex-1">
                  <div className="h-4 bg-slate-700/50 rounded w-24 mb-3" />
                  <div className="h-6 bg-slate-700/50 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-slate-700/50 rounded w-1/2 mb-4" />
                  <div className="h-3 bg-slate-700/50 rounded w-full mb-2" />
                  <div className="h-3 bg-slate-700/50 rounded w-2/3 mb-4" />
                  <div className="flex items-center gap-4">
                    <div className="h-8 w-8 bg-slate-700/50 rounded-full" />
                    <div className="h-3 w-32 bg-slate-700/50 rounded" />
                  </div>
                </div>
              </div>
            )
          ))
        ) : posts.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <div className="w-20 h-20 bg-slate-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-500" />
            </div>
            <p className="text-slate-400 text-lg mb-2">Tidak ada artikel ditemukan</p>
            <p className="text-sm text-slate-500">
              Coba ubah kata kunci atau filter pencarian Anda
            </p>
            <button
              onClick={onClearFilters}
              className="mt-4 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-lg hover:shadow-lg transition-all"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          posts.map((post, index) => (
            <PostCard
              key={post.id}
              post={post}
              viewMode={viewMode}
              likedPosts={likedPosts}
              savedPosts={savedPosts}
              onToggleLike={onToggleLike}
              onToggleSave={onToggleSave}
              onShare={onShare}
            />
          ))
        )}
      </div>

      {/* Loading More Indicator */}
      {loading && page > 1 && (
        <div className="text-center py-8">
          <Loader2 className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
        </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && posts.length > 0 && (
        <div className="mt-8 flex flex-col items-center gap-4">
          <div className="text-slate-400 text-sm">
            Menampilkan <span className="text-white font-medium">{(page - 1) * limit + 1}</span> - <span className="text-white font-medium">{Math.min(page * limit, totalPosts)}</span> dari <span className="text-white font-medium">{totalPosts}</span> artikel
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => onGoToPage(page - 1)}
              disabled={page === 1}
              className={`p-2 rounded-lg transition-colors ${
                page === 1
                  ? 'bg-white/5 text-slate-600 cursor-not-allowed'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            {getPageNumbers().map((p, index) => (
              typeof p === 'number' ? (
                <button
                  key={index}
                  onClick={() => onGoToPage(p)}
                  className={`min-w-[40px] h-10 rounded-lg font-medium transition-all ${
                    page === p
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {p}
                </button>
              ) : (
                <span key={index} className="text-slate-500 px-2">
                  {p}
                </span>
              )
            ))}

            <button
              onClick={() => onGoToPage(page + 1)}
              disabled={page === totalPages}
              className={`p-2 rounded-lg transition-colors ${
                page === totalPages
                  ? 'bg-white/5 text-slate-600 cursor-not-allowed'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* No More Posts */}
      {!hasMore && posts.length > 0 && (
        <div className="text-center py-8">
          <p className="text-slate-500 text-sm">Tidak ada artikel lagi</p>
        </div>
      )}
    </div>
  )
}
