// Blog Detail Types - Types specifically for blog/[slug] page

import type { BlogPost, Comment, TableOfContentItem, ReadingProgress, Reaction } from './types'

export type {
  BlogPost,
  Comment,
  TableOfContentItem,
  ReadingProgress,
  Reaction
}

// Blog Detail specific props
export interface BlogDetailProps {
  slug: string
}

export interface BlogPostHeaderProps {
  post: BlogPost
}

export interface FeaturedImageProps {
  post: BlogPost
}

export interface ActionBarProps {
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

export interface ArticleContentProps {
  post: BlogPost
  processedContent: string
  fontSize: number
}

export interface AuthorBioProps {
  author: BlogPost['author']
}

export interface SeriesNavigationProps {
  series: BlogPost['series']
}

export interface CommentsSectionProps {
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

export interface RelatedPostsProps {
  posts: BlogPost[]
}

export interface BlogSidebarProps {
  relatedPosts: BlogPost[]
  readingProgress: ReadingProgress
}

export interface LoadingSkeletonProps {
  // Add any props if needed
}

export interface NotificationProps {
  show: boolean
  message: string
  type: 'success' | 'error' | 'info'
  onClose: () => void
}
