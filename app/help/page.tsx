'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import {
  Search,
  Package,
  User,
  CreditCard,
  MapPin,
  Truck,
  Settings,
  HelpCircle,
  ChevronRight,
  ArrowRight,
  MessageCircle,
  Phone,
  Mail,
  Clock,
  Headphones,
  BookOpen,
  Video,
  FileText,
  Download,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  CheckCircle,
  AlertCircle,
  Sparkles,
  Zap,
  Shield,
  Globe,
  Smartphone,
  Laptop,
  Wifi,
  ShieldCheck,
  Lock,
  Eye,
  Bell,
  FileQuestion,
  Bookmark,
  Star,
  Users,
  BarChart3,
  Play,
  Copy,
  Check,
  MessageSquare,
  Send,
  Calendar,
  Award,
  TrendingUp
} from 'lucide-react'

// Enhanced categories with more details
const categories = [
  {
    icon: Package,
    title: 'Pengiriman',
    desc: 'Cara mengirim barang, packing, dan insurance',
    fullDesc: 'Panduan lengkap tentang proses pengiriman, packing yang aman, dan asuransi barang',
    color: 'from-blue-500 to-cyan-400',
    bgColor: 'from-blue-500/20 to-cyan-400/20',
    articles: 24,
    popular: true
  },
  {
    icon: User,
    title: 'Akun & Login',
    desc: 'Reset password, verifikasi, dan keamanan akun',
    fullDesc: 'Kelola akun, keamanan login, dan verifikasi identitas',
    color: 'from-purple-500 to-pink-400',
    bgColor: 'from-purple-500/20 to-pink-400/20',
    articles: 18,
    popular: true
  },
  {
    icon: CreditCard,
    title: 'Pembayaran',
    desc: 'Metode pembayaran, invoice, dan refund',
    fullDesc: 'Informasi lengkap tentang metode pembayaran dan proses refund',
    color: 'from-green-500 to-emerald-400',
    bgColor: 'from-green-500/20 to-emerald-400/20',
    articles: 15,
    popular: true
  },
  {
    icon: MapPin,
    title: 'Tracking',
    desc: 'Cara melacak paket dan status pengiriman',
    fullDesc: 'Lacak paket Anda secara real-time dan pahami status pengiriman',
    color: 'from-yellow-500 to-orange-400',
    bgColor: 'from-yellow-500/20 to-orange-400/20',
    articles: 12,
    popular: true
  },
  {
    icon: Truck,
    title: 'Kurir',
    desc: 'Jadi kurir, tugas pengiriman, dan pembayaran',
    fullDesc: 'Informasi untuk mitra kurir, tugas, dan sistem pembayaran',
    color: 'from-red-500 to-rose-400',
    bgColor: 'from-red-500/20 to-rose-400/20',
    articles: 21,
    popular: true
  },
  {
    icon: Settings,
    title: 'Teknis',
    desc: 'API, integrasi, dan troubleshooting',
    fullDesc: 'Dokumentasi teknis, API integration, dan pemecahan masalah',
    color: 'from-indigo-500 to-blue-400',
    bgColor: 'from-indigo-500/20 to-blue-400/20',
    articles: 32,
    popular: true
  }
]

// Enhanced popular articles with more details
const popularArticles = [
  {
    id: 1,
    title: 'Cara Melacak Paket dengan Nomor Resi',
    category: 'Tracking',
    views: 12345,
    helpful: 98,
    url: '/help/tracking',
    featured: true
  },
  {
    id: 2,
    title: 'Panduan Lengkap Daftar sebagai Merchant',
    category: 'Akun',
    views: 8765,
    helpful: 95,
    url: '/help/merchant-registration',
    featured: true
  },
  {
    id: 3,
    title: 'Cara Mudah Daftar dan Aktif sebagai Kurir',
    category: 'Kurir',
    views: 6543,
    helpful: 92,
    url: '/help/courier-registration',
    featured: true
  },
  {
    id: 4,
    title: 'Standar Packing Barang yang Aman',
    category: 'Pengiriman',
    views: 5432,
    helpful: 89,
    url: '/help/packing-guide',
    featured: false
  },
  {
    id: 5,
    title: 'Semua Metode Pembayaran di KirimCepat',
    category: 'Pembayaran',
    views: 4321,
    helpful: 96,
    url: '/help/payment-methods',
    featured: true
  },
  {
    id: 6,
    title: 'Integrasi API untuk Developer',
    category: 'Teknis',
    views: 3210,
    helpful: 88,
    url: '/help/api-integration',
    featured: false
  },
  {
    id: 7,
    title: 'Cara Mengajukan Klaim Asuransi',
    category: 'Pengiriman',
    views: 2987,
    helpful: 85,
    url: '/help/insurance-claim',
    featured: false
  },
  {
    id: 8,
    title: 'Troubleshooting Aplikasi Mobile',
    category: 'Teknis',
    views: 2765,
    helpful: 90,
    url: '/help/app-troubleshooting',
    featured: false
  }
]

// Quick solutions
const quickSolutions = [
  {
    icon: Package,
    title: 'Paket Belum Sampai?',
    solution: 'Lacak status atau hubungi kurir',
    action: '/track'
  },
  {
    icon: Lock,
    title: 'Lupa Password?',
    solution: 'Reset password dalam 2 menit',
    action: '/forgot-password'
  },
  {
    icon: CreditCard,
    title: 'Pembayaran Gagal?',
    solution: 'Cek metode pembayaran alternatif',
    action: '/payment-help'
  },
  {
    icon: MapPin,
    title: 'Alamat Tidak Valid?',
    solution: 'Update alamat pengiriman',
    action: '/update-address'
  }
]

// Video tutorials
const videoTutorials = [
  {
    title: 'Cara Kirim Paket Pertama',
    duration: '3:45',
    views: '12K',
    thumbnail: '/videos/thumb1.jpg'
  },
  {
    title: 'Panduan Tracking Real-time',
    duration: '2:30',
    views: '8K',
    thumbnail: '/videos/thumb2.jpg'
  },
  {
    title: 'Tips Packing Aman',
    duration: '4:15',
    views: '15K',
    thumbnail: '/videos/thumb3.jpg'
  }
]

// FAQ highlights
const faqHighlights = [
  {
    question: 'Berapa lama pengiriman?',
    answer: '1-3 hari kerja untuk dalam kota',
    category: 'Pengiriman'
  },
  {
    question: 'Bagaimana cara refund?',
    answer: 'Proses refund 3-5 hari kerja',
    category: 'Pembayaran'
  },
  {
    question: 'Apakah ada asuransi?',
    answer: 'Ya, asuransi hingga Rp 5 juta',
    category: 'Pengiriman'
  }
]

// Support channels
const supportChannels = [
  {
    icon: MessageCircle,
    title: 'Live Chat',
    desc: 'Respon dalam 5 menit',
    action: '/chat',
    color: 'from-green-500 to-emerald-400',
    available: true
  },
  {
    icon: Phone,
    title: 'Telepon',
    desc: '24/7 support',
    action: 'tel:+622112345678',
    color: 'from-blue-500 to-cyan-400',
    available: true
  },
  {
    icon: Mail,
    title: 'Email',
    desc: 'Respon dalam 24 jam',
    action: 'mailto:support@kirimcepat.com',
    color: 'from-purple-500 to-pink-400',
    available: true
  },
  {
    icon: MessageSquare,
    title: 'WhatsApp',
    desc: 'Fast response',
    action: 'https://wa.me/6281212345678',
    color: 'from-green-600 to-green-500',
    available: true
  }
]

// Announcements
const announcements = [
  {
    title: 'Pemeliharaan Sistem',
    date: '25 Feb 2026, 02:00-04:00 WIB',
    type: 'warning'
  },
  {
    title: 'Fitur Baru: Tracking Real-time',
    date: '20 Feb 2026',
    type: 'info'
  }
]

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [helpfulFeedback, setHelpfulFeedback] = useState({})
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('popular') // popular, recent, featured

  const handleSearch = (query) => {
    setSearchQuery(query)
    setIsSearching(query.length > 0)
    
    if (query.length > 0) {
      const results = popularArticles.filter(article =>
        article.title.toLowerCase().includes(query.toLowerCase()) ||
        article.category.toLowerCase().includes(query.toLowerCase())
      )
      setSearchResults(results)
    } else {
      setSearchResults([])
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <Header />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-white/10 mb-8"
          >
            <Headphones className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Support 24/7
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Pusat{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Bantuan
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Temukan jawaban cepat untuk pertanyaan Anda. Cari artikel, tonton tutorial, 
            atau hubungi tim support kami yang siap membantu 24/7.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari artikel, tutorial, atau pertanyaan..."
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-800/40 backdrop-blur-sm border border-white/10 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/50 transition-colors"
            />
          </div>

          {/* Quick Solutions */}
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickSolutions.map((solution, index) => {
              const Icon = solution.icon
              return (
                <Link
                  key={index}
                  href={solution.action}
                  className="group p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-colors"
                >
                  <Icon className="w-5 h-5 text-cyan-400 mx-auto mb-2" />
                  <h3 className="text-white text-sm font-medium mb-1">{solution.title}</h3>
                  <p className="text-xs text-slate-400">{solution.solution}</p>
                </Link>
              )
            })}
          </div>

          {/* Search Results */}
          <AnimatePresence>
            {isSearching && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute left-0 right-0 mt-2 bg-slate-800/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-xl overflow-hidden z-50"
              >
                {searchResults.length > 0 ? (
                  <div className="divide-y divide-white/5">
                    {searchResults.map((result, index) => (
                      <Link
                        key={index}
                        href={result.url}
                        className="block p-4 hover:bg-white/5 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="text-white text-sm font-medium mb-1">{result.title}</h4>
                            <span className="text-xs text-slate-500">{result.category}</span>
                          </div>
                          <ChevronRight className="w-4 h-4 text-slate-400" />
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <FileQuestion className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                    <p className="text-slate-400 mb-2">Tidak menemukan artikel</p>
                    <Link
                      href="/contact"
                      className="text-cyan-400 text-sm hover:text-cyan-300"
                    >
                      Hubungi support →
                    </Link>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Announcements */}
      <section className="py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-4">
            {announcements.map((announcement, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 px-4 py-2 rounded-xl text-sm ${
                  announcement.type === 'warning'
                    ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/20'
                    : 'bg-blue-500/20 text-blue-400 border border-blue-500/20'
                }`}
              >
                {announcement.type === 'warning' ? (
                  <AlertCircle className="w-4 h-4" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{announcement.title}</span>
                <span className="text-xs opacity-75">{announcement.date}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Kategori Bantuan</h2>
            <p className="text-slate-400">Pilih kategori untuk menemukan solusi yang tepat</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category, index) => {
              const Icon = category.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group relative"
                  onClick={() => setSelectedCategory(category.title)}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${category.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 cursor-pointer hover:border-white/10 transition-all duration-300">
                    <div className={`inline-flex p-3 bg-gradient-to-r ${category.color} rounded-xl mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-white font-semibold text-lg">{category.title}</h3>
                      <span className="text-xs px-2 py-1 bg-white/5 rounded-full text-slate-400">
                        {category.articles} artikel
                      </span>
                    </div>
                    <p className="text-slate-400 text-sm mb-3">{category.desc}</p>
                    <p className="text-xs text-slate-500">{category.fullDesc}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-cyan-400 group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                        Lihat Artikel <ArrowRight className="w-3 h-3" />
                      </span>
                      {category.popular && (
                        <span className="text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full flex items-center gap-1">
                          <Star className="w-3 h-3" />
                          Populer
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Popular Articles Section */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Artikel Populer</h2>
            <p className="text-slate-400">Artikel yang paling banyak dibaca oleh pengguna</p>
          </motion.div>

          {/* Tabs */}
          <div className="flex justify-center gap-4 mb-8">
            {['popular', 'recent', 'featured'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                    : 'bg-white/5 text-slate-400 hover:bg-white/10'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {popularArticles
              .filter(article => 
                activeTab === 'popular' ? article.views > 5000 :
                activeTab === 'featured' ? article.featured : true
              )
              .slice(0, 6)
              .map((article, index) => (
                <motion.div
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  viewport={{ once: true }}
                >
                  <Link
                    href={article.url}
                    className="group block p-4 bg-slate-800/40 backdrop-blur-sm rounded-xl border border-white/5 hover:border-white/10 transition-all duration-300"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-white font-medium group-hover:text-cyan-400 transition-colors mb-2">
                          {article.title}
                        </h3>
                        <div className="flex items-center gap-4 text-xs">
                          <span className="text-slate-500">{article.category}</span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <Eye className="w-3 h-3" />
                            {article.views.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <ThumbsUp className="w-3 h-3" />
                            {article.helpful}%
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                </motion.div>
              ))}
          </div>

          <div className="text-center mt-8">
            <Link
              href="/help/articles"
              className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Lihat Semua Artikel <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Video Tutorials */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Video Tutorial</h2>
            <p className="text-slate-400">Pelajari melalui video panduan singkat</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {videoTutorials.map((video, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <div className="relative rounded-xl overflow-hidden mb-3 aspect-video bg-gradient-to-r from-blue-500/20 to-cyan-400/20">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/50 rounded text-xs text-white">
                    {video.duration}
                  </div>
                </div>
                <h3 className="text-white font-medium mb-1 group-hover:text-cyan-400 transition-colors">
                  {video.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Eye className="w-3 h-3" />
                  {video.views} views
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Highlights */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Pertanyaan Populer</h2>
            <p className="text-slate-400">Jawaban cepat untuk pertanyaan yang sering ditanyakan</p>
          </motion.div>

          <div className="space-y-4">
            {faqHighlights.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-800/40 backdrop-blur-sm rounded-xl border border-white/5 p-6"
              >
                <div className="flex items-start gap-4">
                  <HelpCircle className="w-5 h-5 text-cyan-400 mt-1 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="text-white font-medium mb-2">{faq.question}</h3>
                    <p className="text-slate-400 text-sm mb-3">{faq.answer}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">{faq.category}</span>
                      <Link
                        href={`/faq#${index}`}
                        className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                      >
                        Baca selengkapnya <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Lihat Semua FAQ <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Support Channels */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Hubungi Support</h2>
            <p className="text-slate-400">Pilih channel yang paling nyaman untuk Anda</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {supportChannels.map((channel, index) => {
              const Icon = channel.icon
              return (
                <Link
                  key={index}
                  href={channel.action}
                  className="group relative"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${channel.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center group-hover:border-white/10 transition-all duration-300">
                    <div className={`inline-flex p-3 bg-gradient-to-r ${channel.color} rounded-xl mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-1">{channel.title}</h3>
                    <p className="text-slate-400 text-xs mb-3">{channel.desc}</p>
                    {channel.available && (
                      <span className="text-xs text-green-400 flex items-center justify-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Tersedia
                      </span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Support Hours */}
          <div className="mt-8 text-center">
            <div className="inline-flex items-center gap-3 bg-white/5 rounded-full px-6 py-3">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-sm text-slate-300">Tim support tersedia 24 jam sehari, 7 hari seminggu</span>
            </div>
          </div>
        </div>
      </section>

      {/* Help Center Resources */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6"
            >
              <BookOpen className="w-8 h-8 text-cyan-400 mb-4" />
              <h3 className="text-white font-semibold mb-2">User Guide</h3>
              <p className="text-slate-400 text-sm mb-4">Panduan lengkap menggunakan KirimCepat</p>
              <Link href="/guide" className="text-cyan-400 text-sm flex items-center gap-1 group">
                Baca Guide <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6"
            >
              <Download className="w-8 h-8 text-cyan-400 mb-4" />
              <h3 className="text-white font-semibold mb-2">Download Resources</h3>
              <p className="text-slate-400 text-sm mb-4">Unduh panduan PDF, template, dan tools</p>
              <Link href="/downloads" className="text-cyan-400 text-sm flex items-center gap-1 group">
                Download <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6"
            >
              <Users className="w-8 h-8 text-cyan-400 mb-4" />
              <h3 className="text-white font-semibold mb-2">Community Forum</h3>
              <p className="text-slate-400 text-sm mb-4">Diskusi dengan pengguna lain dan expert</p>
              <Link href="/community" className="text-cyan-400 text-sm flex items-center gap-1 group">
                Join Forum <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Still Need Help CTA */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-3xl blur-2xl opacity-20" />
            <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-12">
              <h2 className="text-3xl font-bold text-white mb-4">Masih Butuh Bantuan?</h2>
              <p className="text-lg text-slate-300 mb-8">
                Tim support kami siap membantu Anda dengan pertanyaan apa pun
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link
                  href="/contact"
                  className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
                >
                  <Headphones className="w-4 h-4" />
                  Hubungi Support
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <button
                  onClick={() => window.location.href = 'https://wa.me/6281212345678'}
                  className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  WhatsApp
                </button>
              </div>

              {/* Quick Contact */}
              <div className="mt-8 pt-8 border-t border-white/10">
                <p className="text-sm text-slate-400 mb-4">Atau hubungi kami melalui:</p>
                <div className="flex flex-wrap justify-center gap-6">
                  <a href="tel:+622112345678" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                    <Phone className="w-4 h-4" />
                    +62 21 1234 5678
                  </a>
                  <a href="mailto:support@kirimcepat.com" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                    <Mail className="w-4 h-4" />
                    support@kirimcepat.com
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}