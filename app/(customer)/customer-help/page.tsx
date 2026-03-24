'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  HelpCircle,
  ChevronLeft,
  Search,
  MessageCircle,
  Phone,
  Mail,
  ChevronDown,
  ChevronUp,
  Book,
  FileText,
  MessageSquare,
  RefreshCw,
  Loader2
} from 'lucide-react'

interface FAQ {
  id: number
  question: string
  answer: string
  category: string
}

const categories = [
  { id: 'all', label: 'Semua', icon: Book },
  { id: 'general', label: 'Umum', icon: HelpCircle },
  { id: 'delivery', label: 'Pengiriman', icon: FileText },
  { id: 'payment', label: 'Pembayaran', icon: MessageCircle },
  { id: 'account', label: 'Akun', icon: MessageSquare }
]

const defaultFAQs: FAQ[] = [
  {
    id: 1,
    question: 'Bagaimana cara mengirim paket?',
    answer: 'Untuk mengirim paket, Anda dapat menggunakan fitur "Kirim Paket" di halaman utama. Isi data pengirim dan penerima, pilih jenis paket, dan tentukan tanggal penjemputan. Kurir kami akan mengambil paket sesuai jadwal yang Anda pilih.',
    category: 'delivery'
  },
  {
    id: 2,
    question: 'Bagaimana cara melacak paket?',
    answer: 'Anda dapat melacak paket dengan memasukkan nomor resi di halaman "Lacak Paket". Nomor resi dapat Anda temukan di detail pengiriman atau notifikasi yang kami kirim.',
    category: 'delivery'
  },
  {
    id: 3,
    question: 'Berapa biaya pengiriman?',
    answer: 'Biaya pengiriman tergantung pada berat paket, jarak, dan jenis layanan yang Anda pilih. Anda dapat menghitung estimasi biaya di halaman "Cek Tarif".',
    category: 'delivery'
  },
  {
    id: 4,
    question: 'Bagaimana cara mengajukan komplain?',
    answer: 'Jika ada masalah dengan pengiriman, Anda dapat menghubungi kami melalui chat, email, atau telepon. Tim kami akan segera membantu menyelesaikan masalah Anda.',
    category: 'delivery'
  },
  {
    id: 5,
    question: 'Apakah saya bisa mengubah alamat pengiriman?',
    answer: 'Anda dapat mengubah alamat pengiriman sebelum paket diambil oleh kurir. Silakan hubungi layanan pelanggan atau edit melalui detail pengiriman.',
    category: 'delivery'
  },
  {
    id: 6,
    question: 'Metode pembayaran apa saja yang tersedia?',
    answer: 'Kami menerima berbagai metode pembayaran termasuk transfer bank, GoPay, OVO, Dana, dan kartu kredit/debit.',
    category: 'payment'
  },
  {
    id: 7,
    question: 'Bagaimana cara reset password?',
    answer: 'Untuk reset password, klik "Lupa Password" di halaman login. Kami akan mengirim link reset ke email Anda.',
    category: 'account'
  },
  {
    id: 8,
    question: 'Apakah data saya aman?',
    answer: 'Ya, kami sangat memperhatikan keamanan data Anda. Semua data disimpan dengan enkripsi dan tidak dibagikan kepada pihak ketiga tanpa persetujuan.',
    category: 'account'
  }
]

export default function HelpPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('all')
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null)
  const [faqs, setFaqs] = useState<FAQ[]>(defaultFAQs)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchFAQs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/customer/faqs')
      if (!response.ok) {
        throw new Error('Gagal memuat FAQ')
      }
      const data = await response.json()
      if (data.faqs && data.faqs.length > 0) {
        setFaqs(data.faqs)
      }
    } catch (err) {
      setError('Gagal memuat FAQ. Silakan coba lagi.')
      console.error('Error fetching FAQs:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFAQs()
  }, [fetchFAQs])

  const filteredFAQs = useMemo(() => {
    return faqs.filter(faq => {
      const matchesCategory = activeCategory === 'all' || faq.category === activeCategory
      const matchesSearch = searchQuery === '' || 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [faqs, activeCategory, searchQuery])

  // Skeleton component for loading
  const SkeletonFAQ = () => (
    <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm animate-pulse">
      <div className="p-4 flex items-center justify-between">
        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
        <div className="w-5 h-5 bg-gray-200 dark:bg-gray-700 rounded" />
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Pusat Bantuan</h1>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari bantuan..."
            className="w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
              }`}
            >
              <cat.icon className="w-4 h-4" />
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="px-4 mb-4">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
            <p className="text-sm text-red-600 dark:text-red-400 mb-3">{error}</p>
            <button
              onClick={fetchFAQs}
              className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 font-medium"
            >
              <RefreshCw className="w-4 h-4" />
              Coba lagi
            </button>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="px-4 space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <SkeletonFAQ key={i} />
          ))}
        </div>
      ) : (
        /* FAQ List */
        <div className="px-4 space-y-3">
          {filteredFAQs.length > 0 ? (
            filteredFAQs.map((faq) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                  className="w-full p-4 flex items-center justify-between text-left"
                >
                  <span className="font-medium text-gray-900 dark:text-white text-sm pr-4">
                    {faq.question}
                  </span>
                  {expandedFAQ === faq.id ? (
                    <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                  )}
                </button>
                <AnimatePresence>
                  {expandedFAQ === faq.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-4 pb-4"
                    >
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {faq.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))
          ) : (
            <div className="text-center py-8">
              <HelpCircle className="w-16 h-16 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Tidak ada hasil yang ditemukan</p>
            </div>
          )}
        </div>
      )}

      {/* Contact Options */}
      <div className="px-4 mt-8">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Hubungi Kami</h3>
        <div className="grid grid-cols-3 gap-3">
          <a
            href="https://wa.me/6281234567890"
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-col items-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-xl"
          >
            <MessageCircle className="w-6 h-6 text-green-500" />
            <span className="text-xs font-medium text-green-700 dark:text-green-400">WhatsApp</span>
          </a>
          <a
            href="tel:+6281234567890"
            className="flex flex-col items-center gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl"
          >
            <Phone className="w-6 h-6 text-blue-500" />
            <span className="text-xs font-medium text-blue-700 dark:text-blue-400">Telepon</span>
          </a>
          <a
            href="mailto:support@kirimcepat.com"
            className="flex flex-col items-center gap-2 p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl"
          >
            <Mail className="w-6 h-6 text-orange-500" />
            <span className="text-xs font-medium text-orange-700 dark:text-orange-400">Email</span>
          </a>
        </div>
      </div>

      {/* Bottom padding */}
      <div className="h-8" />
    </div>
  )
}
