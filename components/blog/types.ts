// Blog Types - Interface definitions for Blog Page

export interface BlogPost {
  id: string
  slug?: string
  title: string
  excerpt: string
  content?: string
  date: string
  readTime: string
  category: string
  author: Author
  image: string
  imageAlt?: string
  tags: string[]
  views: number
  likes: number
  comments: number
  featured: boolean
  trending: boolean
  popular: boolean
  sponsored?: boolean
  series?: SeriesInfo
  readingTime?: number
  wordCount?: number
  seo?: SEO
  references?: Reference[]
  estimatedValue?: string
  difficulty?: 'Pemula' | 'Menengah' | 'Lanjutan'
  language?: string
  license?: string
  lastUpdated?: string
  previousArticle?: {
    slug: string
    title: string
  }
  nextArticle?: {
    slug: string
    title: string
  }
}

export interface Reference {
  title: string
  url: string
}

export interface CommentAuthor {
  id: string
  name: string
  avatar: string
  role?: string
  verified?: boolean
}

export interface Comment {
  id: string
  author: CommentAuthor
  content: string
  date: string
  likes: number
  dislikes?: number
  replies?: Comment[]
  isEdited?: boolean
  isPinned?: boolean
  isVerified?: boolean
}

export interface TableOfContentItem {
  id: string
  text: string
  level: number
}

export interface ReadingProgress {
  percentage: number
  wordCount: number
  timeLeft: number
}

export interface Reaction {
  emoji: string
  count: number
  isSelected: boolean
}

export interface Category {
  id: string
  name: string
  slug: string
  count: number
  icon?: string
  color?: string
  description?: string
  image?: string
}

export interface Tag {
  id: string
  name: string
  slug: string
  count: number
  color?: string
}

export interface Author {
  id: string
  name: string
  role: string
  avatar: string
  bio?: string
  social?: {
    twitter?: string
    linkedin?: string
    github?: string
    website?: string
  }
  posts?: number
  followers?: number
  following?: number
  expertise?: string[]
  joinedDate?: string
  website?: string
}

export interface Series {
  id: string
  name: string
  description: string
  episodes: number
  image: string
  author: string
}

export interface SeriesInfo {
  name: string
  part: number
  total: number
  description?: string
  previousArticle?: {
    slug: string
    title: string
  }
  nextArticle?: {
    slug: string
    title: string
  }
}

export interface Video {
  id: string
  slug: string
  title: string
  description: string
  videoUrl: string
  thumbnailUrl: string
  duration: number
  views: number
  author?: {
    id: string
    name: string
    avatar: string
  }
  publishedAt?: string
}

export interface SEO {
  title: string
  description: string
  keywords: string[]
}

export interface DateRange {
  start: string
  end: string
}

export interface BlogFilters {
  category: string
  search: string
  tags: string[]
  authorId: string | null
  sortBy: string
  dateRange: DateRange
  readingTime: [number, number]
  seriesId: string | null
}

export interface Pagination {
  page: number
  totalPages: number
  total: number
  limit: number
}

export interface NotificationState {
  show: boolean
  message: string
  type: 'success' | 'error' | 'info'
}
