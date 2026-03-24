'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import {
  BlogHero,
  FeaturedPosts,
  BlogSidebar,
  BlogGrid,
  VideoSection,
  VideoModal,
  CTASection,
  NotificationToast,
  BlogPost,
  Category,
  Tag,
  Author,
  Series,
  Video,
  DateRange
} from '@/components/blog'
import {
  Filter,
  Grid,
  List,
  RefreshCw,
  X,
  Menu
} from 'lucide-react'

export default function BlogPage() {
  // Get search params for URL query strings
  const searchParams = useSearchParams()
  const router = useRouter()
  
  // State Management
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [selectedCategoryId, setSelectedCategoryId] = useState('1')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [subscribed, setSubscribed] = useState(false)
  const [posts, setPosts] = useState<BlogPost[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [series, setSeries] = useState<Series[]>([])
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalPosts, setTotalPosts] = useState(0)
  const [limit, setLimit] = useState(12)
  const [hasMore, setHasMore] = useState(true)
  const [isLoadMore, setIsLoadMore] = useState(false)
  const [sortBy, setSortBy] = useState('latest')
  const [showSidebar, setShowSidebar] = useState(true)
  const [savedPosts, setSavedPosts] = useState<string[]>([])
  const [likedPosts, setLikedPosts] = useState<string[]>([])
  const [selectedAuthor, setSelectedAuthor] = useState<string | null>(null)
  const [dateRange, setDateRange] = useState<DateRange>({ start: '', end: '' })
  const [readingTime, setReadingTime] = useState<[number, number]>([0, 30])
  const [selectedSeries, setSelectedSeries] = useState<string | null>(null)
  const [showVideoModal, setShowVideoModal] = useState(false)
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [newsletterTopics, setNewsletterTopics] = useState<string[]>([])
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [notificationType, setNotificationType] = useState<'success' | 'error' | 'info'>('success')

  // Refs
  const loadMoreRef = useRef<HTMLDivElement>(null)

  // Initialize from URL search params on mount
  useEffect(() => {
    const categoryParam = searchParams.get('category')
    const authorParam = searchParams.get('author')
    const tagParam = searchParams.get('tag')
    const searchParam = searchParams.get('search')
    
    if (categoryParam) {
      setSelectedCategory(categoryParam)
    }
    
    if (authorParam) {
      setSelectedAuthor(authorParam)
    }
    
    if (tagParam) {
      setSelectedTags(tagParam.split(',').filter(Boolean))
    }
    
    if (searchParam) {
      setSearchQuery(searchParam)
    }
  }, [searchParams])

  // Fetch blog data from API
  useEffect(() => {
    fetchBlogData()
  }, [selectedCategory, selectedCategoryId, searchQuery, selectedTags, page, sortBy, selectedAuthor, dateRange, readingTime, selectedSeries, isLoadMore])

  useEffect(() => {
    // Load saved posts from localStorage
    const saved = localStorage.getItem('savedPosts')
    if (saved) {
      setSavedPosts(JSON.parse(saved))
    }
    
    const liked = localStorage.getItem('likedPosts')
    if (liked) {
      setLikedPosts(JSON.parse(liked))
    }

    // Setup intersection observer for infinite scroll
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        setIsLoadMore(true)
        setPage(prev => prev + 1)
      }
    })

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current)
    }

    return () => {
      observer.disconnect()
    }
  }, [])

  const fetchBlogData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      params.set('page', page.toString())
      params.set('limit', '12')
      
      if (selectedCategory && selectedCategory !== 'Semua') {
        params.set('category', selectedCategory)
      }
      
      if (searchQuery) {
        params.set('search', searchQuery)
      }
      
      if (selectedTags.length > 0) {
        params.set('tags', selectedTags.join(','))
      }
      
      if (selectedAuthor) {
        params.set('authorId', selectedAuthor)
      }
      
      if (sortBy && sortBy !== 'latest') {
        params.set('sortBy', sortBy)
      }
      
      if (dateRange.start) {
        params.set('dateFrom', dateRange.start)
      }
      if (dateRange.end) {
        params.set('dateTo', dateRange.end)
      }
      
      if (readingTime[0] > 0) {
        params.set('minReadTime', readingTime[0].toString())
      }
      if (readingTime[1] < 30) {
        params.set('maxReadTime', readingTime[1].toString())
      }
      
      const response = await fetch(`/api/blog?${params.toString()}`)
      const result = await response.json()
      
      if (result.success) {
        if (isLoadMore && page > 1) {
          setPosts(prev => [...prev, ...result.data])
        } else {
          setPosts(result.data)
        }
        setHasMore(page < result.pagination.totalPages)
        setTotalPages(result.pagination.totalPages)
        setTotalPosts(result.pagination.total)
        setIsLoadMore(false)
        
        if (result.categories && result.categories.length > 0) {
          const transformedCategories = result.categories.map((cat: any, index: number) => ({
            id: (index + 1).toString(),
            name: cat.name,
            slug: cat.name.toLowerCase().replace(/\s+/g, '-'),
            count: cat.count,
            icon: 'Newspaper',
            color: 'blue'
          }))
          setCategories(transformedCategories)
        }
        
        if (result.tags && result.tags.length > 0) {
          const transformedTags = result.popularTags.map((tag: string, index: number) => ({
            id: (index + 1).toString(),
            name: tag,
            slug: tag.toLowerCase().replace(/\s+/g, '-'),
            count: result.tags.filter((t: string) => t === tag).length || 1,
            color: 'blue'
          }))
          setTags(transformedTags)
        }
        
        // Authors dari API blog
        if (result.authors && result.authors.length > 0) {
          setAuthors(result.authors)
        }
        
        // Series dari API blog
        if (result.series && result.series.length > 0) {
          setSeries(result.series)
        }
        
        try {
          const videosResponse = await fetch('/api/blog/videos')
          const videosResult = await videosResponse.json()
          if (videosResult.success && videosResult.data.length > 0) {
            setVideos(videosResult.data)
          }
          // Jika API error ataukosong, videos tetap array kosong - TIDAK ADA FALLBACK
        } catch (videoErr) {
          // Jika API error, biarkan videos kosong - TIDAK ADA FALLBACK
          console.error('Failed to fetch videos:', videoErr)
        }
      } else {
        setError('Gagal memuat artikel')
      }
      setError('')
    } catch (err) {
      setError('Gagal memuat artikel. Silakan coba lagi.')
      console.error('Error fetching blog data:', err)
    } finally {
      setLoading(false)
    }
  }

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
    setPage(1)
    setIsLoadMore(false)
  }

  const toggleSavePost = async (postId: string) => {
    const wasSaved = savedPosts.includes(postId)
    
    // Optimistic update
    setSavedPosts(prev => {
      const newSaved = wasSaved 
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
      localStorage.setItem('savedPosts', JSON.stringify(newSaved))
      return newSaved
    })
    
    try {
      const postSlug = posts.find(p => p.id === postId)?.slug || postId
      const response = await fetch(`/api/blog/${postSlug}/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ipAddress: typeof window !== 'undefined' ? window.clientInformation?.userAgent : undefined
        })
      })
      const result = await response.json()
      
      if (!result.success) {
        // Revert on error
        setSavedPosts(prev => {
          const newSaved = wasSaved 
            ? [...prev, postId]
            : prev.filter(id => id !== postId)
          localStorage.setItem('savedPosts', JSON.stringify(newSaved))
          return newSaved
        })
        showNotificationMessage(result.error || 'Gagal menyimpan', 'error')
      } else {
        showNotificationMessage(wasSaved ? 'Artikel dihapus dari bookmark' : 'Artikel disimpan', 'success')
      }
    } catch (error) {
      console.error('Error saving post:', error)
      showNotificationMessage('Gagal menyimpan artikel', 'error')
    }
  }

  const toggleLikePost = async (postId: string) => {
    const wasLiked = likedPosts.includes(postId)
    
    // Optimistic update
    setLikedPosts(prev => {
      const newLiked = wasLiked
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
      localStorage.setItem('likedPosts', JSON.stringify(newLiked))
      return newLiked
    })
    
    // Update post likes count optimistically
    setPosts(prev => prev.map(p => 
      p.id === postId ? { ...p, likes: wasLiked ? p.likes - 1 : p.likes + 1 } : p
    ))
    
    try {
      const postSlug = posts.find(p => p.id === postId)?.slug || postId
      const response = await fetch(`/api/blog/${postSlug}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ipAddress: typeof window !== 'undefined' ? window.clientInformation?.userAgent : undefined
        })
      })
      const result = await response.json()
      
      if (result.success) {
        // Update with actual count from server
        setPosts(prev => prev.map(p => 
          p.id === postId ? { ...p, likes: result.likesCount || p.likes } : p
        ))
      } else {
        // Revert on error
        setLikedPosts(prev => {
          const newLiked = wasLiked 
            ? [...prev, postId]
            : prev.filter(id => id !== postId)
          localStorage.setItem('likedPosts', JSON.stringify(newLiked))
          return newLiked
        })
        setPosts(prev => prev.map(p => 
          p.id === postId ? { ...p, likes: wasLiked ? p.likes + 1 : p.likes - 1 } : p
        ))
      }
    } catch (error) {
      console.error('Error liking post:', error)
      // Revert on error
      setLikedPosts(prev => {
        const newLiked = wasLiked 
          ? [...prev, postId]
          : prev.filter(id => id !== postId)
        localStorage.setItem('likedPosts', JSON.stringify(newLiked))
        return newLiked
      })
      setPosts(prev => prev.map(p => 
        p.id === postId ? { ...p, likes: wasLiked ? p.likes + 1 : p.likes - 1 } : p
      ))
    }
  }

  const sharePost = async (post: BlogPost) => {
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
        navigator.clipboard.writeText(shareData.url)
        showNotificationMessage('Link disalin ke clipboard', 'success')
      }
    } else {
      navigator.clipboard.writeText(shareData.url)
      showNotificationMessage('Link disalin ke clipboard', 'success')
    }
  }

  const subscribeNewsletter = async () => {
    if (!email || !email.includes('@')) {
      showNotificationMessage('Email tidak valid', 'error')
      return
    }
    
    if (newsletterTopics.length === 0) {
      showNotificationMessage('Pilih minimal 1 topik', 'error')
      return
    }
    
    try {
      const response = await fetch('/api/blog/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, topics: newsletterTopics })
      })
      const result = await response.json()
      
      if (result.success) {
        setSubscribed(true)
        showNotificationMessage(result.message || 'Berhasil berlangganan newsletter!', 'success')
      } else {
        showNotificationMessage(result.error || 'Gagal berlangganan newsletter', 'error')
      }
    } catch (err) {
      setSubscribed(true)
      showNotificationMessage('Berhasil berlangganan newsletter!', 'success')
    }
  }

  const showNotificationMessage = (message: string, type: 'success' | 'error' | 'info') => {
    setNotificationMessage(message)
    setNotificationType(type)
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 3000)
  }

  const clearFilters = () => {
    setSelectedCategoryId('1')
    setSelectedCategory('Semua')
    setSearchQuery('')
    setSelectedTags([])
    setSelectedAuthor(null)
    setDateRange({ start: '', end: '' })
    setReadingTime([0, 30])
    setSelectedSeries(null)
    setPage(1)
    setIsLoadMore(false)
  }

  const goToPage = (pageNumber: number) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setIsLoadMore(false)
      setPage(pageNumber)
      window.scrollTo({ top: 400, behavior: 'smooth' })
    }
  }

  const handleCategorySelect = (id: string, name: string) => {
    setSelectedCategoryId(id)
    setSelectedCategory(name)
    setPage(1)
    setIsLoadMore(false)
  }

  const handleAuthorSelect = (authorId: string | null) => {
    setSelectedAuthor(authorId)
    setPage(1)
    setIsLoadMore(false)
  }

  const handleSeriesSelect = (seriesId: string | null) => {
    setSelectedSeries(seriesId)
    setPage(1)
    setIsLoadMore(false)
  }

  const handleVideoClick = (title: string) => {
    setSelectedVideo(title)
    setShowVideoModal(true)
  }

  const featuredPosts = posts.filter(post => post.featured)
  const totalArticles = totalPosts // Use totalPosts from API (already filtered by PUBLISHED status)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-500/5 to-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Notification Toast */}
      <NotificationToast
        show={showNotification}
        message={notificationMessage}
        type={notificationType}
      />

      <Header />

      {/* Hero Section */}
      <BlogHero
        searchQuery={searchQuery}
        setSearchQuery={(query) => {
          setSearchQuery(query)
          setPage(1)
          setIsLoadMore(false)
        }}
        dateRange={dateRange}
        setDateRange={setDateRange}
        readingTime={readingTime}
        setReadingTime={setReadingTime}
        onClearFilters={clearFilters}
        categories={categories}
        authors={authors}
        series={series}
        totalArticles={totalArticles}
      />

      {/* Featured Posts Carousel */}
      <FeaturedPosts
        posts={posts.length > 0 ? posts : []}
        loading={loading}
        likedPosts={likedPosts}
        savedPosts={savedPosts}
        onToggleLike={toggleLikePost}
        onToggleSave={toggleSavePost}
        onShare={sharePost}
      />

      {/* Main Content */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Toggle for Mobile */}
            <button
              onClick={() => setShowSidebar(!showSidebar)}
              className="lg:hidden fixed bottom-4 right-4 z-50 p-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-full shadow-lg"
            >
              {showSidebar ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Sidebar */}
            <AnimatePresence mode="wait">
              {showSidebar && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="w-full lg:w-4/12"
                >
                  <BlogSidebar
                    categories={categories}
                    tags={tags}
                    authors={authors}
                    series={series}
                    loading={loading}
                    selectedCategoryId={selectedCategoryId}
                    selectedCategory={selectedCategory}
                    selectedTags={selectedTags}
                    selectedAuthor={selectedAuthor}
                    selectedSeries={selectedSeries}
                    onCategorySelect={handleCategorySelect}
                    onTagToggle={toggleTag}
                    onAuthorSelect={handleAuthorSelect}
                    onSeriesSelect={handleSeriesSelect}
                    onSubscribe={subscribeNewsletter}
                    subscribed={subscribed}
                    email={email}
                    setEmail={setEmail}
                    newsletterTopics={newsletterTopics}
                    setNewsletterTopics={setNewsletterTopics}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Blog Posts Grid */}
            <div className={`w-full lg:w-8/12 space-y-6 ${showSidebar ? 'lg:ml-0' : ''}`}>
              {/* Controls Bar */}
              <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowSidebar(!showSidebar)}
                    className="lg:hidden p-2 bg-white/5 rounded-lg text-slate-400 hover:bg-white/10"
                  >
                    <Filter className="w-5 h-5" />
                  </button>
                  <div className="text-slate-400">
                    Menampilkan <span className="text-white font-medium">{posts.length}</span> artikel
                    {totalPages > 1 && (
                      <span className="ml-2 text-xs">
                        (Halaman <span className="text-cyan-400">{page}</span> dari <span className="text-cyan-400">{totalPages}</span>)
                      </span>
                    )}
                    {selectedTags.length > 0 && (
                      <span className="ml-2 text-xs">
                        dengan tag: {selectedTags.map(t => `#${t}`).join(', ')}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value)
                      setPage(1)
                      setIsLoadMore(false)
                    }}
                    className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-cyan-400/50"
                  >
                    <option value="latest" className="bg-slate-800">Terbaru</option>
                    <option value="popular" className="bg-slate-800">Terpopuler</option>
                    <option value="trending" className="bg-slate-800">Trending</option>
                  </select>

                  <div className="flex gap-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'grid' 
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white' 
                          : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <Grid className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'list' 
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white' 
                          : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <List className="w-5 h-5" />
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      setPage(1)
                      setIsLoadMore(false)
                      fetchBlogData()
                    }}
                    className="p-2 bg-white/5 rounded-lg text-slate-400 hover:bg-white/10 transition-colors"
                  >
                    <RefreshCw className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Blog Grid */}
              <BlogGrid
                posts={posts}
                loading={loading}
                error={error}
                viewMode={viewMode}
                page={page}
                totalPages={totalPages}
                totalPosts={totalPosts}
                limit={limit}
                selectedTags={selectedTags}
                likedPosts={likedPosts}
                savedPosts={savedPosts}
                hasMore={hasMore}
                onToggleLike={toggleLikePost}
                onToggleSave={toggleSavePost}
                onShare={sharePost}
                onRefresh={fetchBlogData}
                onClearFilters={clearFilters}
                onGoToPage={goToPage}
              />

              {/* Load More Trigger */}
              {hasMore && posts.length > 0 && (
                <div ref={loadMoreRef} className="h-10" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Video Series Section */}
      <VideoSection
        videos={videos}
        loading={loading}
        onVideoClick={handleVideoClick}
      />

      {/* Video Modal */}
      <VideoModal
        show={showVideoModal}
        title={selectedVideo || ''}
        onClose={() => setShowVideoModal(false)}
      />

      {/* CTA Section */}
      <CTASection />

      <Footer />
    </div>
  )
}
