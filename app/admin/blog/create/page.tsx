'use client'

import { useState, useEffect, useCallback, useRef, Suspense, lazy } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import { motion, AnimatePresence } from 'framer-motion'
import NextLink from 'next/link'
import { useDropzone } from 'react-dropzone'
import { 
  ChevronRight, 
  Home, 
  Save, 
  Send, 
  X,
  Upload,
  FileText,
  Folder,
  Tag,
  Clock,
  Eye,
  TrendingUp,
  Star,
  AlertCircle,
  CheckCircle2,
  Settings2,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  Zap,
  BookOpen,
  Hash,
  Link2,
  Image as ImageIcon,
  Globe,
  DollarSign,
  Gauge,
  Bookmark,
  Layers,
  Calendar,
  Search,
  ExternalLink,
  AlertTriangle,
  Info,
  List,
  ArrowRight,
  Check,
  Copy,
  Trash2,
  Search as SearchIcon
} from 'lucide-react'
import * as Switch from '@radix-ui/react-switch'
import * as Select from '@radix-ui/react-select'
import * as Collapsible from '@radix-ui/react-collapsible'
import * as Progress from '@radix-ui/react-progress'
import * as Dialog from '@radix-ui/react-dialog'
import * as Label from '@radix-ui/react-label'
import { Toaster, toast } from 'react-hot-toast'

// Lazy load TipTap editor for SSR handling
const TiptapEditor = dynamic(() => import('@/components/tiptap/TiptapEditor'), {
  ssr: false,
  loading: () => (
    <div className="min-h-[400px] border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 animate-pulse">
      <div className="h-12 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-750 rounded-t-lg" />
      <div className="p-4 space-y-3">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6" />
      </div>
    </div>
  ),
})

// Types
interface Category {
  id: number
  name: string
  slug: string
  color: string
}

interface TagType {
  id: number
  name: string
  slug: string
  color: string
}

interface Author {
  id: number
  name: string
  avatar?: string
}

interface Series {
  id: number
  name: string
  slug: string
  description?: string
  color?: string
}

interface RelatedPost {
  id: number
  title: string
  slug: string
  coverImage?: string
}

// SEO Analysis Result
interface SeoAnalysisResult {
  title: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  metaDescription: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  metaKeywords: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  slug: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  content: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  readability: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  images: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  links: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
  headings: { score: number; status: 'good' | 'warning' | 'bad'; message: string }
}

// Form Data Type
interface FormData {
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage: string
  coverImageAlt: string
  categoryId: string
  status: string
  isFeatured: boolean
  isTrending: boolean
  isPopular: boolean
  readTime: number
  tags: number[]
  metaTitle: string
  metaDescription: string
  metaKeywords: string
  canonicalUrl: string
  ogImage: string
  ogTitle: string
  ogDescription: string
  difficulty: string
  estimatedValue: string
  license: string
  seriesId: number | null
  seriesPart: number | null
  seriesTotal: number | null
  scheduledAt: string
  relatedPosts: number[]
}

// Helper function to generate slug
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

// Helper to calculate SEO score
function calculateSeoScore(formData: FormData, wordCount: number): number {
  let score = 0
  let maxScore = 0

  // Title (max 20 points)
  maxScore += 20
  if (formData.title.length >= 30 && formData.title.length <= 60) {
    score += 20
  } else if (formData.title.length >= 10 && formData.title.length <= 80) {
    score += 10
  }

  // Meta Title (max 10 points)
  maxScore += 10
  if (formData.metaTitle && formData.metaTitle.length >= 30 && formData.metaTitle.length <= 60) {
    score += 10
  } else if (formData.metaTitle) {
    score += 5
  }

  // Meta Description (max 15 points)
  maxScore += 15
  if (formData.metaDescription && formData.metaDescription.length >= 120 && formData.metaDescription.length <= 160) {
    score += 15
  } else if (formData.metaDescription && formData.metaDescription.length >= 50) {
    score += 10
  }

  // Meta Keywords (max 5 points)
  maxScore += 5
  if (formData.metaKeywords && formData.metaKeywords.split(',').length >= 3) {
    score += 5
  } else if (formData.metaKeywords) {
    score += 2
  }

  // Category (max 10 points)
  maxScore += 10
  if (formData.categoryId) {
    score += 10
  }

  // Tags (max 10 points)
  maxScore += 10
  if (formData.tags && formData.tags.length >= 3) {
    score += 10
  } else if (formData.tags && formData.tags.length >= 1) {
    score += 5
  }

  // Word Count (max 10 points)
  maxScore += 10
  if (wordCount >= 1000) {
    score += 10
  } else if (wordCount >= 500) {
    score += 7
  } else if (wordCount >= 300) {
    score += 5
  }

  // Featured/Trending/Popular flags (max 10 points)
  maxScore += 10
  if (formData.isFeatured || formData.isTrending || formData.isPopular) {
    score += 10
  }

  return Math.round((score / maxScore) * 100)
}

// Helper to calculate readability score
function calculateReadabilityScore(wordCount: number): number {
  // Simplified readability based on word count
  // In a real app, you'd analyze actual text content
  if (wordCount >= 1500) return 85
  if (wordCount >= 1000) return 75
  if (wordCount >= 500) return 60
  if (wordCount >= 300) return 45
  return 25
}

// Enhanced SEO Analysis
function analyzeSeo(formData: FormData, content: string, wordCount: number): SeoAnalysisResult {
  const imgRegex = /<img[^>]*>/gi
  const linkRegex = /<a[^>]*href=[^>]*>[^<]*<\/a>/gi
  const headingRegex = /<h[1-6][^>]*>/gi
  const imgCount = (content.match(imgRegex) || []).length
  const linkCount = (content.match(linkRegex) || []).length
  const headingCount = (content.match(headingRegex) || []).length
  
  // Title analysis
  const titleLength = formData.title.length
  let titleStatus: 'good' | 'warning' | 'bad' = 'bad'
  let titleMessage = 'Judul terlalu pendek'
  if (titleLength >= 30 && titleLength <= 60) {
    titleStatus = 'good'
    titleMessage = 'Panjang judul optimal (30-60 karakter)'
  } else if (titleLength >= 10 && titleLength <= 80) {
    titleStatus = 'warning'
    titleMessage = titleLength < 30 ? 'Judul terlalu pendek' : 'Judul terlalu panjang'
  }
  const titleScore = titleStatus === 'good' ? 100 : titleStatus === 'warning' ? 50 : 20

  // Meta description analysis
  const descLength = formData.metaDescription.length
  let metaDescStatus: 'good' | 'warning' | 'bad' = 'bad'
  let metaDescMessage = 'Meta description kosong'
  if (descLength >= 120 && descLength <= 160) {
    metaDescStatus = 'good'
    metaDescMessage = 'Panjang optimal (120-160 karakter)'
  } else if (descLength > 0) {
    metaDescStatus = 'warning'
    metaDescMessage = descLength < 120 ? 'Terlalu pendek' : 'Terlalu panjang'
  }
  const metaDescScore = metaDescStatus === 'good' ? 100 : metaDescStatus === 'warning' ? 50 : 0

  // Keywords analysis
  const keywords = formData.metaKeywords.split(',').filter(k => k.trim())
  let keywordsStatus: 'good' | 'warning' | 'bad' = 'bad'
  let keywordsMessage = 'Tidak ada keywords'
  if (keywords.length >= 5) {
    keywordsStatus = 'good'
    keywordsMessage = `${keywords.length} kata kunci`
  } else if (keywords.length >= 3) {
    keywordsStatus = 'warning'
    keywordsMessage = `${keywords.length} kata kunci (disarankan 5+)`
  } else if (keywords.length > 0) {
    keywordsMessage = `${keywords.length} kata kunci (disarankan 5+)`
  }
  const keywordsScore = keywordsStatus === 'good' ? 100 : keywordsStatus === 'warning' ? 60 : 20

  // Slug analysis
  const slugLength = formData.slug.length
  let slugStatus: 'good' | 'warning' | 'bad' = 'bad'
  let slugMessage = 'Slug kosong'
  if (slugLength >= 3 && slugLength <= 60 && /^[a-z0-9-]+$/.test(formData.slug)) {
    slugStatus = 'good'
    slugMessage = 'Slug SEO-friendly'
  } else if (slugLength > 0) {
    slugStatus = 'warning'
    slugMessage = 'Slug harus alphanumeric dengan dash'
  }
  const slugScore = slugStatus === 'good' ? 100 : slugStatus === 'warning' ? 50 : 0

  // Content analysis
  let contentStatus: 'good' | 'warning' | 'bad' = 'bad'
  let contentMessage = 'Konten terlalu pendek'
  if (wordCount >= 1500) {
    contentStatus = 'good'
    contentMessage = `${wordCount} kata - Sangat Baik`
  } else if (wordCount >= 800) {
    contentStatus = 'good'
    contentMessage = `${wordCount} kata - Baik`
  } else if (wordCount >= 300) {
    contentStatus = 'warning'
    contentMessage = `${wordCount} kata - Cukup`
  } else {
    contentMessage = `${wordCount} kata - Perlu pengembangan`
  }
  const contentScore = contentStatus === 'good' ? 100 : contentStatus === 'warning' ? 60 : 20

  // Readability
  let readabilityStatus: 'good' | 'warning' | 'bad' = 'bad'
  let readabilityMessage = 'Konten terlalu pendek untuk analisis'
  if (wordCount >= 1000) {
    readabilityStatus = 'good'
    readabilityMessage = 'Konten cukup panjang untuk dibaca'
  } else if (wordCount >= 300) {
    readabilityStatus = 'warning'
    readabilityMessage = 'Konten cukup panjang'
  }
  const readabilityScore = readabilityStatus === 'good' ? 100 : readabilityStatus === 'warning' ? 60 : 20

  // Images analysis
  let imagesStatus: 'good' | 'warning' | 'bad' = 'bad'
  let imagesMessage = 'Tidak ada gambar'
  if (imgCount >= 3) {
    imagesStatus = 'good'
    imagesMessage = `${imgCount} gambar`
  } else if (imgCount >= 1) {
    imagesStatus = 'warning'
    imagesMessage = `${imgCount} gambar (disarankan 3+)`
  } else {
    imagesMessage = 'Tambahkan gambar untuk SEO'
  }
  const imagesScore = imagesStatus === 'good' ? 100 : imagesStatus === 'warning' ? 50 : 0

  // Links analysis
  let linksStatus: 'good' | 'warning' | 'bad' = 'bad'
  let linksMessage = 'Tidak ada link'
  if (linkCount >= 3) {
    linksStatus = 'good'
    linksMessage = `${linkCount} link eksternal`
  } else if (linkCount >= 1) {
    linksStatus = 'warning'
    linksMessage = `${linkCount} link (disarankan 3+)`
  } else {
    linksMessage = 'Tambahkan link untuk SEO'
  }
  const linksScore = linksStatus === 'good' ? 100 : linksStatus === 'warning' ? 50 : 0

  // Headings analysis
  let headingsStatus: 'good' | 'warning' | 'bad' = 'bad'
  let headingsMessage = 'Tidak ada heading'
  if (headingCount >= 3) {
    headingsStatus = 'good'
    headingsMessage = `${headingCount} heading`
  } else if (headingCount >= 1) {
    headingsStatus = 'warning'
    headingsMessage = `${headingCount} heading (disarankan 3+)`
  } else {
    headingsMessage = 'Tambahkan heading untuk struktur'
  }
  const headingsScore = headingsStatus === 'good' ? 100 : headingsStatus === 'warning' ? 50 : 0

  return {
    title: { score: titleScore, status: titleStatus, message: titleMessage },
    metaDescription: { score: metaDescScore, status: metaDescStatus, message: metaDescMessage },
    metaKeywords: { score: keywordsScore, status: keywordsStatus, message: keywordsMessage },
    slug: { score: slugScore, status: slugStatus, message: slugMessage },
    content: { score: contentScore, status: contentStatus, message: contentMessage },
    readability: { score: readabilityScore, status: readabilityStatus, message: readabilityMessage },
    images: { score: imagesScore, status: imagesStatus, message: imagesMessage },
    links: { score: linksScore, status: linksStatus, message: linksMessage },
    headings: { score: headingsScore, status: headingsStatus, message: headingsMessage }
  }
}

export default function CreateArticlePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('id')
  const [isEditMode, setIsEditMode] = useState(false)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [slugChecking, setSlugChecking] = useState(false)
  const [slugError, setSlugError] = useState('')
  const [categories, setCategories] = useState<Category[]>([])
  const [tags, setTags] = useState<TagType[]>([])
  const [authors, setAuthors] = useState<Author[]>([])
  const [series, setSeries] = useState<Series[]>([])
  const [allPosts, setAllPosts] = useState<RelatedPost[]>([])
  const [seoOpen, setSeoOpen] = useState(false)
  const [autoSave, setAutoSave] = useState(true)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [relatedPostsSearch, setRelatedPostsSearch] = useState('')
  const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null)
  const [authorId, setAuthorId] = useState<string>('')
  const [seoAnalysis, setSeoAnalysis] = useState<SeoAnalysisResult | null>(null)

  const [formData, setFormData] = useState<FormData>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverImage: '',
    coverImageAlt: '',
    categoryId: '',
    status: 'DRAFT',
    isFeatured: false,
    isTrending: false,
    isPopular: false,
    readTime: 5,
    tags: [],
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    canonicalUrl: '',
    ogImage: '',
    ogTitle: '',
    ogDescription: '',
    difficulty: '',
    estimatedValue: '',
    license: '',
    seriesId: null,
    seriesPart: null,
    seriesTotal: null,
    scheduledAt: '',
    relatedPosts: []
  })

  // Calculate derived values
  const contentText = formData.content.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
  const wordCount = contentText.split(' ').filter(w => w.length > 0).length
  const seoScore = calculateSeoScore(formData, wordCount)
  const readabilityScore = calculateReadabilityScore(wordCount)
  const estimatedReadTime = Math.max(1, Math.ceil(wordCount / 200))

  // Update SEO analysis when form data changes
  useEffect(() => {
    const analysis = analyzeSeo(formData, formData.content, wordCount)
    setSeoAnalysis(analysis)
  }, [formData, wordCount])

  // Fetch categories, tags, authors, and series
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, tagRes, authorRes] = await Promise.all([
          fetch('/api/admin/blog/categories'),
          fetch('/api/admin/blog/tags'),
          fetch('/api/admin/blog/authors')
        ])

        const [catData, tagData, authorData] = await Promise.all([
          catRes.json(),
          tagRes.json(),
          authorRes.json()
        ])

        if (catData.success) setCategories(catData.data)
        if (tagData.success) setTags(tagData.data)
        if (authorData.success) {
          setAuthors(authorData.data)
          if (authorData.data.length > 0) {
            setAuthorId(String(authorData.data[0].id))
          }
        }
        
        // Try to fetch series and posts (may fail if API doesn't exist yet)
        try {
          const [seriesRes, postsRes] = await Promise.all([
            fetch('/api/admin/blog/series'),
            fetch('/api/admin/blog?status=PUBLISHED&limit=100')
          ])
          
          const [seriesData, postsData] = await Promise.all([
            seriesRes.json().catch(() => ({ success: true, data: [] })),
            postsRes.json()
          ])
          
          if (seriesData.success) setSeries(seriesData.data || [])
          if (postsData.success) setAllPosts(postsData.data || [])
        } catch (e) {
          console.log('Series or posts API not available yet')
        }
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('Gagal memuat data')
      }
    }

    fetchData()
  }, [])

  // Fetch article data for edit mode
  useEffect(() => {
    if (!editId) return

    const fetchArticle = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/admin/blog/${editId}`)
        const data = await res.json()

        if (data.success && data.data) {
          const article = data.data
          setIsEditMode(true)
          setFormData({
            title: article.title || '',
            slug: article.slug || '',
            excerpt: article.excerpt || '',
            content: article.content || '',
            coverImage: article.coverImage || '',
            coverImageAlt: article.coverImageAlt || '',
            categoryId: article.category?.id?.toString() || '',
            status: article.status || 'DRAFT',
            isFeatured: article.isFeatured || false,
            isTrending: article.isTrending || false,
            isPopular: article.isPopular || false,
            readTime: article.readTime || 5,
            tags: article.tags?.map((t: any) => t.tagId) || [],
            // Map SEO fields (API uses seoTitle, form uses metaTitle)
            metaTitle: article.seoTitle || '',
            metaDescription: article.seoDescription || '',
            metaKeywords: article.seoKeywords || '',
            canonicalUrl: article.canonicalUrl || '',
            ogImage: article.ogImage || '',
            ogTitle: article.ogTitle || '',
            ogDescription: article.ogDescription || '',
            difficulty: article.difficulty || '',
            estimatedValue: article.estimatedValue || '',
            license: article.license || '',
            seriesId: article.seriesId || null,
            seriesPart: article.seriesPart || null,
            seriesTotal: article.seriesTotal || null,
            scheduledAt: article.scheduledAt ? new Date(article.scheduledAt).toISOString().slice(0, 16) : '',
            relatedPosts: article.relatedPosts?.map((r: any) => r.relatedId) || []
          })
          if (article.author?.id) {
            setAuthorId(String(article.author.id))
          }
        } else {
          toast.error('Artikel tidak ditemukan')
          router.push('/admin/blog')
        }
      } catch (error) {
        console.error('Error fetching article:', error)
        toast.error('Gagal memuat artikel')
      } finally {
        setLoading(false)
      }
    }

    fetchArticle()
  }, [editId])

  // Handle title change - auto-generate slug
  const handleTitleChange = (title: string) => {
    setFormData(prev => ({
      ...prev,
      title,
      slug: prev.slug ? prev.slug : generateSlug(title)
    }))
  }

  // Handle slug change with validation
  const handleSlugChange = async (slug: string) => {
    const generatedSlug = generateSlug(slug)
    setFormData(prev => ({
      ...prev,
      slug: generatedSlug
    }))

    // Check slug uniqueness
    if (generatedSlug && !isEditMode) {
      setSlugChecking(true)
      try {
        const res = await fetch(`/api/admin/blog?search=${encodeURIComponent(generatedSlug)}&limit=1`)
        const data = await res.json()
        if (data.success && data.data && data.data.length > 0) {
          setSlugError('Slug ini sudah digunakan')
        } else {
          setSlugError('')
        }
      } catch (error) {
        console.error('Error checking slug:', error)
      } finally {
        setSlugChecking(false)
      }
    }
  }

  // Handle cover image drop
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Ukuran file maksimal 5MB')
        return
      }

      const reader = new FileReader()
      reader.onload = () => {
        setFormData(prev => ({
          ...prev,
          coverImage: reader.result as string
        }))
      }
      reader.readAsDataURL(file)
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.webp']
    },
    maxFiles: 1,
    maxSize: 5 * 1024 * 1024
  })

  // Handle form submission
  const handleSubmit = async (status: string = 'PUBLISHED') => {
    if (!formData.title.trim()) {
      toast.error('Judul artikel wajib diisi')
      return
    }

    if (!formData.slug.trim()) {
      toast.error('Slug wajib diisi')
      return
    }

    if (slugError) {
      toast.error('Slug sudah digunakan, please use different slug')
      return
    }

    if (!authorId) {
      toast.error('Penulis wajib dipilih')
      return
    }

    setSaving(true)

    try {
      // Map meta fields to SEO fields for API
      const payload = {
        ...formData,
        status,
        authorId,
        wordCount,
        readTime: estimatedReadTime,
        // Map metaTitle -> seoTitle, metaDescription -> seoDescription, metaKeywords -> seoKeywords
        seoTitle: formData.metaTitle,
        seoDescription: formData.metaDescription,
        seoKeywords: formData.metaKeywords
      }

      const url = isEditMode ? `/api/admin/blog/${editId}` : '/api/admin/blog'
      const method = isEditMode ? 'PUT' : 'POST'

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const data = await res.json()

      if (data.success) {
        toast.success(isEditMode 
          ? (status === 'PUBLISHED' ? 'Artikel berhasil diperbarui dan dipublikasikan!' : 'Artikel berhasil diperbarui!')
          : (status === 'PUBLISHED' ? 'Artikel berhasil dipublikasikan!' : 'Draft berhasil disimpan!'))
        setLastSaved(new Date())
        
        // Redirect after short delay
        setTimeout(() => {
          router.push('/admin/blog')
        }, 1000)
      } else {
        toast.error(data.error || 'Gagal menyimpan artikel')
      }
    } catch (error) {
      console.error('Error saving article:', error)
      toast.error('Terjadi kesalahan saat menyimpan artikel')
    } finally {
      setSaving(false)
    }
  }

  // Auto-save functionality
  useEffect(() => {
    if (autoSave && formData.title.trim()) {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }

      autoSaveTimerRef.current = setTimeout(() => {
        handleSubmit('DRAFT')
      }, 30000) // Auto-save every 30 seconds
    }

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current)
      }
    }
  }, [formData, autoSave])

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="p-6"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Buat Artikel Baru
            </h1>
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mt-2">
              <NextLink href="/admin" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                <Home className="w-4 h-4" />
              </NextLink>
              <ChevronRight className="w-4 h-4" />
              <NextLink href="/admin/blog" className="hover:text-indigo-600 dark:hover:text-indigo-400">
                Blog
              </NextLink>
              <ChevronRight className="w-4 h-4" />
              <span className="text-indigo-600 dark:text-indigo-400 font-medium">Buat Artikel</span>
            </nav>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPreviewOpen(true)}
              className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={() => router.push('/admin/blog')}
              className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center gap-2"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              onClick={() => handleSubmit('DRAFT')}
              disabled={saving}
              className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Menyimpan...' : 'Save Draft'}
            </button>
            <button
              onClick={() => handleSubmit('PUBLISHED')}
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {saving ? 'Mempublikasikan...' : 'Publish'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title Input */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Judul Artikel <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Masukkan judul artikel..."
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
              />
              <div className="flex justify-between mt-2 text-xs text-gray-400">
                <span>{formData.title.length} karakter</span>
                <span className={formData.title.length >= 30 && formData.title.length <= 60 ? 'text-green-500' : 'text-yellow-500'}>
                  {formData.title.length >= 30 && formData.title.length <= 60 ? 'Optimal' : 'Disarankan 30-60 karakter'}
                </span>
              </div>
            </div>

            {/* Slug Input */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Slug <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2">
                <span className="text-gray-500 dark:text-gray-400 text-sm">/blog/</span>
                <input
                  type="text"
                  value={formData.slug}
                  onChange={(e) => handleSlugChange(e.target.value)}
                  placeholder="slug-artikel"
                  className="flex-1 px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                />
                <button
                  onClick={() => handleSlugChange(formData.title)}
                  className="p-2 text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  title="Generate ulang slug"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Excerpt */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Excerpt / Ringkasan
              </label>
              <textarea
                value={formData.excerpt}
                onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
                placeholder="Ringkasan singkat artikel (akan ditampilkan di card dan SEO)..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
              />
              <div className="flex justify-between mt-2 text-xs text-gray-400">
                <span>{formData.excerpt.length} karakter</span>
                <span className={formData.excerpt.length >= 150 && formData.excerpt.length <= 300 ? 'text-green-500' : 'text-yellow-500'}>
                  {formData.excerpt.length >= 150 && formData.excerpt.length <= 300 ? 'Optimal' : 'Disarankan 150-300 karakter'}
                </span>
              </div>
            </div>

            {/* Content Editor */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Konten Artikel
              </label>
              <TiptapEditor
                content={formData.content}
                onChange={(content) => setFormData(prev => ({ ...prev, content }))}
                placeholder="Tulis konten artikel di sini..."
              />
            </div>

            {/* Cover Image */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Gambar Cover
              </label>
              
              {formData.coverImage ? (
                <div className="relative">
                  <img
                    src={formData.coverImage}
                    alt={formData.coverImageAlt || formData.title || 'Cover'}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                  <button
                    onClick={() => setFormData(prev => ({ ...prev, coverImage: '' }))}
                    className="absolute top-2 right-2 p-2 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  {...getRootProps()}
                  className={`
                    border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all
                    ${isDragActive 
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                      : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }
                  `}
                >
                  <input {...getInputProps()} />
                  <Upload className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                  <p className="text-gray-600 dark:text-gray-400 mb-1">
                    {isDragActive ? 'Lepaskan file di sini...' : 'Drag & drop gambar di sini'}
                  </p>
                  <p className="text-xs text-gray-400">
                    PNG, JPG, JPEG, GIF, WebP (maks. 5MB)
                  </p>
                </div>
              )}
            </div>

            {/* Cover Image Alt Text */}
            {formData.coverImage && (
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Alt Text Gambar Cover
                </label>
                <input
                  type="text"
                  value={formData.coverImageAlt}
                  onChange={(e) => setFormData(prev => ({ ...prev, coverImageAlt: e.target.value }))}
                  placeholder="Deskripsi gambar untuk SEO..."
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            )}

            {/* Category & Tags */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Category */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <Folder className="w-4 h-4" />
                  Kategori
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                >
                  <option value="">Pilih kategori</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  Tags
                </label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {formData.tags.map(tagId => {
                    const tag = tags.find(t => t.id === tagId)
                    return tag ? (
                      <span
                        key={tagId}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm"
                        style={{ backgroundColor: tag.color + '20', color: tag.color }}
                      >
                        {tag.name}
                        <button
                          onClick={() => setFormData(prev => ({
                            ...prev,
                            tags: prev.tags.filter(t => t !== tagId)
                          }))}
                          className="hover:bg-white/50 rounded-full p-0.5"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ) : null
                  })}
                </div>
                <select
                  value=""
                  onChange={(e) => {
                    const tagId = parseInt(e.target.value)
                    if (tagId && !formData.tags.includes(tagId)) {
                      setFormData(prev => ({ ...prev, tags: [...prev.tags, tagId] }))
                    }
                  }}
                  className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                >
                  <option value="">Tambah tag...</option>
                  {tags.filter(t => !formData.tags.includes(t.id)).map(tag => (
                    <option key={tag.id} value={tag.id}>{tag.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Status & Flags */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                Status & Opsi
              </label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Status */}
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  >
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                {/* Author */}
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-2">Penulis</label>
                  <select
                    value={authorId}
                    onChange={(e) => setAuthorId(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                  >
                    {authors.map(author => (
                      <option key={author.id} value={author.id}>{author.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Toggle Switches */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                {/* Featured */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Featured</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Tampilkan di首页</p>
                  </div>
                  <Switch.Root
                    checked={formData.isFeatured}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isFeatured: checked }))}
                    className={`w-11 h-6 rounded-full relative transition-colors ${formData.isFeatured ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                  >
                    <Switch.Thumb className={`block w-5 h-5 bg-white rounded-full shadow-md transition-transform ${formData.isFeatured ? 'translate-x-[22px]' : 'translate-x-0.5'} ${formData.isFeatured ? 'translate-x-[22px]' : 'translate-x-0.5'}`} style={{ transform: formData.isFeatured ? 'translateX(22px)' : 'translateX(1px)' }} />
                  </Switch.Root>
                </div>

                {/* Trending */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Trending</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Tampilkan sebagai trending</p>
                  </div>
                  <Switch.Root
                    checked={formData.isTrending}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isTrending: checked }))}
                    className={`w-11 h-6 rounded-full relative transition-colors ${formData.isTrending ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                  >
                    <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-md transition-transform" style={{ transform: formData.isTrending ? 'translateX(22px)' : 'translateX(1px)' }} />
                  </Switch.Root>
                </div>

                {/* Popular */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Popular</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Tampilkan sebagai populer</p>
                  </div>
                  <Switch.Root
                    checked={formData.isPopular}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, isPopular: checked }))}
                    className={`w-11 h-6 rounded-full relative transition-colors ${formData.isPopular ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                  >
                    <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-md transition-transform" style={{ transform: formData.isPopular ? 'translateX(22px)' : 'translateX(1px)' }} />
                  </Switch.Root>
                </div>
              </div>
            </div>

            {/* SEO Section - Collapsible */}
            <Collapsible.Root open={seoOpen} onOpenChange={setSeoOpen}>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
                <Collapsible.Trigger className="w-full p-6 flex items-center justify-between text-left">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-500/10 rounded-lg">
                      <Settings2 className="w-5 h-5 text-indigo-500" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        SEO Settings
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Optimasi mesin pencarian
                      </p>
                    </div>
                  </div>
                  {seoOpen ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </Collapsible.Trigger>

                <Collapsible.Content>
                  <div className="px-6 pb-6 space-y-6 border-t border-gray-100 dark:border-gray-700 pt-6">
                    {/* Meta Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Hash className="w-4 h-4" />
                        Meta Title
                      </label>
                      <input
                        type="text"
                        value={formData.metaTitle}
                        onChange={(e) => setFormData(prev => ({ ...prev, metaTitle: e.target.value }))}
                        placeholder={formData.title || "Judul untuk SEO"}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                      />
                      <div className="flex justify-between mt-1 text-xs text-gray-400">
                        <span>{formData.metaTitle.length} karakter</span>
                        <span className={formData.metaTitle.length >= 30 && formData.metaTitle.length <= 60 ? 'text-green-500' : 'text-yellow-500'}>
                          {formData.metaTitle.length >= 30 && formData.metaTitle.length <= 60 ? 'Optimal' : 'Disarankan 30-60 karakter'}
                        </span>
                      </div>
                    </div>

                    {/* Meta Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Meta Description
                      </label>
                      <textarea
                        value={formData.metaDescription}
                        onChange={(e) => setFormData(prev => ({ ...prev, metaDescription: e.target.value }))}
                        placeholder={formData.excerpt || "Deskripsi untuk SEO"}
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                      />
                      <div className="flex justify-between mt-1 text-xs text-gray-400">
                        <span>{formData.metaDescription.length} karakter</span>
                        <span className={formData.metaDescription.length >= 120 && formData.metaDescription.length <= 160 ? 'text-green-500' : 'text-yellow-500'}>
                          {formData.metaDescription.length >= 120 && formData.metaDescription.length <= 160 ? 'Optimal' : 'Disarankan 120-160 karakter'}
                        </span>
                      </div>
                    </div>

                    {/* Meta Keywords */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        Meta Keywords
                      </label>
                      <input
                        type="text"
                        value={formData.metaKeywords}
                        onChange={(e) => setFormData(prev => ({ ...prev, metaKeywords: e.target.value }))}
                        placeholder="kata kunci 1, kata kunci 2, kata kunci 3"
                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                      />
                      <p className="text-xs text-gray-400 mt-1">Pisahkan dengan koma</p>
                    </div>

                    {/* Canonical URL */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Link2 className="w-4 h-4" />
                        Canonical URL
                      </label>
                      <input
                        type="url"
                        value={formData.canonicalUrl}
                        onChange={(e) => setFormData(prev => ({ ...prev, canonicalUrl: e.target.value }))}
                        placeholder="https://example.com/blog/article"
                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    {/* OG Image */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <ImageIcon className="w-4 h-4" />
                        OG Image URL
                      </label>
                      <input
                        type="url"
                        value={formData.ogImage}
                        onChange={(e) => setFormData(prev => ({ ...prev, ogImage: e.target.value }))}
                        placeholder="https://example.com/images/og-image.jpg"
                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    {/* OG Title */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        OG Title
                      </label>
                      <input
                        type="text"
                        value={formData.ogTitle}
                        onChange={(e) => setFormData(prev => ({ ...prev, ogTitle: e.target.value }))}
                        placeholder={formData.metaTitle || formData.title}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>

                    {/* OG Description */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        OG Description
                      </label>
                      <textarea
                        value={formData.ogDescription}
                        onChange={(e) => setFormData(prev => ({ ...prev, ogDescription: e.target.value }))}
                        placeholder={formData.metaDescription || formData.excerpt}
                        rows={2}
                        className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none"
                      />
                    </div>
                  </div>
                </Collapsible.Content>
              </div>
            </Collapsible.Root>

            {/* Additional Settings */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <Collapsible.Root>
                <Collapsible.Trigger asChild>
                  <button className="flex items-center justify-between w-full text-left">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      <Settings2 className="w-5 h-5 text-indigo-500" />
                      Pengaturan Tambahan
                    </h3>
                    <ChevronDown className="w-5 h-5 text-gray-500" />
                  </button>
                </Collapsible.Trigger>
                <Collapsible.Content className="mt-4 space-y-4">
                  {/* Difficulty */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                      <Gauge className="w-4 h-4" />
                      Tingkat Kesulitan
                    </label>
                    <select
                      value={formData.difficulty || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    >
                      <option value="">Pilih tingkat kesulitan</option>
                      <option value="BEGINNER">Pemula</option>
                      <option value="INTERMEDIATE">Menengah</option>
                      <option value="ADVANCED">Lanjutan</option>
                      <option value="EXPERT">Ahli</option>
                    </select>
                  </div>

                  {/* Estimated Value */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Estimasi Nilai (Rp)
                    </label>
                    <input
                      type="number"
                      value={formData.estimatedValue || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, estimatedValue: e.target.value }))}
                      placeholder="50000"
                      className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  {/* License */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                      <Bookmark className="w-4 h-4" />
                      Lisensi
                    </label>
                    <select
                      value={formData.license || ''}
                      onChange={(e) => setFormData(prev => ({ ...prev, license: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                    >
                      <option value="">Pilih lisensi</option>
                      <option value="ALL_RIGHTS">All Rights Reserved</option>
                      <option value="CC_BY">CC BY</option>
                      <option value="CC_BY_SA">CC BY-SA</option>
                      <option value="CC_BY_NC">CC BY-NC</option>
                      <option value="CC_BY_NC_SA">CC BY-NC-SA</option>
                      <option value="CC_BY_ND">CC BY-ND</option>
                      <option value="CC_BY_NC_ND">CC BY-NC-ND</option>
                      <option value="PUBLIC_DOMAIN">Public Domain</option>
                    </select>
                  </div>

                  {/* Series Settings */}
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Layers className="w-4 h-4" />
                      Seri Artikel
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Seri
                        </label>
                        <select
                          value={formData.seriesId || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, seriesId: e.target.value ? parseInt(e.target.value) : null }))}
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        >
                          <option value="">Pilih seri...</option>
                          {series.map(s => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Bagian Seri
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={formData.seriesPart || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, seriesPart: e.target.value ? parseInt(e.target.value) : null }))}
                          placeholder="1"
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Total Seri
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={formData.seriesTotal || ''}
                          onChange={(e) => setFormData(prev => ({ ...prev, seriesTotal: e.target.value ? parseInt(e.target.value) : null }))}
                          placeholder="5"
                          className="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Scheduled Publishing */}
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      Jadwal Publikasi
                    </h4>
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="datetime-local"
                          value={formData.scheduledAt}
                          onChange={(e) => setFormData(prev => ({ ...prev, scheduledAt: e.target.value }))}
                          className="flex-1 px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        />
                        {formData.scheduledAt && (
                          <button
                            onClick={() => setFormData(prev => ({ ...prev, scheduledAt: '' }))}
                            className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Kosongkan jika ingin mempublikasikan langsung
                      </p>
                      {formData.scheduledAt && new Date(formData.scheduledAt) > new Date() && (
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <p className="text-sm text-blue-600 dark:text-blue-400">
                            <Clock className="w-4 h-4 inline mr-1" />
                            Artikel akan dipublikasikan pada: {new Date(formData.scheduledAt).toLocaleString('id-ID', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric', 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Related Posts */}
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                      <List className="w-4 h-4" />
                      Artikel Terkait
                    </h4>
                    <div className="space-y-3">
                      {/* Selected Related Posts */}
                      {formData.relatedPosts.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-3">
                          {formData.relatedPosts.map(postId => {
                            const post = allPosts.find(p => p.id === postId)
                            return post ? (
                              <span
                                key={postId}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-sm"
                              >
                                {post.title.substring(0, 30)}...
                                <button
                                  onClick={() => setFormData(prev => ({
                                    ...prev,
                                    relatedPosts: prev.relatedPosts.filter(id => id !== postId)
                                  }))}
                                  className="hover:bg-indigo-200 dark:hover:bg-indigo-800 rounded-full p-0.5"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </span>
                            ) : null
                          })}
                        </div>
                      )}
                      
                      {/* Search and Add */}
                      <div className="relative">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                          type="text"
                          value={relatedPostsSearch}
                          onChange={(e) => setRelatedPostsSearch(e.target.value)}
                          placeholder="Cari artikel untuk ditambahkan..."
                          className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-750 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                        />
                      </div>
                      
                      {/* Search Results */}
                      {relatedPostsSearch && (
                        <div className="max-h-48 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                          {allPosts
                            .filter(p => 
                              p.title.toLowerCase().includes(relatedPostsSearch.toLowerCase()) &&
                              !formData.relatedPosts.includes(p.id)
                            )
                            .slice(0, 5)
                            .map(post => (
                              <button
                                key={post.id}
                                onClick={() => {
                                  setFormData(prev => ({
                                    ...prev,
                                    relatedPosts: [...prev.relatedPosts, post.id].slice(0, 5)
                                  }))
                                  setRelatedPostsSearch('')
                                }}
                                className="w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 border-b border-gray-100 dark:border-gray-700 last:border-0 flex items-center gap-3"
                              >
                                {post.coverImage && (
                                  <img src={post.coverImage} alt="" className="w-10 h-10 object-cover rounded" />
                                )}
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                    {post.title}
                                  </p>
                                  <p className="text-xs text-gray-500">
                                    /blog/{post.slug}
                                  </p>
                                </div>
                                <ArrowRight className="w-4 h-4 text-gray-400" />
                              </button>
                            ))}
                        </div>
                      )}
                      
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Maksimal 5 artikel terkait
                      </p>
                    </div>
                  </div>
                </Collapsible.Content>
              </Collapsible.Root>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* SEO Score */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" />
                Skor SEO
              </h3>
              
              <div className="relative flex items-center justify-center mb-4">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={351.86}
                    strokeDashoffset={351.86 - (351.86 * seoScore) / 100}
                    strokeLinecap="round"
                    className={`
                      transition-all duration-500
                      ${seoScore >= 70 ? 'text-green-500' : seoScore >= 50 ? 'text-yellow-500' : 'text-red-500'}
                    `}
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className={`text-3xl font-bold ${seoScore >= 70 ? 'text-green-500' : seoScore >= 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                    {seoScore}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">/ 100</span>
                </div>
              </div>

              {/* Detailed SEO Analysis */}
              {seoAnalysis && (
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Judul</span>
                    {seoAnalysis.title.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.title.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Meta Description</span>
                    {seoAnalysis.metaDescription.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.metaDescription.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Keywords</span>
                    {seoAnalysis.metaKeywords.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.metaKeywords.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Slug</span>
                    {seoAnalysis.slug.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.slug.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Konten</span>
                    {seoAnalysis.content.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.content.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Gambar</span>
                    {seoAnalysis.images.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.images.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Link</span>
                    {seoAnalysis.links.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.links.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Heading</span>
                    {seoAnalysis.headings.status === 'good' ? (
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                    ) : seoAnalysis.headings.status === 'warning' ? (
                      <AlertCircle className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Readability Score */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-500" />
                Readability
              </h3>
              
              <Progress.Root 
                value={readabilityScore} 
                className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mb-2"
              >
                <Progress.Indicator
                  className={`h-full transition-all duration-500 ${
                    readabilityScore >= 70 ? 'bg-green-500' : readabilityScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}
                  style={{ width: `${readabilityScore}%` }}
                />
              </Progress.Root>
              
              <div className="flex justify-between text-sm">
                <span className={readabilityScore >= 70 ? 'text-green-500' : readabilityScore >= 50 ? 'text-yellow-500' : 'text-red-500'}>
                  {readabilityScore >= 70 ? 'Bagus' : readabilityScore >= 50 ? 'Cukup' : 'Perlu Perbaikan'}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Statistik
              </h3>
              
              <div className="space-y-4">
                {/* Word Count */}
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Kata</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {wordCount.toLocaleString()}
                  </span>
                </div>

                {/* Read Time */}
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">Waktu Baca</span>
                  </div>
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {estimatedReadTime} menit
                  </span>
                </div>
              </div>
            </div>

            {/* Auto-save */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Auto-save
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Simpan otomatis draft
                  </p>
                </div>
                <Switch.Root
                  checked={autoSave}
                  onCheckedChange={setAutoSave}
                  className={`w-11 h-6 rounded-full relative transition-colors ${autoSave ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                >
                  <Switch.Thumb className="block w-5 h-5 bg-white rounded-full shadow-md transition-transform" style={{ transform: autoSave ? 'translateX(22px)' : 'translateX(1px)' }} />
                </Switch.Root>
              </div>

              {lastSaved && (
                <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  Terakhir disimpan: {lastSaved.toLocaleTimeString('id-ID')}
                </div>
              )}

              {!lastSaved && autoSave && (
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Akan disimpan secara otomatis...
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Preview Modal */}
      <Dialog.Root open={previewOpen} onOpenChange={setPreviewOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50" />
          <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-xl shadow-xl z-50">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between">
              <Dialog.Title className="text-xl font-semibold text-gray-900 dark:text-white">
                Preview Artikel
              </Dialog.Title>
              <Dialog.Close className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                <X className="w-5 h-5" />
              </Dialog.Close>
            </div>
            
            <div className="p-6">
              {/* Preview Content */}
              <div className="space-y-6">
                {/* Cover Image */}
                {formData.coverImage && (
                  <img
                    src={formData.coverImage}
                    alt={formData.coverImageAlt || formData.title}
                    className="w-full h-64 object-cover rounded-lg"
                  />
                )}
                
                {/* Title */}
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {formData.title || 'Judul Artikel'}
                </h1>
                
                {/* Meta Info */}
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                  {authorId && authors.find(a => a.id.toString() === authorId) && (
                    <span className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs">
                        {authors.find(a => a.id.toString() === authorId)?.name.charAt(0)}
                      </div>
                      {authors.find(a => a.id.toString() === authorId)?.name}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {estimatedReadTime} menit baca
                  </span>
                  {formData.categoryId && categories.find(c => c.id.toString() === formData.categoryId) && (
                    <span 
                      className="px-2 py-1 rounded-full text-xs"
                      style={{ backgroundColor: categories.find(c => c.id.toString() === formData.categoryId)?.color + '20', color: categories.find(c => c.id.toString() === formData.categoryId)?.color }}
                    >
                      {categories.find(c => c.id.toString() === formData.categoryId)?.name}
                    </span>
                  )}
                </div>
                
                {/* Excerpt */}
                {formData.excerpt && (
                  <p className="text-lg text-gray-600 dark:text-gray-300 italic border-l-4 border-indigo-500 pl-4">
                    {formData.excerpt}
                  </p>
                )}
                
                {/* Tags */}
                {formData.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map(tagId => {
                      const tag = tags.find(t => t.id === tagId)
                      return tag ? (
                        <span
                          key={tagId}
                          className="px-3 py-1 rounded-full text-sm"
                          style={{ backgroundColor: tag.color + '20', color: tag.color }}
                        >
                          {tag.name}
                        </span>
                      ) : null
                    })}
                  </div>
                )}
                
                {/* Content */}
                <div 
                  className="prose dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: formData.content || '<p class="text-gray-400">Konten belum diisi...</p>' }}
                />
                
                {/* Series Info */}
                {formData.seriesId && (
                  <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <p className="text-sm text-indigo-600 dark:text-indigo-400">
                      <Layers className="w-4 h-4 inline mr-1" />
                      Bagian {formData.seriesPart} dari {formData.seriesTotal} dalam seri
                    </p>
                  </div>
                )}
              </div>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 p-4 flex justify-end gap-3">
              <Dialog.Close className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                Tutup
              </Dialog.Close>
              <a 
                href={`/blog/${formData.slug}`} 
                target="_blank"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center gap-2"
              >
                <ExternalLink className="w-4 h-4" />
                Buka di Tab Baru
              </a>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
