'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Phone,
  Mail,
  FileText,
  Book,
  Shield,
  Truck,
  Package,
  MapPin,
  CreditCard,
  Clock,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  ExternalLink
} from 'lucide-react'

interface FAQ {
  id: string
  question: string
  answer: string
  category: string
}

const faqs: FAQ[] = [
  {
    id: '1',
    question: 'Bagaimana cara menerima job pengiriman?',
    answer: 'Anda dapat menerima job melalui beberapa cara: 1) Dapatkan notifikasi job baru dari admin, 2) Buka halaman Jobs dan pilih job yang tersedia, 3) Scan QR Code yang diberikan oleh admin untuk menerima job spesifik.',
    category: 'Job'
  },
  {
    id: '2',
    question: 'Bagaimana cara scan QR Code untuk menerima job?',
    answer: 'Pergi ke menu Scan di aplikasi, arahkan kamera ke QR Code, atau input kode manual. Setelah berhasil scan, Anda akan melihat detail job dan tombol untuk menerima.',
    category: 'Job'
  },
  {
    id: '3',
    question: 'Apa saja status pengiriman yang ada?',
    answer: 'Status pengiriman meliputi: MENUNGGU (belum diambil), DITUGASKAN (sudah di-assign ke kurir), DITERIMA (kurir sudah ambil paket), DALAM_PERJALANAN (sedang dijalanan), TERKIRIM (berhasil entrega), dan GAGAL (tidak berhasil entrega).',
    category: 'Pengiriman'
  },
  {
    id: '4',
    question: 'Bagaimana cara upload bukti pengiriman?',
    answer: 'Di halaman detail job, klik tombol "Ambil Foto" untuk membuka kamera. Ambil foto bukti pengiriman (paket diterima customer), lalu klik "Simpan Bukti".',
    category: 'Pengiriman'
  },
  {
    id: '5',
    question: 'Bagaimana jika customer tidak tersedia di alamat tujuan?',
    answer: 'Hubungi customer melalui tombol Telepon atau WhatsApp. Jika tetap tidak dapat menghubungi, Anda dapat menginputkan status GAGAL dengan catatan причины.',
    category: 'Pengiriman'
  },
  {
    id: '6',
    question: 'Kapan saya menerima pembayaran?',
    answer: 'Pembayaran dihitung berdasarkan job yang berhasil diselesaikan (status TERKIRIM). Pembayaran akan ditransfer ke rekening bank Anda setiap mingguan atau sesuai kebijakan perusahaan.',
    category: 'Pembayaran'
  },
  {
    id: '7',
    question: 'Bagaimana cara mengubah status online/offline?',
    answer: 'Buka menu Profile, lalu toggel switch "Status Online" di bagian pengaturan. Saat offline, Anda tidak akan menerima notifikasi job baru.',
    category: 'Akun'
  },
  {
    id: '8',
    question: 'Apa yang harus dilakukan jika aplikasi error?',
    answer: 'Coba restart aplikasi, pastikan koneksi internet stabil. Jika masalah berlanjut, hubungi customer service melalui menu Hubungi Kami di halaman Help.',
    category: 'Teknis'
  },
  {
    id: '9',
    question: 'Bagaimana cara verifikasi akun kurir?',
    answer: 'Verifikasi dilakukan oleh admin. Siapkan dokumen: SIM, STNK, dan KTP. Admin akan memverifikasi dan mengaktifkan akun Anda.',
    category: 'Akun'
  },
  {
    id: '10',
    question: 'Apakah saya bisa menolak job?',
    answer: 'Ya, Anda dapat menolak job sebelum menerimanya. Namun, terlalu banyak penolakan dapat mempengaruhi rating dan kesempatan menerima job prioritas.',
    category: 'Job'
  }
]

const helpCategories = [
  { 
    id: 'getting-started', 
    icon: Book, 
    title: 'Memulai', 
    description: 'Panduan awal penggunaan aplikasi',
    color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    href: '/courier/help/getting-started'
  },
  { 
    id: 'job', 
    icon: Package, 
    title: 'Job & Pengiriman', 
    description: 'Cara menerima dan menyelesaikan job',
    color: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    href: '/courier/help/job'
  },
  { 
    id: 'account', 
    icon: Shield, 
    title: 'Akun & Keamanan', 
    description: 'Pengaturan akun dan privasi',
    color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    href: '/courier/help/account'
  },
  { 
    id: 'payment', 
    icon: CreditCard, 
    title: 'Pembayaran', 
    description: 'Tentang报酬dan pembayaran',
    color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
    href: '/courier/help/payment'
  },
  { 
    id: 'technical', 
    icon: AlertCircle, 
    title: 'Bantuan Teknis', 
    description: 'Memecahkan masalah teknis',
    color: 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    href: '/courier/help/technical'
  }
]

export default function HelpPage() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || faq.category.toLowerCase().includes(selectedCategory)
    return matchesSearch && matchesCategory
  })

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(prev => prev === id ? null : id)
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
        >
          <ArrowRight className="w-5 h-5 rotate-180 text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Pusat Bantuan</h1>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Cari bantuan..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-gray-700 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-3">
        <button className="flex flex-col items-center p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center mb-2">
            <MessageCircle className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <span className="text-xs text-gray-600 dark:text-gray-400">Chat</span>
        </button>
        <button className="flex flex-col items-center p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center mb-2">
            <Phone className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <span className="text-xs text-gray-600 dark:text-gray-400">Telepon</span>
        </button>
        <button className="flex flex-col items-center p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center mb-2">
            <Mail className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <span className="text-xs text-gray-600 dark:text-gray-400">Email</span>
        </button>
      </div>

      {/* Categories */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Kategori</h2>
        <div className="grid grid-cols-2 gap-3">
          {helpCategories.map((category) => {
            const Icon = category.icon
            return (
              <button
                key={category.id}
                onClick={() => router.push(category.href)}
                className={`p-4 rounded-xl text-left transition-all ${
                  selectedCategory === category.id
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500'
                    : 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:border-blue-300'
                }`}
              >
                <div className={`w-10 h-10 ${category.color} rounded-lg flex items-center justify-center mb-2`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-medium text-gray-900 dark:text-white text-sm">{category.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{category.description}</p>
              </button>
            )
          })}
        </div>
      </div>

      {/* FAQs */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            {selectedCategory ? `FAQ - ${helpCategories.find(c => c.id === selectedCategory)?.title}` : 'Pertanyaan Umum'}
          </h2>
        </div>
        
        {filteredFAQs.length === 0 ? (
          <div className="p-8 text-center">
            <HelpCircle className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">Tidak ada hasil yang cocok</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-700">
            {filteredFAQs.map((faq) => (
              <div key={faq.id}>
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex-1 pr-4">
                    <p className="font-medium text-gray-900 dark:text-white text-sm">{faq.question}</p>
                    <span className="text-xs text-blue-600 dark:text-blue-400 mt-1 inline-block">
                      {faq.category}
                    </span>
                  </div>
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
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4">
                        <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                          {faq.answer}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact Support */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl p-6 text-white">
        <h3 className="font-semibold text-lg mb-2">Still Need Help?</h3>
        <p className="text-white/80 text-sm mb-4">
          Tim customer service kami siap membantu Anda 24/7
        </p>
        <button className="w-full py-3 bg-white text-blue-600 rounded-xl font-medium flex items-center justify-center gap-2">
          <MessageCircle className="w-5 h-5" />
          Chat dengan CS
        </button>
      </div>

      {/* Links to Other Pages */}
      <div className="grid grid-cols-2 gap-3">
        <Link 
          href="/faq"
          className="flex items-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <FileText className="w-5 h-5 text-gray-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">FAQ Lengkap</span>
        </Link>
        <Link 
          href="/terms"
          className="flex items-center gap-2 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Shield className="w-5 h-5 text-gray-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Syarat & Ketentuan</span>
        </Link>
      </div>
    </div>
  )
}
