'use client'

import Link from 'next/link'
import { 
  Filter, 
  Tag, 
  TrendingUp, 
  Users, 
  BookOpen,
  Check 
} from 'lucide-react'
import { Category, Tag as TagType, Author, Series } from './types'

interface BlogSidebarProps {
  categories: Category[]
  tags: TagType[]
  authors: Author[]
  series: Series[]
  loading?: boolean
  selectedCategoryId: string
  selectedCategory: string
  selectedTags: string[]
  selectedAuthor: string | null
  selectedSeries: string | null
  onCategorySelect: (id: string, name: string) => void
  onTagToggle: (tag: string) => void
  onAuthorSelect: (authorId: string | null) => void
  onSeriesSelect: (seriesId: string | null) => void
  onSubscribe: () => void
  subscribed: boolean
  email: string
  setEmail: (email: string) => void
  newsletterTopics: string[]
  setNewsletterTopics: (topics: string[]) => void
}

const getCategoryIcon = (iconName: string) => {
  const icons: Record<string, any> = {
    Newspaper: Filter,
    TrendingUp: Filter,
    Zap: Filter,
    PenTool: Filter,
    Package: Filter,
    ShoppingBag: Filter
  }
  return icons[iconName] || Filter
}

const getTagColor = (color: string) => {
  const colors: Record<string, string> = {
    blue: 'bg-blue-500/20 text-blue-400 border-blue-500/20',
    green: 'bg-green-500/20 text-green-400 border-green-500/20',
    purple: 'bg-purple-500/20 text-purple-400 border-purple-500/20',
    yellow: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20',
    cyan: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/20',
    pink: 'bg-pink-500/20 text-pink-400 border-pink-500/20',
    indigo: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/20',
    orange: 'bg-orange-500/20 text-orange-400 border-orange-500/20'
  }
  return colors[color] || 'bg-white/5 text-slate-400 border-white/10'
}

export default function BlogSidebar({
  categories,
  tags,
  authors,
  series,
  loading,
  selectedCategoryId,
  selectedCategory,
  selectedTags,
  selectedAuthor,
  selectedSeries,
  onCategorySelect,
  onTagToggle,
  onAuthorSelect,
  onSeriesSelect,
  onSubscribe,
  subscribed,
  email,
  setEmail,
  newsletterTopics,
  setNewsletterTopics
}: BlogSidebarProps) {
  const topicOptions = ['Tips Bisnis', 'Update Teknologi', 'Promo Spesial', 'Event & Webinar']

  const handleTopicToggle = (topic: string) => {
    if (newsletterTopics.includes(topic)) {
      setNewsletterTopics(newsletterTopics.filter(t => t !== topic))
    } else {
      setNewsletterTopics([...newsletterTopics, topic])
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        {/* Categories Skeleton */}
        <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 animate-pulse">
          <div className="h-6 w-24 bg-slate-700/50 rounded mb-4" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-12 bg-slate-700/30 rounded-xl" />
            ))}
          </div>
        </div>

        {/* Tags Skeleton */}
        <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 animate-pulse">
          <div className="h-6 w-32 bg-slate-700/50 rounded mb-4" />
          <div className="flex flex-wrap gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-8 w-20 bg-slate-700/30 rounded-lg" />
            ))}
          </div>
        </div>

        {/* Authors Skeleton */}
        <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 animate-pulse">
          <div className="h-6 w-32 bg-slate-700/50 rounded mb-4" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-slate-700/30 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Categories */}
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Filter className="w-4 h-4 text-cyan-400" />
          Kategori
        </h3>
        <div className="space-y-2">
          {categories.map((category) => {
            const Icon = getCategoryIcon(category.icon || 'Newspaper')
            const isSelected = selectedCategoryId === category.id
            return (
              <button
                key={category.id}
                onClick={() => onCategorySelect(category.id, category.name)}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all duration-300 ${
                  isSelected
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                    : 'hover:bg-white/5 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{category.name}</span>
                </div>
                <span className={`text-sm px-2 py-1 rounded-lg ${
                  isSelected ? 'bg-white/20' : 'bg-white/5'
                }`}>
                  {category.count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Popular Tags */}
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Tag className="w-4 h-4 text-cyan-400" />
          Topik Populer
        </h3>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <button
              key={tag.id}
              onClick={() => onTagToggle(tag.name)}
              className={`px-3 py-1 rounded-lg text-sm transition-all duration-300 border ${
                selectedTags.includes(tag.name)
                  ? getTagColor(tag.color || 'blue')
                  : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'
              }`}
            >
              #{tag.name}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Authors */}
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Users className="w-4 h-4 text-cyan-400" />
          Penulis Teraktif
        </h3>
        <div className="space-y-4">
          {authors.map((author) => (
            <button
              key={author.id}
              onClick={() => onAuthorSelect(selectedAuthor === author.id ? null : author.id)}
              className={`w-full flex items-center gap-3 p-2 rounded-xl transition-all ${
                selectedAuthor === author.id
                  ? 'bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-blue-500/20'
                  : 'hover:bg-white/5'
              }`}
            >
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-lg overflow-hidden">
                {author.avatar && !author.avatar.startsWith('/') && !author.avatar.startsWith('http') ? (
                  <span>{author.avatar}</span>
                ) : author.avatar && (author.avatar.startsWith('/') || author.avatar.startsWith('http')) ? (
                  <img 
                    src={author.avatar} 
                    alt={author.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author.name)}`
                    }}
                  />
                ) : (
                  <img 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author.name)}`}
                    alt={author.name}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="flex-1 text-left">
                <div className="text-white font-medium text-sm">{author.name}</div>
                <div className="text-slate-500 text-xs">{author.role}</div>
              </div>
              <div className="text-xs text-slate-400">
                {author.posts} posts
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Article Series */}
      {series.length > 0 && (
        <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            Series Artikel
          </h3>
          <div className="space-y-3">
            {series.map((s) => (
              <button
                key={s.id}
                onClick={() => onSeriesSelect(selectedSeries === s.id ? null : s.id)}
                className={`w-full p-3 rounded-xl transition-all ${
                  selectedSeries === s.id
                    ? 'bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-blue-500/20'
                    : 'bg-white/5 hover:bg-white/10'
                }`}
              >
                <h4 className="text-white text-sm font-medium mb-1">{s.name}</h4>
                <p className="text-xs text-slate-400 mb-2">{s.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{s.episodes} episode</span>
                  <span className="text-xs text-cyan-400">oleh {s.author}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Newsletter */}
      <div className="bg-gradient-to-br from-blue-500/10 to-cyan-400/10 rounded-2xl border border-white/5 p-6">
        <h3 className="text-lg font-semibold text-white mb-2">Newsletter</h3>
        <p className="text-slate-400 text-sm mb-4">
          Dapatkan update artikel terbaru langsung di email Anda
        </p>
        {!subscribed ? (
          <>
            <div className="space-y-3 mb-4">
              {topicOptions.map((topic) => (
                <label key={topic} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={newsletterTopics.includes(topic)}
                    onChange={() => handleTopicToggle(topic)}
                    className="rounded border-white/20 bg-white/5 text-cyan-400"
                  />
                  <span className="text-sm text-slate-300">{topic}</span>
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Anda"
                className="flex-1 px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400/50"
              />
              <button
                onClick={onSubscribe}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all"
              >
                Subscribe
              </button>
            </div>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="text-4xl mb-2">🎉</div>
            <p className="text-green-400 text-sm">Berhasil berlangganan!</p>
            <p className="text-xs text-slate-500 mt-2">Cek email Anda untuk konfirmasi</p>
          </div>
        )}
      </div>
    </div>
  )
}
