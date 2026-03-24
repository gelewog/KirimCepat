'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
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
  Settings,
  Users,
  Truck,
  Package,
  BarChart3,
  Shield,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  CreditCard,
  Clock,
  MapPin,
  Database,
  Bell,
  Globe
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
    question: 'Bagaimana cara melihat semua pengiriman?',
    answer: 'Untuk melihat semua pengiriman, navigasi ke menu "Daftar Pengiriman" di sidebar. Anda dapat melihat semua pengiriman aktif, selesai, dan gagal. Gunakan filter untuk menyaring berdasarkan status, tanggal, atau customer.',
    category: 'Pengiriman'
  },
  {
    id: '2',
    question: 'Bagaimana cara membuat pengiriman baru?',
    answer: 'Klik tombol "Buat Pengiriman" di menu Daftar Pengiriman atau gunakan shortcut di dashboard. Isi formulir dengan detail pengirim, penerima, jenis barang, dan informasi lainnya. Sistem akan menghasilkan kode tracking otomatis.',
    category: 'Pengiriman'
  },
  {
    id: '3',
    question: 'Bagaimana cara assign kurir ke pengiriman?',
    answer: 'Buka detail pengiriman, klik tombol "Assign Kurir". Anda dapat memilih kurir secara manual atau menggunakan fitur Auto-Assign. Sistem akan mempertimbangkan lokasi dan beban kerja kurir.',
    category: 'Kurir'
  },
  {
    id: '4',
    question: 'Bagaimana cara melacak lokasi kurir?',
    answer: 'Navigasi ke menu "GPS Tracking" untuk melihat lokasi real-time semua kurir yang sedang aktif. Anda dapat melihat posisi, kecepatan, dan status online/offline kurir.',
    category: 'Tracking'
  },
  {
    id: '5',
    question: 'Bagaimana cara mengelola data pelanggan?',
    answer: 'Pergi ke menu "Pelanggan" untuk melihat, menambah, mengedit, atau menghapus data pelanggan. Anda juga dapat mengimpor data pelanggan dari file Excel.',
    category: 'Pelanggan'
  },
  {
    id: '6',
    question: 'Bagaimana cara membuat laporan?',
    answer: 'Gunakan menu "Laporan" untuk membuat berbagai laporan: laporan kurir, laporan bisnis, dll. Anda dapat memfilter berdasarkan tanggal, kurir, atau jenis barang.',
    category: 'Laporan'
  },
  {
    id: '7',
    question: 'Apa yang harus dilakukan jika ada masalah pengiriman?',
    answer: 'Buka menu "Masalah Pengiriman" untuk melihat dan menangani semua issue. Anda dapat melihat detail masalah, mengubah status, dan menambahkan resolusi.',
    category: 'Masalah'
  },
  {
    id: '8',
    question: 'Bagaimana cara mengubah pengaturan sistem?',
    answer: 'Pergi ke menu "Pengaturan" untuk mengubah pengaturan umum seperti nama aplikasi, harga dasar, komisi kurir, jam operasional, dan informasi kontak.',
    category: 'Pengaturan'
  },
  {
    id: '9',
    question: 'Bagaimana cara mengelola jenis barang?',
    answer: 'Gunakan menu "Jenis Barang" untuk menambah, mengedit, atau menghapus jenis barang. Anda dapat mengatur harga dasar, kategori, dan kendaraan yang diperbolehkan untuk setiap jenis.',
    category: 'Barang'
  },
  {
    id: '10',
    question: 'Bagaimana cara melihat performa kurir?',
    answer: 'Buka menu "Laporan Kurir" untuk melihat statistik performa kurir termasuk jumlah pengiriman, rating, dan pendapatan. Anda dapat membandingkan performa antar kurir.',
    category: 'Laporan'
  }
]

const helpCategories = [
  { 
    id: 'pengiriman', 
    icon: Package, 
    title: 'Pengiriman', 
    description: 'Kelola pengiriman barang',
    color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400',
    faqs: ['1', '2']
  },
  { 
    id: 'kurir', 
    icon: Truck, 
    title: 'Manajemen Kurir', 
    description: 'Kelola kurir dan penugasan',
    color: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400',
    faqs: ['3', '4']
  },
  { 
    id: 'pelanggan', 
    icon: Users, 
    title: 'Pelanggan', 
    description: 'Kelola data pelanggan',
    color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400',
    faqs: ['5']
  },
  { 
    id: 'laporan', 
    icon: BarChart3, 
    title: 'Laporan & Analitik', 
    description: 'Laporan dan statistik',
    color: 'bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400',
    faqs: ['6', '10']
  },
  { 
    id: 'masalah', 
    icon: AlertCircle, 
    title: 'Masalah Pengiriman', 
    description: 'Tangani masalah pengiriman',
    color: 'bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400',
    faqs: ['7']
  },
  { 
    id: 'pengaturan', 
    icon: Settings, 
    title: 'Pengaturan', 
    description: 'Konfigurasi sistem',
    color: 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400',
    faqs: ['8', '9']
  }
]

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedFAQ, setExpandedFAQ] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const filteredFAQs = faqs.filter(faq => {
    const matchesSearch = 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = !selectedCategory || faqs.some(f => f.id === faq.id && f.category.toLowerCase().includes(selectedCategory))
    return matchesSearch && matchesCategory
  })

  const toggleFAQ = (id: string) => {
    setExpandedFAQ(prev => prev === id ? null : id)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 p-6"
    >
      {/* Header */}
      <div>
        <motion.h1 
          initial={{ x: -20 }}
          animate={{ x: 0 }}
          className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
              to-purple-600 bg-clip-text text-transparent"
        >
          Pusat Bantuan Admin
        </motion.h1>
        <p className="text-gray-500 mt-1">
          Temukan jawaban dan panduan untuk mengelola sistem Kirim Cepat
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Cari bantuan..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 
            dark:border-gray-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 
            focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <a
          href="https://wa.me/6281234567890?text=Halo%20Kirim%20Cepat%2C%20saya%20butuh%20bantuan"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors cursor-pointer"
        >
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-xl flex items-center justify-center">
            <MessageCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">WhatsApp</p>
            <p className="text-sm text-gray-500">Chat dengan tim support</p>
          </div>
        </a>
        <a
          href="tel:+6281234567890"
          className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors cursor-pointer"
        >
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-xl flex items-center justify-center">
            <Phone className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Telepon</p>
            <p className="text-sm text-gray-500">Hubungi langsung</p>
          </div>
        </a>
        <a
          href="mailto:support@kirimcepat.com?subject=Bantuan%20Admin%20Kirim%20Cepat"
          className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-500 dark:hover:border-indigo-500 transition-colors cursor-pointer"
        >
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center">
            <Mail className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <p className="font-medium text-gray-900 dark:text-white">Email</p>
            <p className="text-sm text-gray-500">Kirim email support</p>
          </div>
        </a>
      </div>

      {/* Categories */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Kategori Bantuan</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {helpCategories.map((category) => {
            const Icon = category.icon
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(selectedCategory === category.id ? null : category.id)}
                className={`p-4 rounded-xl text-left transition-all ${
                  selectedCategory === category.id
                    ? 'bg-indigo-50 dark:bg-indigo-900/20 border-2 border-indigo-500'
                    : 'bg-gray-50 dark:bg-gray-700 border-2 border-transparent hover:border-indigo-300'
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
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            {selectedCategory 
              ? `FAQ - ${helpCategories.find(c => c.id === selectedCategory)?.title}` 
              : 'Pertanyaan Umum'}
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
                  className="w-full flex items-center justify-between p-4 md:p-6 text-left hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex-1 pr-4">
                    <p className="font-medium text-gray-900 dark:text-white">{faq.question}</p>
                    <span className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 inline-block">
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
                      <div className="px-4 md:px-6 pb-4">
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
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white">
        <h3 className="font-semibold text-lg mb-2">Masih Membutuhkan Bantuan?</h3>
        <p className="text-white/80 text-sm mb-4">
          Tim customer service kami siap membantu Anda 24/7
        </p>
        <button 
          onClick={() => window.open('https://wa.me/6281234567890?text=Halo%20Kirim%20Cepat%2C%20saya%20butuh%20bantuan', '_blank')}
          className="w-full md:w-auto py-3 px-6 bg-white text-indigo-600 rounded-xl font-medium flex items-center justify-center gap-2 hover:bg-gray-100 transition-colors"
        >
          <MessageCircle className="w-5 h-5" />
          Chat dengan CS
        </button>
      </div>
    </motion.div>
  )
}
