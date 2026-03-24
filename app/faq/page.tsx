'use client'

import { useState } from 'react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  HelpCircle,
  Search,
  ChevronDown,
  ChevronUp,
  Mail,
  MessageCircle,
  Phone,
  FileText,
  Package,
  Truck,
  DollarSign,
  Clock,
  MapPin,
  Users,
  Shield,
  CreditCard,
  AlertCircle,
  CheckCircle,
  Star,
  BookOpen,
  ExternalLink,
  ThumbsUp,
  ThumbsDown,
  Printer,
  Download,
  Share2,
  Copy,
  Check,
  Sparkles,
  Zap,
  Headphones,
  ArrowRight
} from 'lucide-react'

// Enhanced FAQ data with categories, detailed answers, and related links
const faqs = [
  {
    id: 1,
    question: 'Bagaimana cara melacak paket saya?',
    answer: 'Anda dapat melacak paket dengan mudah melalui beberapa cara:',
    details: [
      'Masukkan nomor resi di halaman tracking utama',
      'Gunakan kolom pencarian di beranda website',
      'Cek melalui aplikasi mobile KirimCepat',
      'Dapatkan notifikasi real-time via WhatsApp'
    ],
    category: 'tracking',
    tags: ['tracking', 'resi', 'lacak'],
    helpful: 234,
    notHelpful: 12,
    relatedLinks: [
      { text: 'Halaman Tracking', url: '/track' },
      { text: 'Download Aplikasi', url: '/app' }
    ],
    lastUpdated: '2024-01-15'
  },
  {
    id: 2,
    question: 'Berapa biaya pengiriman?',
    answer: 'Biaya pengiriman dihitung berdasarkan beberapa faktor:',
    details: [
      'Berat paket (minimal 1 kg)',
      'Dimensi paket (panjang x lebar x tinggi)',
      'Jarak dan tujuan pengiriman',
      'Jenis layanan (reguler, express, same day)'
    ],
    category: 'pricing',
    tags: ['biaya', 'harga', 'ongkir'],
    helpful: 456,
    notHelpful: 23,
    relatedLinks: [
      { text: 'Kalkulator Ongkir', url: '/price' },
      { text: 'Daftar Layanan', url: '/services' }
    ],
    lastUpdated: '2024-01-10'
  },
  {
    id: 3,
    question: 'Apakah saya bisa menjadi kurir KirimCepat?',
    answer: 'Ya, kami membuka kesempatan untuk bergabung sebagai mitra kurir. Persyaratan:',
    details: [
      'Memiliki kendaraan sendiri (motor/mobil)',
      'Memiliki smartphone Android',
      'Berusia minimal 18 tahun',
      'Memiliki SIM C (untuk motor) atau SIM A (untuk mobil)',
      'Bersedia mengikuti pelatihan'
    ],
    category: 'courier',
    tags: ['kurir', 'mitra', 'daftar', 'join'],
    helpful: 567,
    notHelpful: 34,
    relatedLinks: [
      { text: 'Daftar Kurir', url: '/register/courier' },
      { text: 'Syarat & Ketentuan', url: '/terms' }
    ],
    lastUpdated: '2024-01-05'
  },
  {
    id: 4,
    question: 'Bagaimana cara mengajukan keluhan?',
    answer: 'Kami menyediakan beberapa saluran untuk pengajuan keluhan:',
    details: [
      'Live Chat 24/7 di website dan aplikasi',
      'Email ke support@kirimcepat.com',
      'Telepon ke +62 21 1234 5678',
      'Form kontak di halaman Contact Us',
      'WhatsApp di +62 812 3456 7890'
    ],
    category: 'support',
    tags: ['keluhan', 'komplain', 'masalah'],
    helpful: 189,
    notHelpful: 15,
    relatedLinks: [
      { text: 'Hubungi Kami', url: '/contact' },
      { text: 'Pusat Bantuan', url: '/help' }
    ],
    lastUpdated: '2024-01-12'
  },
  {
    id: 5,
    question: 'Apakah ada minimum berat pengiriman?',
    answer: 'Tidak ada minimum berat untuk pengiriman. Ketentuan:',
    details: [
      'Mulai dari 1 kg (dihitung per kg)',
      'Untuk paket < 1 kg tetap dihitung 1 kg',
      'Untuk paket ringan namun besar, dihitung berdasarkan berat volumetrik',
      'Berat volumetrik = (P x L x T) / 6000'
    ],
    category: 'pricing',
    tags: ['berat', 'minimum', 'volumetrik'],
    helpful: 123,
    notHelpful: 8,
    relatedLinks: [
      { text: 'Cek Tarif', url: '/price' },
      { text: 'Panduan Packing', url: '/blog/packing-guide' }
    ],
    lastUpdated: '2024-01-08'
  },
  {
    id: 6,
    question: 'Berapa lama waktu pengiriman?',
    answer: 'Estimasi waktu pengiriman berdasarkan layanan:',
    details: [
      'Same Day: 3-6 jam (kota tertentu)',
      'Express: 1-2 hari kerja',
      'Reguler: 2-4 hari kerja',
      'Ekonomi: 3-7 hari kerja'
    ],
    category: 'delivery',
    tags: ['waktu', 'estimasi', 'lama'],
    helpful: 345,
    notHelpful: 21,
    relatedLinks: [
      { text: 'Layanan Pengiriman', url: '/services' },
      { text: 'Cek Tarif', url: '/price' }
    ],
    lastUpdated: '2024-01-14'
  },
  {
    id: 7,
    question: 'Apakah paket saya diasuransikan?',
    answer: 'Ya, setiap pengiriman dilindungi asuransi dasar. Kami juga menyediakan asuransi tambahan:',
    details: [
      'Asuransi dasar hingga Rp 5 juta',
      'Asuransi tambahan hingga Rp 100 juta',
      'Biaya asuransi 0.2% dari nilai barang',
      'Klaim mudah dengan dokumen lengkap'
    ],
    category: 'insurance',
    tags: ['asuransi', 'klaim', 'proteksi'],
    helpful: 234,
    notHelpful: 17,
    relatedLinks: [
      { text: 'Info Asuransi', url: '/insurance' },
      { text: 'Cara Klaim', url: '/claim' }
    ],
    lastUpdated: '2024-01-11'
  },
  {
    id: 8,
    question: 'Bagaimana cara membatalkan pengiriman?',
    answer: 'Pembatalan pengiriman dapat dilakukan dengan ketentuan:',
    details: [
      'Pembatalan sebelum paket dijemput: gratis',
      'Pembatalan setelah paket dijemput: dikenakan biaya 50%',
      'Pembatalan melalui aplikasi atau hubungi support',
      'Dana akan dikembalikan dalam 3-5 hari kerja'
    ],
    category: 'policy',
    tags: ['batal', 'cancel', 'refund'],
    helpful: 98,
    notHelpful: 7,
    relatedLinks: [
      { text: 'Kebijakan Pembatalan', url: '/policy' },
      { text: 'Refund', url: '/refund' }
    ],
    lastUpdated: '2024-01-09'
  }
]

// Categories with icons and counts
const categories = [
  { name: 'Semua', icon: HelpCircle, count: faqs.length },
  { name: 'Tracking', icon: Package, count: faqs.filter(f => f.category === 'tracking').length },
  { name: 'Pengiriman', icon: Truck, count: faqs.filter(f => f.category === 'delivery').length },
  { name: 'Biaya', icon: DollarSign, count: faqs.filter(f => f.category === 'pricing').length },
  { name: 'Kurir', icon: Users, count: faqs.filter(f => f.category === 'courier').length },
  { name: 'Support', icon: Headphones, count: faqs.filter(f => f.category === 'support').length },
  { name: 'Asuransi', icon: Shield, count: faqs.filter(f => f.category === 'insurance').length },
  { name: 'Kebijakan', icon: FileText, count: faqs.filter(f => f.category === 'policy').length }
]

// Popular search terms
const popularSearches = [
  'tracking', 'biaya', 'kurir', 'asuransi', 'waktu pengiriman', 'batal'
]

// Related resources
const resources = [
  {
    title: 'Panduan Pengiriman',
    description: 'Tips dan trik mengirim paket',
    icon: BookOpen,
    link: '/blog/shipping-guide'
  },
  {
    title: 'Kalkulator Ongkir',
    description: 'Hitung biaya pengiriman',
    icon: DollarSign,
    link: '/price'
  },
  {
    title: 'Pusat Bantuan',
    description: 'Bantuan lebih lanjut',
    icon: Headphones,
    link: '/help'
  }
]

export default function FaqPage() {
  const [openItems, setOpenItems] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [helpfulFeedback, setHelpfulFeedback] = useState({})
  const [copied, setCopied] = useState(false)

  const toggleItem = (id) => {
    setOpenItems(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    )
  }

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         faq.tags.some(tag => tag.includes(searchQuery.toLowerCase()))
    const matchesCategory = selectedCategory === 'Semua' || 
                           faq.category === selectedCategory.toLowerCase()
    return matchesSearch && matchesCategory
  })

  const handleHelpful = (id, type) => {
    setHelpfulFeedback(prev => ({
      ...prev,
      [id]: type
    }))
  }

  const copyPageLink = () => {
    navigator.clipboard.writeText(window.location.href)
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
            <HelpCircle className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Pusat Bantuan
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Frequently Asked{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Questions
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Temukan jawaban cepat untuk pertanyaan yang sering diajukan. 
            Jika tidak menemukan, tim kami siap membantu 24/7.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari pertanyaan, kata kunci, atau topik..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-800/40 backdrop-blur-sm border border-white/10 rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/50 transition-colors"
            />
          </div>

          {/* Popular Searches */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <span className="text-sm text-slate-400">Populer:</span>
            {popularSearches.map((term, index) => (
              <button
                key={index}
                onClick={() => setSearchQuery(term)}
                className="px-3 py-1 bg-white/5 rounded-lg text-sm text-slate-300 hover:bg-white/10 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Categories */}
      <section className="py-6 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category, index) => {
              const Icon = category.icon
              return (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`group px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                    selectedCategory === category.name
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {category.name}
                  <span className={`text-xs px-1.5 py-0.5 rounded ${
                    selectedCategory === category.name
                      ? 'bg-white/20'
                      : 'bg-white/10'
                  }`}>
                    {category.count}
                  </span>
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {/* FAQ List */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-slate-400 text-sm">
              Menampilkan <span className="text-white font-medium">{filteredFaqs.length}</span> pertanyaan
            </p>
            <button
              onClick={copyPageLink}
              className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Link disalin!
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Bagikan halaman ini
                </>
              )}
            </button>
          </div>

          {/* FAQ Items */}
          <div className="space-y-4">
            {filteredFaqs.map((faq, index) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden">
                  {/* Question Header */}
                  <div
                    className="p-6 cursor-pointer hover:bg-white/5 transition-colors"
                    onClick={() => toggleItem(faq.id)}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <h3 className="text-white font-semibold text-lg group-hover:text-cyan-400 transition-colors">
                          {faq.question}
                        </h3>
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs px-2 py-1 bg-white/5 rounded-full text-slate-400">
                            {faq.category}
                          </span>
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            Diperbarui: {faq.lastUpdated}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">
                          {faq.helpful} membantu
                        </span>
                        {openItems.includes(faq.id) ? (
                          <ChevronUp className="w-5 h-5 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-slate-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Answer Details */}
                  <AnimatePresence>
                    {openItems.includes(faq.id) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="border-t border-white/5"
                      >
                        <div className="p-6 space-y-4">
                          <p className="text-slate-300">{faq.answer}</p>
                          
                          <ul className="space-y-2">
                            {faq.details.map((detail, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-slate-400">
                                <CheckCircle className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>

                          {/* Tags */}
                          <div className="flex flex-wrap gap-2">
                            {faq.tags.map((tag, i) => (
                              <button
                                key={i}
                                onClick={() => setSearchQuery(tag)}
                                className="px-2 py-1 bg-white/5 rounded-lg text-xs text-slate-400 hover:bg-white/10 transition-colors"
                              >
                                #{tag}
                              </button>
                            ))}
                          </div>

                          {/* Related Links */}
                          {faq.relatedLinks && (
                            <div className="pt-4 border-t border-white/5">
                              <h4 className="text-sm font-medium text-white mb-2">Link Terkait:</h4>
                              <div className="flex flex-wrap gap-3">
                                {faq.relatedLinks.map((link, i) => (
                                  <Link
                                    key={i}
                                    href={link.url}
                                    className="text-sm text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
                                  >
                                    {link.text}
                                    <ExternalLink className="w-3 h-3" />
                                  </Link>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Helpful Feedback */}
                          <div className="pt-4 border-t border-white/5 flex items-center gap-4">
                            <span className="text-sm text-slate-400">Apakah jawaban ini membantu?</span>
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleHelpful(faq.id, 'yes')}
                                className={`p-2 rounded-lg transition-colors ${
                                  helpfulFeedback[faq.id] === 'yes'
                                    ? 'bg-green-500/20 text-green-400'
                                    : 'bg-white/5 text-slate-400 hover:bg-white/10'
                                }`}
                              >
                                <ThumbsUp className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleHelpful(faq.id, 'no')}
                                className={`p-2 rounded-lg transition-colors ${
                                  helpfulFeedback[faq.id] === 'no'
                                    ? 'bg-red-500/20 text-red-400'
                                    : 'bg-white/5 text-slate-400 hover:bg-white/10'
                                }`}
                              >
                                <ThumbsDown className="w-4 h-4" />
                              </button>
                            </div>
                            <span className="text-xs text-slate-500">
                              {faq.helpful} orang merasa terbantu
                            </span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>

          {/* No Results */}
          {filteredFaqs.length === 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <AlertCircle className="w-16 h-16 text-slate-600 mx-auto mb-4" />
              <h3 className="text-xl text-white mb-2">Tidak menemukan yang dicari</h3>
              <p className="text-slate-400 mb-6">Coba kata kunci lain atau hubungi tim support kami</p>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl"
              >
                <Headphones className="w-4 h-4" />
                Hubungi Support
              </Link>
            </motion.div>
          )}
        </div>
      </section>

      {/* Related Resources */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Sumber Daya Lainnya</h2>
            <p className="text-slate-400">Informasi dan tools yang mungkin membantu Anda</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {resources.map((resource, index) => {
              const Icon = resource.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Link
                    href={resource.link}
                    className="group block p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300"
                  >
                    <div className="inline-flex p-3 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-xl mb-4">
                      <Icon className="w-6 h-6 text-cyan-400" />
                    </div>
                    <h3 className="text-white font-semibold mb-2 group-hover:text-cyan-400 transition-colors">
                      {resource.title}
                    </h3>
                    <p className="text-slate-400 text-sm mb-4">{resource.description}</p>
                    <span className="text-cyan-400 text-sm group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">
                      Pelajari <ArrowRight className="w-3 h-3" />
                    </span>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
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
              <div className="flex flex-col items-center">
                <div className="inline-flex p-4 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl mb-6">
                  <Headphones className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-white mb-4">Masih Ada Pertanyaan?</h2>
                <p className="text-lg text-slate-300 mb-8">
                  Tim support kami siap membantu Anda 24/7 melalui berbagai saluran
                </p>
                
                <div className="flex flex-wrap gap-4 justify-center">
                  <Link
                    href="/contact"
                    className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    Hubungi Kami
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  
                  <Link
                    href="https://wa.me/6281212345678"
                    className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp
                  </Link>
                  
                  <Link
                    href="tel:+622112345678"
                    className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    Telepon
                  </Link>
                </div>

                {/* Quick Stats */}
                <div className="mt-8 pt-8 border-t border-white/10 grid grid-cols-3 gap-8 w-full">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white mb-1">&lt; 5 menit</div>
                    <div className="text-xs text-slate-400">Waktu Respon</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white mb-1">24/7</div>
                    <div className="text-xs text-slate-400">Layanan</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-white mb-1">98%</div>
                    <div className="text-xs text-slate-400">Kepuasan</div>
                  </div>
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