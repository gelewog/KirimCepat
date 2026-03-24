'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  HelpCircle,
  ChevronLeft,
  Search,
  ChevronDown,
  ChevronUp,
  Book,
  RefreshCw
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
  { id: 'delivery', label: 'Pengiriman', icon: HelpCircle },
  { id: 'payment', label: 'Pembayaran', icon: HelpCircle },
  { id: 'account', label: 'Akun', icon: HelpCircle }
]

const defaultFAQs: FAQ[] = [
  {
    id: 1,
    question: 'Apa itu KirimCepat?',
    answer: 'KirimCepat adalah layanan pengiriman paket yang cepat dan terpercaya dengan jangkauan seluruh Indonesia. Kami menawarkan berbagai layanan pengiriman mulai dari reguler, express, hingga same-day delivery.',
    category: 'general'
  },
  {
    id: 2,
    question: 'Bagaimana cara menggunakan layanan KirimCepat?',
    answer: 'Anda dapat menggunakan layanan KirimCepat dengan mengunduh aplikasi kami atau mengakses website. Pilih layanan yang diinginkan, masukkan alamat pengirim dan penerima, serta jadwalkan penjemputan atau antar sendiri ke titik layanan terdekat.',
    category: 'general'
  },
  {
    id: 3,
    question: 'Berapa biaya pengiriman?',
    answer: 'Biaya pengiriman tergantung pada berat paket, jarak tujuan, dan jenis layanan yang dipilih. Anda dapat menghitung estimasi biaya melalui fitur "Cek Tarif" di aplikasi atau website kami.',
    category: 'delivery'
  },
  {
    id: 4,
    question: 'Berapa lama waktu pengiriman?',
    answer: 'Lama pengiriman tergantung pada jarak dan layanan yang dipilih. Untuk pengiriman reguler, umumnya 2-5 hari kerja. Express 1-2 hari kerja. Same-day delivery untuk pengiriman di kota yang sama.',
    category: 'delivery'
  },
  {
    id: 5,
    question: 'Bagaimana cara melacak paket?',
    answer: 'Anda dapat melacak paket dengan memasukkan nomor resi di kolom pelacakan. Nomor resi akan kami kirimkan melalui SMS dan email setelah paket diambil.',
    category: 'delivery'
  },
  {
    id: 6,
    question: 'Apa yang harus dilakukan jika paket hilang atau rusak?',
    answer: 'Jika paket Anda hilang atau rusak, segera hubungi layanan pelanggan kami melalui chat, email, atau telepon. Tim kami akan segera memproses klaim Anda sesuai dengan syarat dan ketentuan yang berlaku.',
    category: 'delivery'
  },
  {
    id: 7,
    question: 'Metode pembayaran apa saja yang tersedia?',
    answer: 'Kami menerima berbagai metode pembayaran termasuk transfer bank (BCA, BRI, Mandiri, BNI), e-wallet (GoPay, OVO, Dana, LinkAja), dan kartu kredit/debit.',
    category: 'payment'
  },
  {
    id: 8,
    question: 'Apakah data pribadi saya aman?',
    answer: 'Ya, kami sangat memperhatikan keamanan data pribadi Anda. Semua data disimpan dengan enkripsi yang aman dan tidak dibagikan kepada pihak ketiga tanpa persetujuan tertulis dari Anda.',
    category: 'account'
  }
]

export default function FAQPage() {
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

  // Debounced search
  const [debouncedSearch, setDebouncedSearch] = useState('')
  
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const filteredFAQs = useMemo(() => {
    return faqs.filter(faq => {
      const matchesCategory = activeCategory === 'all' || faq.category === activeCategory
      const matchesSearch = debouncedSearch === '' || 
        faq.question.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        faq.answer.toLowerCase().includes(debouncedSearch.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [faqs, activeCategory, debouncedSearch])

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
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">FAQ</h1>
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
            placeholder="Cari pertanyaan..."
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
    </div>
  )
}
