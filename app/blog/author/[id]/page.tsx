'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { 
  Calendar,
  Clock,
  User,
  ArrowLeft,
  ArrowRight,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Twitter,
  Linkedin,
  Github,
  Globe,
  Mail,
  Award,
  BookOpen,
  Loader2,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'

interface Author {
  id: string
  name: string
  role: string
  avatar: string
  bio: string
  posts: number
  followers: number
  following: number
  social?: {
    twitter?: string
    linkedin?: string
    github?: string
    website?: string
  }
  expertise?: string[]
  joinedDate: string
}

interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string
  date: string
  readTime: string
  category: string
  author: {
    id: string
    name: string
    role: string
    avatar: string
  }
  image: string
  tags: string[]
  views: number
  likes: number
  comments: number
  featured: boolean
  trending: boolean
  popular: boolean
  readingTime?: number
  difficulty?: string
}

// Empty author as fallback (no sample data)
const emptyAuthor: Author = {
  id: '',
  name: '',
  role: '',
  avatar: '',
  bio: '',
  posts: 0,
  followers: 0,
  following: 0,
  social: undefined,
  expertise: [],
  joinedDate: new Date().toISOString().split('T')[0]
}

// Empty posts array as fallback
const emptyPosts: BlogPost[] = []

export default function AuthorPage() {
  const params = useParams()
  const authorId = params.id as string
  
  const [author, setAuthor] = useState<Author | null>(null)
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  
  useEffect(() => {
    const fetchAuthorData = async () => {
      setLoading(true)
      try {
        const response = await fetch(`/api/blog/authors/${authorId}`)
        const result = await response.json()
        
        if (result.success && result.data) {
          setAuthor(result.data)
          setPosts(result.posts || [])
        } else {
          // No author found - use empty fallback (no sample data)
          setAuthor(emptyAuthor)
          setPosts(emptyPosts)
        }
      } catch (err) {
        console.error('Error fetching author:', err)
        // Error - use empty fallback (no sample data)
        setAuthor(emptyAuthor)
        setPosts(emptyPosts)
      } finally {
        setLoading(false)
      }
    }
    
    if (authorId) {
      fetchAuthorData()
    }
  }, [authorId])
  
  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'Pemula': return 'text-green-400 bg-green-400/20 border-green-400/20'
      case 'Menengah': return 'text-yellow-400 bg-yellow-400/20 border-yellow-400/20'
      case 'Lanjutan': return 'text-red-400 bg-red-400/20 border-red-400/20'
      default: return 'text-slate-400 bg-slate-400/20 border-slate-400/20'
    }
  }
  
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <Header />
        <div className="pt-32 pb-20 px-6">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse space-y-8">
              <div className="flex items-center gap-6">
                <div className="w-24 h-24 bg-slate-700/50 rounded-full" />
                <div className="space-y-3">
                  <div className="h-6 bg-slate-700/50 rounded w-32" />
                  <div className="h-4 bg-slate-700/50 rounded w-48" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }
  
  // Check if author exists (not empty)
  const authorExists = author && author.id && author.id !== ''
  
  if (!loading && !authorExists) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <Header />
        <div className="pt-32 pb-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-12 h-12 text-red-400" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">Penulis Tidak Ditemukan</h1>
            <p className="text-slate-400 mb-8">Penulis yang Anda cari tidak tersedia atau belum memiliki artikel.</p>
            <Link 
              href="/blog" 
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl hover:shadow-lg transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Blog
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Background Effects */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <Header />

      {/* Author Header */}
      <section className="pt-32 pb-16 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-8"
          >
            <div className="flex flex-col md:flex-row gap-8 items-start">
              {/* Avatar */}
              <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center text-6xl flex-shrink-0 overflow-hidden">
                {author.avatar && !author.avatar.startsWith('/images') ? (
                  <img 
                    src={author.avatar} 
                    alt={author.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none'
                      const container = (e.target as HTMLImageElement).parentElement
                      if (container) {
                        const fallback = document.createElement('img')
                        fallback.src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author.name)}`
                        fallback.alt = author.name
                        fallback.className = 'w-full h-full'
                        container.appendChild(fallback)
                      }
                    }}
                  />
                ) : (
                  <img 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author.name)}`}
                    alt={author.name}
                    className="w-full h-full"
                  />
                )}
              </div>
              
              {/* Info */}
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-white mb-2">{author.name}</h1>
                <p className="text-cyan-400 text-lg mb-4">{author.role}</p>
                <p className="text-slate-300 mb-6">{author.bio}</p>
                
                {/* Stats */}
                <div className="flex flex-wrap gap-6 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{author.posts}</div>
                    <div className="text-sm text-slate-400">Artikel</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{author.followers.toLocaleString()}</div>
                    <div className="text-sm text-slate-400">Followers</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{author.following}</div>
                    <div className="text-sm text-slate-400">Following</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white">{new Date(author.joinedDate).getFullYear()}</div>
                    <div className="text-sm text-slate-400">Bergabung</div>
                  </div>
                </div>
                
                {/* Social Links */}
                <div className="flex items-center gap-3">
                  {author.social?.twitter && (
                    <a 
                      href={`https://twitter.com/${author.social.twitter.replace('@', '')}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 bg-white/5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-white/10 transition-all"
                    >
                      <Twitter className="w-5 h-5" />
                    </a>
                  )}
                  {author.social?.linkedin && (
                    <a 
                      href={`https://linkedin.com/in/${author.social.linkedin}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 bg-white/5 rounded-lg text-slate-400 hover:text-blue-500 hover:bg-white/10 transition-all"
                    >
                      <Linkedin className="w-5 h-5" />
                    </a>
                  )}
                  {author.social?.github && (
                    <a 
                      href={`https://github.com/${author.social.github}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 bg-white/5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                    >
                      <Github className="w-5 h-5" />
                    </a>
                  )}
                  {author.social?.website && (
                    <a 
                      href={author.social.website} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="p-2 bg-white/5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-white/10 transition-all"
                    >
                      <Globe className="w-5 h-5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
            
            {/* Expertise */}
            {author.expertise && author.expertise.length > 0 && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <h3 className="text-sm text-slate-400 mb-3">Keahlian</h3>
                <div className="flex flex-wrap gap-2">
                  {author.expertise.map((skill, index) => (
                    <span 
                      key={index} 
                      className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Author's Posts */}
      <section className="pb-20 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-8">
            <BookOpen className="w-6 h-6 text-cyan-400" />
            <h2 className="text-2xl font-bold text-white">Artikel oleh {author.name}</h2>
            <span className="text-slate-400">({posts.length})</span>
          </div>
          
          <div className="space-y-6">
            {posts.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Link
                  href={`/blog/${post.slug}`}
                  className="block bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden hover:border-white/20 transition-all"
                >
                  <div className="flex flex-col md:flex-row">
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
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-cyan-400 text-sm font-medium">{post.category}</span>
                        <span className="text-slate-500 text-sm">•</span>
                        <span className="text-slate-500 text-sm flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(post.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </span>
                        <span className="text-slate-500 text-sm flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.readTime}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-white mb-2 hover:text-cyan-400 transition-colors">
                        {post.title}
                      </h3>
                      <p className="text-slate-400 text-sm mb-4 line-clamp-2">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {post.views.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Heart className="w-3 h-3" />
                            {post.likes}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="w-3 h-3" />
                            {post.comments}
                          </span>
                        </div>
                        {post.difficulty && (
                          <span className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(post.difficulty)}`}>
                            {post.difficulty}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
                         ))}
          </div>
          
          {/* Back to Blog */}
          <div className="mt-12 text-center">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 text-slate-400 border border-white/10 rounded-xl hover:bg-white/10 hover:text-white transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Blog
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
