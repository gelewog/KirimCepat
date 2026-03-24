'use client'

import { Heart, Bookmark, Share2, Maximize2, Minimize2, Printer, Volume2, VolumeX, BookOpen } from 'lucide-react'
import type { BlogPost, Reaction } from '../types'

interface ActionBarProps {
  post: BlogPost
  savedPosts: string[]
  likedPosts: string[]
  reactions: Reaction[]
  fontSize: number
  isPlaying: boolean
  isFullscreen: boolean
  showTOC: boolean
  onToggleSave: () => void
  onToggleLike: () => void
  onShare: () => void
  onToggleReaction: (emoji: string) => void
  onIncreaseFontSize: () => void
  onDecreaseFontSize: () => void
  onToggleFullscreen: () => void
  onPrint: () => void
  onToggleAudioReader: () => void
  onToggleTOC: () => void
}

export default function ActionBar({
  post,
  savedPosts,
  likedPosts,
  reactions,
  fontSize,
  isPlaying,
  isFullscreen,
  showTOC,
  onToggleSave,
  onToggleLike,
  onShare,
  onToggleReaction,
  onIncreaseFontSize,
  onDecreaseFontSize,
  onToggleFullscreen,
  onPrint,
  onToggleAudioReader,
  onToggleTOC
}: ActionBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-8 border-b border-white/10">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleLike}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            likedPosts.includes(post.id)
              ? 'bg-red-500/20 text-red-400 border border-red-500/20'
              : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Heart className="w-4 h-4" fill={likedPosts.includes(post.id) ? 'currentColor' : 'none'} />
          <span>{post.likes + (likedPosts.includes(post.id) ? 1 : 0)}</span>
        </button>
        
        <button
          onClick={onToggleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            savedPosts.includes(post.id)
              ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/20'
              : 'bg-white/5 text-slate-400 border border-white/10 hover:bg-white/10 hover:text-white'
          }`}
        >
          <Bookmark className="w-4 h-4" fill={savedPosts.includes(post.id) ? 'currentColor' : 'none'} />
          <span>{savedPosts.includes(post.id) ? 'Tersimpan' : 'Simpan'}</span>
        </button>
        
        <button
          onClick={onShare}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 text-slate-400 border border-white/10 rounded-xl hover:bg-white/10 hover:text-white transition-all"
        >
          <Share2 className="w-4 h-4" />
          <span>Bagikan</span>
        </button>
      </div>

      {reactions.length > 0 && (
        <div className="flex items-center gap-2 p-2 bg-white/5 rounded-xl border border-white/10">
          {reactions.map((reaction) => (
            <button
              key={reaction.emoji}
              onClick={() => onToggleReaction(reaction.emoji)}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-sm transition-all ${
                reaction.isSelected
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                  : 'text-slate-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              <span>{reaction.emoji}</span>
              {reaction.count > 0 && (
                <span className="text-xs">{reaction.count}</span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 bg-white/5 rounded-xl border border-white/10 p-1">
          <button
            onClick={onDecreaseFontSize}
            className="p-2 text-slate-400 hover:text-white transition-colors"
            disabled={fontSize <= 12}
          >
            <span className="text-sm">A-</span>
          </button>
          <span className="text-sm text-white px-2">{fontSize}px</span>
          <button
            onClick={onIncreaseFontSize}
            className="p-2 text-slate-400 hover:text-white transition-colors"
            disabled={fontSize >= 24}
          >
            <span className="text-sm">A+</span>
          </button>
        </div>

        <button
          onClick={onToggleFullscreen}
          className="p-2 bg-white/5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors"
        >
          {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
        </button>

        <button
          onClick={onPrint}
          className="p-2 bg-white/5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors"
        >
          <Printer className="w-4 h-4" />
        </button>

        <button
          onClick={onToggleAudioReader}
          className={`p-2 rounded-xl border transition-colors ${
            isPlaying
              ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/20'
              : 'bg-white/5 text-slate-400 border border-white/10 hover:text-white'
          }`}
          title={isPlaying ? 'Stop Audio Reader' : 'Audio Reader'}
        >
          {isPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          onClick={onToggleTOC}
          className="p-2 bg-white/5 rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors lg:hidden"
        >
          <BookOpen className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
