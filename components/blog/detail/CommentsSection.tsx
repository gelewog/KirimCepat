'use client'

import { useSession, signIn } from 'next-auth/react'
import { motion } from 'framer-motion'
import { MessageCircle, Loader2, Send, LogIn, UserPlus, Heart, Flag, Bookmark } from 'lucide-react'
import Link from 'next/link'
import type { Comment } from '../types'

interface CommentsSectionProps {
  comments: Comment[]
  newComment: string
  replyingTo: string | null
  replyContent: string
  submittingComment: boolean
  onNewCommentChange: (value: string) => void
  onSubmitComment: () => void
  onSetReplyingTo: (id: string | null) => void
  onReplyContentChange: (value: string) => void
  onSubmitReply: (commentId: string) => void
  onLikeComment: (commentId: string) => void
}

export default function CommentsSection({
  comments,
  newComment,
  replyingTo,
  replyContent,
  submittingComment,
  onNewCommentChange,
  onSubmitComment,
  onSetReplyingTo,
  onReplyContentChange,
  onSubmitReply,
  onLikeComment
}: CommentsSectionProps) {
  const { data: session, status } = useSession()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.6 }}
      className="mt-8"
    >
      <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-cyan-400" />
            Komentar ({comments.length})
          </h3>
          <select className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400/50">
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="popular">Populer</option>
          </select>
        </div>

        <div className="mb-8 pb-8 border-b border-white/10">
          {session ? (
            <div className="flex gap-4 items-start">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-lg flex-shrink-0">
                {session.user?.image ? (
                  <img 
                    src={session.user.image} 
                    alt={session.user.name || 'User'} 
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <span>{(session.user?.name || 'U')[0].toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1">
                <div className="text-sm text-slate-400 mb-2">
                  Komentar sebagai <span className="text-cyan-400 font-medium">{session.user?.name || 'Member'}</span>
                </div>
                <textarea
                  value={newComment}
                  onChange={(e) => onNewCommentChange(e.target.value)}
                  placeholder="Tulis komentar Anda..."
                  rows={4}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition-colors resize-none"
                />
                <div className="flex justify-end mt-4">
                  <button
                    onClick={onSubmitComment}
                    disabled={submittingComment}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {submittingComment ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                    Kirim Komentar
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="bg-slate-700/30 rounded-xl p-6 mb-4">
                <LogIn className="w-12 h-12 text-cyan-400 mx-auto mb-3" />
                <p className="text-slate-300 mb-2">Login untuk berpartisipasi dalam diskusi</p>
                <p className="text-slate-500 text-sm mb-4">Anda harus login untuk meninggalkan komentar</p>
                <div className="flex justify-center gap-3">
                  <button
                    onClick={() => signIn('google')}
                    className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-800 rounded-xl hover:bg-slate-100 transition-all font-medium"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Google
                  </button>
                  <button
                    onClick={() => signIn()}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl hover:shadow-lg transition-all"
                  >
                    <LogIn className="w-4 h-4" />
                    Login
                  </button>
                </div>
                <p className="text-slate-500 text-sm mt-4">
                  Atau <Link href="/register" className="text-cyan-400 hover:underline">daftar</Link> untuk membuat akun
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="space-y-4">
              <div className="flex gap-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-lg flex-shrink-0">
                  {comment.author.avatar}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-medium text-white">{comment.author.name}</span>
                    {comment.author.verified && (
                      <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">Verified</span>
                    )}
                    {comment.isPinned && (
                      <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                        <Bookmark className="w-3 h-3" />
                        Pinned
                      </span>
                    )}
                    {comment.author.role && (
                      <span className="text-xs text-cyan-400">{comment.author.role}</span>
                    )}
                    <span className="text-xs text-slate-500">- {new Date(comment.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    {comment.isEdited && (
                      <span className="text-xs text-slate-500">(diedit)</span>
                    )}
                  </div>
                  <p className="text-slate-300 text-sm mb-2">{comment.content}</p>
                  <div className="flex items-center gap-4 text-sm">
                    <button
                      onClick={() => onLikeComment(comment.id)}
                      className="flex items-center gap-1 text-slate-500 hover:text-red-400 transition-colors"
                    >
                      <Heart className="w-3 h-3" />
                      <span>{comment.likes}</span>
                    </button>
                    <button
                      onClick={() => onSetReplyingTo(comment.id)}
                      className="text-slate-500 hover:text-cyan-400 transition-colors text-sm"
                    >
                      Balas
                    </button>
                    <button className="text-slate-500 hover:text-yellow-400 transition-colors text-sm">
                      <Flag className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {replyingTo === comment.id && (
                <div className="ml-14 mt-4">
                  <textarea
                    value={replyContent}
                    onChange={(e) => onReplyContentChange(e.target.value)}
                    placeholder="Tulis balasan Anda..."
                    rows={2}
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-400/50 transition-colors resize-none"
                  />
                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      onClick={() => onSetReplyingTo(null)}
                      className="px-3 py-1 text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      onClick={() => onSubmitReply(comment.id)}
                      className="px-4 py-1 bg-gradient-to-r from-blue-500 to-cyan-400 text-white text-sm rounded-lg hover:shadow-lg transition-all"
                    >
                      Kirim
                    </button>
                  </div>
                </div>
              )}

              {comment.replies && comment.replies.length > 0 && (
                <div className="ml-14 space-y-4 border-l-2 border-white/10 pl-4">
                  {comment.replies.map((reply) => (
                    <div key={reply.id} className="flex gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-400 rounded-full flex items-center justify-center text-sm flex-shrink-0">
                        {reply.author.avatar}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="font-medium text-white text-sm">{reply.author.name}</span>
                          {reply.author.verified && (
                            <span className="text-xs bg-blue-500/20 text-blue-400 px-1.5 py-0.5 rounded-full">✓</span>
                          )}
                          {reply.author.role && (
                            <span className="text-xs text-cyan-400">{reply.author.role}</span>
                          )}
                          <span className="text-xs text-slate-500">- {new Date(reply.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                        </div>
                        <p className="text-slate-300 text-sm mb-1">{reply.content}</p>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => onLikeComment(reply.id)}
                            className="flex items-center gap-1 text-xs text-slate-500 hover:text-red-400 transition-colors"
                          >
                            <Heart className="w-3 h-3" />
                            <span>{reply.likes}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  )
}
