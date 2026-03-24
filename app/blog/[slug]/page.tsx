'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useSession } from 'next-auth/react'
import DOMPurify from 'isomorphic-dompurify'
import { marked } from 'marked'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { 
  ChevronRight,
  Home,
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  AlertCircle,
  Star,
  TrendingUp,
  Sparkles,
  Calendar,
  Clock,
  Eye,
  Globe,
  Heart,
  Bookmark,
  Share2,
  Maximize2,
  Minimize2,
  Printer,
  Volume2,
  VolumeX,
  BookOpen,
  Layers,
  ExternalLink,
  Twitter,
  Linkedin,
  Github,
  MessageCircle,
  Send,
  Check,
  Info,
  LogIn,
  UserPlus,
  Flag
} from 'lucide-react'

// Import modular components
import {
  BlogPostHeader,
  FeaturedImage,
  ActionBar,
  ArticleContent,
  AuthorBio,
  SeriesNavigation,
  CommentsSection,
  RelatedPosts,
  BlogSidebar,
  Notification,
  LoadingSkeleton
} from '@/components/blog/detail'

// Import types
import type { BlogPost, Comment, TableOfContentItem, ReadingProgress, Reaction } from '@/components/blog/types'

// Utility functions
const processContent = (content: string): { html: string, wordCount: number } => {
  const hasMarkdown = /^(#{1,6}|\*\*|\*|\n\- |\n\d+\.)/m.test(content)
  let html = content
  let wordCount = 0
  
  if (hasMarkdown) {
    html = marked.parse(content, { async: false }) as string
  }
  
  const plainText = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  wordCount = plainText.split(' ').filter(word => word.length > 0).length
  
  return { html, wordCount }
}

export default function BlogDetailPage() {
  const params = useParams()
  const slug = params.slug as string
  const { data: session, status } = useSession()
  
  // State
  const [post, setPost] = useState<BlogPost | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [relatedPosts, setRelatedPosts] = useState<BlogPost[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [savedPosts, setSavedPosts] = useState<string[]>([])
  const [likedPosts, setLikedPosts] = useState<string[]>([])
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [notificationType, setNotificationType] = useState<'success' | 'error' | 'info'>('success')
  
  // Comment form state
  const [newComment, setNewComment] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')
  
  // TOC state
  const [activeSection, setActiveSection] = useState('')
  const [showTOC, setShowTOC] = useState(true)
  const [tocItems, setTocItems] = useState<TableOfContentItem[]>([])
  
  // Reading progress
  const [readingProgress, setReadingProgress] = useState<ReadingProgress>({
    percentage: 0,
    wordCount: 0,
    timeLeft: 0
  })
  
  // Font size state
  const [fontSize, setFontSize] = useState(16)
  
  // Audio player state
  const [isPlaying, setIsPlaying] = useState(false)
  
  // Fullscreen state
  const [isFullscreen, setIsFullscreen] = useState(false)
  
  // Mounted state
  const [mounted, setMounted] = useState(false)
  
  // Scroll progress state
  const [scrollProgress, setScrollProgress] = useState(0)
  
  // Store processed HTML
  const [processedContent, setProcessedContent] = useState('')
  
  // Refs
  const contentRef = useRef<HTMLDivElement>(null)
  const articleRef = useRef<HTMLElement>(null)
  
  // Store previous article from localStorage for navigation
  const [previousArticle, setPreviousArticle] = useState<{ slug: string; title: string } | null>(null)

  // Load previous article from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('previousArticle')
    if (saved) {
      try {
        setPreviousArticle(JSON.parse(saved))
      } catch (e) {
        console.error('Error parsing previous article:', e)
      }
    }
  }, [])

  // Save current article as previous when post changes
  useEffect(() => {
    if (post?.slug && post?.title) {
      localStorage.setItem('previousArticle', JSON.stringify({
        slug: post.slug,
        title: post.title
      }))
    }
  }, [post?.slug])

  // Scroll progress handler
  useEffect(() => {
    if (!articleRef.current) return
    
    const handleScroll = () => {
      const article = articleRef.current
      if (!article) return
      
      const rect = article.getBoundingClientRect()
      const windowHeight = window.innerHeight
      const docHeight = article.offsetHeight
      
      const scrollable = docHeight - windowHeight
      if (scrollable > 0) {
        const scrolled = -rect.top
        const progress = Math.max(0, Math.min(1, scrolled / scrollable))
        setScrollProgress(progress)
      }
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Header animations
  const headerOpacity = useMemo(() => {
    return scrollProgress < 0.1 ? 1 - (scrollProgress * 0.5) : 0.95
  }, [scrollProgress])
  
  const headerBlur = useMemo(() => {
    return scrollProgress < 0.1 ? scrollProgress * 80 : 8
  }, [scrollProgress])

  // Initial data loading
  useEffect(() => {
    setMounted(true)
    
    const saved = localStorage.getItem('savedPosts')
    if (saved) setSavedPosts(JSON.parse(saved))
    
    const liked = localStorage.getItem('likedPosts')
    if (liked) setLikedPosts(JSON.parse(liked))

    fetchBlogPost()
  }, [slug])

  // Process content and generate TOC
  useEffect(() => {
    if (post?.content) {
      const { html, wordCount } = processContent(post.content)
      
      const items: TableOfContentItem[] = []
      
      const mdH2Regex = /^##\s+(.+)$/gm
      const mdH3Regex = /^###\s+(.+)$/gm
      
      let match
      while ((match = mdH2Regex.exec(post.content)) !== null) {
        const text = match[1]
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        items.push({ id, text, level: 2 })
      }
      
      while ((match = mdH3Regex.exec(post.content)) !== null) {
        const text = match[1]
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-')
        items.push({ id, text, level: 3 })
      }
      
      setTocItems(items)

      const wordsPerMinute = 200
      const timeLeft = Math.ceil(wordCount / wordsPerMinute)
      setReadingProgress(prev => ({
        ...prev,
        wordCount: wordCount,
        timeLeft
      }))
    }
  }, [post])

  // Update processed content
  useEffect(() => {
    if (post?.content) {
      const { html } = processContent(post.content)
      setProcessedContent(html)
    }
  }, [post])

  // Active section tracking
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return

      const sections = contentRef.current.querySelectorAll('h2, h3')
      const scrollPosition = window.scrollY + 100

      for (const section of sections) {
        const sectionTop = section.getBoundingClientRect().top + window.scrollY
        const sectionBottom = sectionTop + section.clientHeight

        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
          setActiveSection(section.id)
          break
        }
      }

      const article = articleRef.current
      if (article) {
        const articleHeight = article.clientHeight
        const scrollTop = window.scrollY - article.offsetTop
        const progress = (scrollTop / articleHeight) * 100
        setReadingProgress(prev => ({
          ...prev,
          percentage: Math.min(100, Math.max(0, progress))
        }))
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Fullscreen handler
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement)
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])

  // Load reactions
  useEffect(() => {
    if (slug) {
      fetchReactions()
    }
  }, [slug])

  const fetchBlogPost = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/blog/${slug}`)
      const result = await response.json()
      
      if (result.success && result.data) {
        setPost(result.data)
        setRelatedPosts(result.relatedPosts || [])
        
        try {
          const commentsResponse = await fetch(`/api/blog/comments?postId=${slug}&limit=50`)
          const commentsResult = await commentsResponse.json()
          
          if (commentsResult.comments && commentsResult.comments.length > 0) {
            const apiComments: Comment[] = commentsResult.comments.map((c: any) => ({
              id: c.id.toString(),
              author: {
                id: c.authorId?.toString() || '0',
                name: c.authorName || 'Anonymous',
                avatar: c.authorAvatar || '👤',
                role: c.authorRole || 'Pembaca',
                verified: c.isVerified || false
              },
              content: c.content,
              date: c.createdAt ? new Date(c.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
              likes: c.likesCount || c.likes || 0,
              isEdited: c.isEdited || false,
              isPinned: c.isPinned || false,
              replies: c.replies ? c.replies.map((r: any) => ({
                id: r.id.toString(),
                author: {
                  id: r.authorId?.toString() || '0',
                  name: r.authorName || 'Anonymous',
                  avatar: r.authorAvatar || '👤',
                  role: r.authorRole || 'Pembaca',
                  verified: r.isVerified || false
                },
                content: r.content,
                date: r.createdAt ? new Date(r.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
                likes: r.likesCount || r.likes || 0
              })) : []
            }))
            setComments(apiComments)
          } else {
            setComments([])
          }
        } catch (commentErr) {
          console.log('Error fetching comments:', commentErr)
          setComments([])
        }
      } else {
        setError(result.error || 'Artikel tidak ditemukan')
      }
    } catch (err) {
      setError('Gagal memuat artikel')
      console.error('Error fetching blog post:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleSavePost = async () => {
    if (!post) return
    
    const wasSaved = savedPosts.includes(post.id)
    setSavedPosts(prev => {
      const newSaved = wasSaved 
        ? prev.filter(id => id !== post.id)
        : [...prev, post.id]
      localStorage.setItem('savedPosts', JSON.stringify(newSaved))
      return newSaved
    })
    
    try {
      const response = await fetch(`/api/blog/${slug}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ipAddress: typeof window !== 'undefined' ? window.clientInformation?.userAgent : undefined
        })
      })
      const result = await response.json()
      
      if (!result.success) {
        setSavedPosts(prev => {
          const newSaved = wasSaved 
            ? [...prev, post.id]
            : prev.filter(id => id !== post.id)
          localStorage.setItem('savedPosts', JSON.stringify(newSaved))
          return newSaved
        })
        showNotificationMessage(result.error || 'Gagal menyimpan', 'error')
      } else {
        showNotificationMessage(wasSaved ? 'Artikel dihapus dari bookmark' : 'Artikel disimpan', 'success')
      }
    } catch (error) {
      console.error('Error saving post:', error)
      setSavedPosts(prev => {
        const newSaved = wasSaved 
          ? [...prev, post.id]
          : prev.filter(id => id !== post.id)
        localStorage.setItem('savedPosts', JSON.stringify(newSaved))
        return newSaved
      })
      showNotificationMessage('Gagal menyimpan artikel', 'error')
    }
  }

  const toggleLikePost = async () => {
    if (!post) return
    
    const wasLiked = likedPosts.includes(post.id)
    setLikedPosts(prev => {
      const newLiked = wasLiked
        ? prev.filter(id => id !== post.id)
        : [...prev, post.id]
      localStorage.setItem('likedPosts', JSON.stringify(newLiked))
      return newLiked
    })
    
    setPost(prev => prev ? { ...prev, likes: wasLiked ? prev.likes - 1 : prev.likes + 1 } : null)
    
    try {
      const response = await fetch(`/api/blog/${slug}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ipAddress: typeof window !== 'undefined' ? window.clientInformation?.userAgent : undefined
        })
      })
      const result = await response.json()
      
      if (result.success) {
        setPost(prev => prev ? { ...prev, likes: result.likesCount } : null)
      } else {
        setLikedPosts(prev => {
          const newLiked = wasLiked 
            ? [...prev, post.id]
            : prev.filter(id => id !== post.id)
          localStorage.setItem('likedPosts', JSON.stringify(newLiked))
          return newLiked
        })
        setPost(prev => prev ? { ...prev, likes: wasLiked ? prev.likes + 1 : prev.likes - 1 } : null)
      }
    } catch (error) {
      console.error('Error liking post:', error)
      setLikedPosts(prev => {
        const newLiked = wasLiked 
          ? [...prev, post.id]
          : prev.filter(id => id !== post.id)
        localStorage.setItem('likedPosts', JSON.stringify(newLiked))
        return newLiked
      })
      setPost(prev => prev ? { ...prev, likes: wasLiked ? prev.likes + 1 : prev.likes - 1 } : null)
    }
  }

  const fetchReactions = async () => {
    try {
      const response = await fetch(`/api/blog/${slug}/reactions`)
      const result = await response.json()
      if (result.reactions) {
        setReactions(result.reactions)
      }
    } catch (error) {
      console.error('Error fetching reactions:', error)
    }
  }

  const toggleReaction = async (emoji: string) => {
    if (!post) return
    
    try {
      const response = await fetch(`/api/blog/${slug}/reactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emoji,
          ipAddress: typeof window !== 'undefined' ? window.clientInformation?.userAgent : undefined
        })
      })
      const result = await response.json()
      
      if (result.reactions) {
        setReactions(result.reactions)
      }
    } catch (error) {
      console.error('Error toggling reaction:', error)
    }
  }

  const sharePost = async () => {
    if (!post) return
    
    const shareData = {
      title: post.title,
      text: post.excerpt,
      url: `${window.location.origin}/blog/${post.id}`
    }
    
    if (navigator.share) {
      try {
        await navigator.share(shareData)
        showNotificationMessage('Berhasil dibagikan!', 'success')
      } catch (err) {
        copyToClipboard()
      }
    } else {
      copyToClipboard()
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`${window.location.origin}/blog/${post?.id}`)
    showNotificationMessage('Link disalin ke clipboard', 'success')
  }

  const submitComment = async () => {
    if (!newComment.trim()) {
      showNotificationMessage('Komentar tidak boleh kosong', 'error')
      return
    }

    setSubmittingComment(true)
    
    const userId = session?.user?.id
    const userName = session?.user?.name || 'Anda'
    const userEmail = session?.user?.email || undefined
    
    try {
      const response = await fetch('/api/blog/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          userId,
          authorName: userName,
          authorEmail: userEmail,
          content: newComment,
          userAgent: typeof window !== 'undefined' ? window.clientInformation?.userAgent : undefined
        })
      })
      const result = await response.json()
      
      if (result.success && result.comment) {
        const comment: Comment = {
          id: result.comment.id.toString(),
          author: { 
            id: userId?.toString() || 'current-user',
            name: result.comment.authorName || userName, 
            avatar: result.comment.authorAvatar || '👤', 
            role: result.comment.authorRole || (session ? 'Member' : 'Pembaca'),
            verified: session ? true : false 
          },
          content: result.comment.content,
          date: result.comment.createdAt ? new Date(result.comment.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          likes: 0
        }
        setComments(prev => [comment, ...prev])
        setNewComment('')
        showNotificationMessage('Komentar berhasil diposting!', 'success')
        
        setPost(prev => prev ? { ...prev, comments: prev.comments + 1 } : null)
      } else {
        showNotificationMessage(result.error || 'Gagal posting komentar', 'error')
      }
    } catch (error) {
      console.error('Error submitting comment:', error)
      showNotificationMessage('Gagal posting komentar', 'error')
    } finally {
      setSubmittingComment(false)
    }
  }

  const submitReply = async (commentId: string) => {
    if (!replyContent.trim()) {
      showNotificationMessage('Balasan tidak boleh kosong', 'error')
      return
    }

    const userId = session?.user?.id
    const userName = session?.user?.name || 'Anda'
    const userEmail = session?.user?.email || undefined

    try {
      const response = await fetch('/api/blog/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug,
          parentId: parseInt(commentId),
          userId,
          authorName: userName,
          authorEmail: userEmail,
          content: replyContent,
          userAgent: typeof window !== 'undefined' ? window.clientInformation?.userAgent : undefined
        })
      })
      const result = await response.json()
      
      if (result.success && result.comment) {
        const reply: Comment = {
          id: result.comment.id.toString(),
          author: { 
            id: userId?.toString() || 'current-user',
            name: result.comment.authorName || userName, 
            avatar: result.comment.authorAvatar || '👤', 
            role: result.comment.authorRole || (session ? 'Member' : 'Pembaca'),
            verified: session ? true : false 
          },
          content: result.comment.content,
          date: result.comment.createdAt ? new Date(result.comment.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          likes: 0
        }

        setComments(prev => prev.map(c => {
          if (c.id === commentId) {
            return {
              ...c,
              replies: [...(c.replies || []), reply]
            }
          }
          return c
        }))

        setReplyingTo(null)
        setReplyContent('')
        showNotificationMessage('Balasan berhasil dikirim!', 'success')
      } else {
        showNotificationMessage(result.error || 'Gagal mengirim balasan', 'error')
      }
    } catch (error) {
      console.error('Error submitting reply:', error)
      showNotificationMessage('Gagal mengirim balasan', 'error')
    }
  }

  const likeComment = (commentId: string) => {
    setComments(prev => prev.map(c => {
      if (c.id === commentId) {
        return { ...c, likes: c.likes + 1 }
      }
      if (c.replies) {
        return {
          ...c,
          replies: c.replies.map(r => 
            r.id === commentId ? { ...r, likes: r.likes + 1 } : r
          )
        }
      }
      return c
    }))
  }

  const showNotificationMessage = (message: string, type: 'success' | 'error' | 'info') => {
    setNotificationMessage(message)
    setNotificationType(type)
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 3000)
  }

  const increaseFontSize = () => {
    setFontSize(prev => Math.min(prev + 2, 24))
  }

  const decreaseFontSize = () => {
    setFontSize(prev => Math.max(prev - 2, 12))
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  const printArticle = () => {
    window.print()
  }

  const toggleAudioReader = () => {
    if (!('speechSynthesis' in window)) {
      showNotificationMessage('Browser tidak mendukung Audio Reader', 'error')
      return
    }

    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    } else {
      if (!post) return
      
      const textToRead = `${post.title}. ${post.excerpt}. ${post.content?.replace(/<[^>]*>/g, '') || ''}`
      
      const utterance = new SpeechSynthesisUtterance(textToRead)
      utterance.lang = 'id-ID'
      utterance.rate = 0.9
      utterance.pitch = 1
      
      const voices = window.speechSynthesis.getVoices()
      const indonesianVoice = voices.find(v => v.lang.includes('id'))
      if (indonesianVoice) {
        utterance.voice = indonesianVoice
      }
      
      utterance.onend = () => {
        setIsPlaying(false)
      }
      
      utterance.onerror = () => {
        setIsPlaying(false)
        showNotificationMessage('Gagal memutar Audio Reader', 'error')
      }
      
      window.speechSynthesis.speak(utterance)
      setIsPlaying(true)
      showNotificationMessage('Memulai Audio Reader...', 'info')
    }
  }

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Loading state
  if (loading || !mounted) {
    return <LoadingSkeleton />
  }

  // Error state
  if (error || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
        <Header />
        <div className="pt-32 pb-20 px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertCircle className="w-12 h-12 text-red-400" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">Artikel Tidak Ditemukan</h1>
            <p className="text-slate-400 mb-8">{error || 'Artikel yang Anda cari tidak tersedia'}</p>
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

  // Main render
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-40 left-20 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-40 right-20 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-600/10 rounded-full blur-3xl" />
      </div>

      {/* Reading Progress Bar */}
      {mounted && (
        <div
          className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-400 z-50"
          style={{ transform: `scaleX(${scrollProgress})`, transformOrigin: '0%' }}
        />
      )}

      {/* Notification */}
      <Notification 
        show={showNotification} 
        message={notificationMessage} 
        type={notificationType} 
      />

      <Header />

      {/* Breadcrumb */}
      <div className="pt-24 pb-4 px-6">
        <div className="max-w-7xl mx-auto pt-4">
          <nav className="flex items-center gap-2 text-sm text-slate-400 flex-wrap">
            <Link href="/" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
              <Home className="w-4 h-4" />
              Beranda
            </Link>
            <ChevronRight className="w-4 h-4 flex-shrink-0" />
            <Link href="/blog" className="hover:text-cyan-400 transition-colors">
              Blog
            </Link>
            <ChevronRight className="w-4 h-4 flex-shrink-0" />
            <span className="text-cyan-400 truncate max-w-[200px] md:max-w-md">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Article Header */}
      <article ref={articleRef} className="px-6 pb-8">
        <div className="max-w-7xl mx-auto">
          <BlogPostHeader post={post} />
          
          <FeaturedImage post={post} />
          
          <ActionBar
            post={post}
            savedPosts={savedPosts}
            likedPosts={likedPosts}
            reactions={reactions}
            fontSize={fontSize}
            isPlaying={isPlaying}
            isFullscreen={isFullscreen}
            showTOC={showTOC}
            onToggleSave={toggleSavePost}
            onToggleLike={toggleLikePost}
            onShare={sharePost}
            onToggleReaction={toggleReaction}
            onIncreaseFontSize={increaseFontSize}
            onDecreaseFontSize={decreaseFontSize}
            onToggleFullscreen={toggleFullscreen}
            onPrint={printArticle}
            onToggleAudioReader={toggleAudioReader}
            onToggleTOC={() => setShowTOC(!showTOC)}
          />
        </div>
      </article>

      {/* Article Content */}
      <section className="px-6 pb-16">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            <BlogSidebar 
              relatedPosts={relatedPosts}
              readingProgress={readingProgress}
              showTOC={showTOC}
              onToggleTOC={() => setShowTOC(!showTOC)}
            />

            <div className="flex-1 min-w-0" ref={contentRef}>
              <ArticleContent 
                post={post}
                processedContent={processedContent}
                fontSize={fontSize}
              />

              <AuthorBio author={post.author} />

              {post.series && (
                <SeriesNavigation series={post.series} />
              )}

              <CommentsSection
                comments={comments}
                newComment={newComment}
                replyingTo={replyingTo}
                replyContent={replyContent}
                submittingComment={submittingComment}
                onNewCommentChange={setNewComment}
                onSubmitComment={submitComment}
                onSetReplyingTo={setReplyingTo}
                onReplyContentChange={setReplyContent}
                onSubmitReply={submitReply}
                onLikeComment={likeComment}
              />

              <RelatedPosts posts={relatedPosts} />

              {/* Navigation */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.6 }}
                className="mt-12 flex justify-between items-center"
              >
                <Link 
                  href="/blog"
                  className="flex items-center gap-2 px-6 py-3 bg-white/5 text-slate-400 rounded-xl hover:bg-white/10 hover:text-white transition-all"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Semua Artikel
                </Link>
                
                <div className="flex items-center gap-2">
                  {(post.previousArticle || previousArticle) ? (
                    <Link 
                      href={`/blog/${post.previousArticle?.slug || previousArticle?.slug}`}
                      className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5 text-slate-400" />
                    </Link>
                  ) : (
                    <button className="p-3 bg-white/5 rounded-xl cursor-not-allowed" disabled>
                      <ChevronLeft className="w-5 h-5 text-slate-600" />
                    </button>
                  )}
                  {post.nextArticle ? (
                    <Link 
                      href={`/blog/${post.nextArticle.slug}`}
                      className="p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                    >
                      <ChevronRight className="w-5 h-5 text-slate-400" />
                    </Link>
                  ) : (
                    <button className="p-3 bg-white/5 rounded-xl cursor-not-allowed" disabled>
                      <ChevronRight className="w-5 h-5 text-slate-600" />
                    </button>
                  )}
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
