'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { 
  Zap,
  Shield,
  Smartphone,
  Brain,
  BarChart3,
  Globe2,
  MapPin,
  Bell,
  Package,
  Rocket,
  Sparkles,
  ChevronRight,
  CheckCircle,
  Star,
  Users,
  Clock,
  TrendingUp,
  ArrowRight,
  Play,
  Download,
  MessageCircle,
  Mail,
  Phone,
  Layout,
  Gauge,
  Network,
  Database,
  Cloud,
  Lock,
  Eye,
  Bot,
  Cpu,
  Boxes,
  Radar,
  Webhook,
  Workflow,
  FileJson,
  Layers,
  Cable,
  Satellite,
  Wifi,
  Radio,
  Navigation,
  Compass
} from 'lucide-react'

// Enhanced features with more details
const features = [
  {
    icon: Navigation,
    title: 'Smart Routing AI',
    desc: 'Optimasi rute pengiriman dengan kecerdasan buatan untuk efisiensi maksimal.',
    fullDesc: 'Algoritma AI kami menganalisis ribuan variabel secara real-time termasuk kondisi lalu lintas, cuaca, dan pola pengiriman untuk menentukan rute tercepat dan paling efisien.',
    gradient: 'from-amber-500 to-orange-500',
    category: 'ai',
    benefits: [
      'Efisiensi bahan bakar hingga 30%',
      'Waktu pengiriman lebih cepat 40%',
      'Optimasi multi-drop dalam satu rute'
    ],
    metrics: [
      { label: 'Efisiensi Rute', value: '40%' },
      { label: 'Penghematan Waktu', value: '35%' },
      { label: 'Akurasi ETA', value: '98%' }
    ],
    image: '/features/smart-routing.jpg',
    demo: true,
    comingSoon: false
  },
  {
    icon: Lock,
    title: 'Blockchain Security',
    desc: 'Keamanan data terenkripsi dengan teknologi blockchain untuk transparansi penuh.',
    fullDesc: 'Setiap transaksi dan pergerakan paket dicatat dalam ledger terdistribusi yang tidak dapat diubah, memastikan transparansi dan keamanan data end-to-end.',
    gradient: 'from-blue-500 to-cyan-500',
    category: 'security',
    benefits: [
      'Data terenkripsi end-to-end',
      'Audit trail lengkap & immutable',
      'Verifikasi multi-layer'
    ],
    metrics: [
      { label: 'Keamanan Data', value: '256-bit' },
      { label: 'Uptime', value: '99.99%' },
      { label: 'Sertifikasi', value: 'ISO 27001' }
    ],
    image: '/features/blockchain.jpg',
    demo: false,
    comingSoon: false
  },
  {
    icon: Smartphone,
    title: 'Mobile-First Platform',
    desc: 'Akses penuh melalui web dan mobile app untuk kemudahan pengelolaan pengiriman.',
    fullDesc: 'Platform yang dioptimalkan untuk mobile dengan semua fitur yang tersedia di genggaman Anda. Tersedia untuk iOS dan Android dengan sinkronasi real-time.',
    gradient: 'from-purple-500 to-pink-500',
    category: 'mobile',
    benefits: [
      'Aplikasi iOS & Android',
      'Sinkronasi real-time',
      'Mode offline tersedia'
    ],
    metrics: [
      { label: 'Download', value: '500K+' },
      { label: 'Rating', value: '4.8★' },
      { label: 'Aktif Harian', value: '50K+' }
    ],
    image: '/features/mobile.jpg',
    demo: true,
    comingSoon: false
  },
  {
    icon: Brain,
    title: 'AI Predictions',
    desc: 'Prediksi waktu pengiriman akurat berbasis machine learning.',
    fullDesc: 'Model machine learning kami mempelajari jutaan data historis untuk memprediksi waktu pengiriman dengan akurasi tinggi, termasuk prediksi potensi keterlambatan.',
    gradient: 'from-green-500 to-emerald-500',
    category: 'ai',
    benefits: [
      'Akurasi prediksi 95%',
      'Deteksi anomali real-time',
      'Rekomendasi rute alternatif'
    ],
    metrics: [
      { label: 'Akurasi Prediksi', value: '95%' },
      { label: 'Data Points', value: '10M+' },
      { label: 'Response Time', value: '<100ms' }
    ],
    image: '/features/ai.jpg',
    demo: true,
    comingSoon: false
  },
  {
    icon: BarChart3,
    title: 'Advanced Analytics',
    desc: 'Dashboard analitik real-time untuk pengambilan keputusan yang lebih baik.',
    fullDesc: 'Visualisasi data interaktif dengan metrik kunci seperti performa pengiriman, biaya operasional, dan kepuasan pelanggan. Ekspor laporan dalam berbagai format.',
    gradient: 'from-red-500 to-rose-500',
    category: 'analytics',
    benefits: [
      'Dashboard kustomisasi',
      'Laporan otomatis harian/mingguan',
      'Export ke Excel/PDF'
    ],
    metrics: [
      { label: 'Metrik Real-time', value: '50+' },
      { label: 'Report Types', value: '20+' },
      { label: 'Data Retention', value: '2 tahun' }
    ],
    image: '/features/analytics.jpg',
    demo: true,
    comingSoon: false
  },
  {
    icon: Globe2,
    title: 'Global Coverage',
    desc: 'Jaringan pengiriman nasional dan internasional yang luas.',
    fullDesc: 'Terhubung dengan lebih dari 200 partner logistik di seluruh dunia untuk pengiriman internasional yang mudah dan terjangkau. Coverage mencakup 50 kota di Indonesia dan 100 negara.',
    gradient: 'from-indigo-500 to-blue-500',
    category: 'coverage',
    benefits: [
      'Coverage 50+ kota di Indonesia',
      '100+ negara tujuan',
      '200+ partner logistik'
    ],
    metrics: [
      { label: 'Kota Indonesia', value: '50+' },
      { label: 'Negara', value: '100+' },
      { label: 'Partner', value: '200+' }
    ],
    image: '/features/global.jpg',
    demo: false,
    comingSoon: false
  },
  {
    icon: MapPin,
    title: 'Real-time GPS Tracking',
    desc: 'Pantau lokasi kurir dan paket secara real-time dengan GPS tracking.',
    fullDesc: 'Tracking presisi dengan update lokasi setiap 5 detik. Lihat posisi kurir di peta interaktif dan dapatkan estimasi waktu kedatangan yang akurat.',
    gradient: 'from-teal-500 to-cyan-500',
    category: 'tracking',
    benefits: [
      'Update lokasi real-time',
      'History perjalanan',
      'Geofencing alerts'
    ],
    metrics: [
      { label: 'Update Rate', value: '5 detik' },
      { label: 'Akurasi GPS', value: '3 meter' },
      { label: 'Battery Efficient', value: '40%' }
    ],
    image: '/features/gps.jpg',
    demo: true,
    comingSoon: false
  },
  {
    icon: Bell,
    title: 'Smart Notifications',
    desc: 'Notifikasi otomatis via WhatsApp, Email, dan Push Notification.',
    fullDesc: 'Sistem notifikasi multi-channel yang dapat dikustomisasi. Kirim update status pengiriman, promosi, atau reminder otomatis ke pelanggan melalui channel pilihan mereka.',
    gradient: 'from-violet-500 to-purple-500',
    category: 'communication',
    benefits: [
      'Multi-channel support',
      'Template kustom',
      'Scheduling otomatis'
    ],
    metrics: [
      { label: 'Channel', value: '6+' },
      { label: 'Delivery Rate', value: '99%' },
      { label: 'Open Rate', value: '85%' }
    ],
    image: '/features/notifications.jpg',
    demo: false,
    comingSoon: false
  },
  {
    icon: Package,
    title: 'Inventory Management',
    desc: 'Kelola inventaris barang dengan sistem yang terintegrasi.',
    fullDesc: 'Sistem manajemen inventaris lengkap dengan tracking stok real-time, auto reorder, dan integrasi dengan marketplace. Kelola multiple warehouse dalam satu dashboard.',
    gradient: 'from-slate-500 to-zinc-500',
    category: 'inventory',
    benefits: [
      'Multi-warehouse support',
      'Auto reorder point',
      'Integrasi marketplace'
    ],
    metrics: [
      { label: 'SKU Management', value: 'Unlimited' },
      { label: 'Warehouse', value: 'Multi' },
      { label: 'Update Rate', value: 'Real-time' }
    ],
    image: '/features/inventory.jpg',
    demo: true,
    comingSoon: false
  }
]

// Categories for filtering
const categories = [
  { name: 'Semua Fitur', value: 'all', icon: Layout },
  { name: 'AI & Machine Learning', value: 'ai', icon: Brain },
  { name: 'Keamanan', value: 'security', icon: Shield },
  { name: 'Mobile', value: 'mobile', icon: Smartphone },
  { name: 'Analytics', value: 'analytics', icon: BarChart3 },
  { name: 'Coverage', value: 'coverage', icon: Globe2 },
  { name: 'Tracking', value: 'tracking', icon: MapPin },
  { name: 'Komunikasi', value: 'communication', icon: Bell },
  { name: 'Inventory', value: 'inventory', icon: Package }
]

// Stats overview
const overviewStats = [
  { label: 'Total Fitur', value: '50+', icon: Layers },
  { label: 'Integrasi', value: '100+', icon: Cable },
  { label: 'Pengguna Aktif', value: '10K+', icon: Users },
  { label: 'Uptime', value: '99.99%', icon: Gauge }
]

// Feature comparison
const comparisonData = [
  { feature: 'Smart Routing', basic: true, pro: true, enterprise: true },
  { feature: 'AI Predictions', basic: false, pro: true, enterprise: true },
  { feature: 'Blockchain Security', basic: false, pro: false, enterprise: true },
  { feature: 'Advanced Analytics', basic: false, pro: true, enterprise: true },
  { feature: 'API Access', basic: false, pro: true, enterprise: true },
  { feature: 'Priority Support', basic: false, pro: false, enterprise: true }
]

export default function FeaturesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedFeature, setSelectedFeature] = useState(null)
  const [viewMode, setViewMode] = useState('grid') // grid or list
  const [showComparison, setShowComparison] = useState(false)

  const filteredFeatures = features.filter(feature => 
    selectedCategory === 'all' || feature.category === selectedCategory
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <Header />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-5xl mx-auto text-center relative z-10"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-white/10 mb-8"
          >
            <Rocket className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Teknologi Mutakhir untuk Logistik Modern
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Fitur{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Unggulan
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-3xl mx-auto">
            Platform pengiriman all-in-one dengan teknologi terkini. 
            Dari AI routing hingga blockchain security, semua dalam satu platform terintegrasi.
          </p>

          {/* Overview Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto mt-12">
            {overviewStats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="bg-white/5 rounded-2xl p-4 backdrop-blur-sm border border-white/5"
                >
                  <Icon className="w-5 h-5 text-cyan-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-slate-400">{stat.label}</div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </section>

      {/* Category Filter */}
      <section className="py-6 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category, index) => {
              const Icon = category.icon
              return (
                <motion.button
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedCategory(category.value)}
                  className={`group px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                    selectedCategory === category.value
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {category.name}
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {/* View Toggle */}
      <section className="py-4 px-6">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <p className="text-slate-400">
            Menampilkan <span className="text-white font-medium">{filteredFeatures.length}</span> fitur
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white' 
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              <Layout className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'list' 
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white' 
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              <Layers className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Features Grid/List */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className={`grid ${
            viewMode === 'grid' 
              ? 'md:grid-cols-2 lg:grid-cols-3' 
              : 'grid-cols-1'
          } gap-8`}>
            {filteredFeatures.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  viewport={{ once: true }}
                  className="group relative"
                  onClick={() => setSelectedFeature(feature)}
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className={`relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden group-hover:border-white/10 transition-all duration-300 ${
                    viewMode === 'list' ? 'flex' : ''
                  }`}>
                    {viewMode === 'grid' ? (
                      <div className="p-6">
                        <div className={`inline-flex p-3 bg-gradient-to-r ${feature.gradient} rounded-xl mb-4`}>
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex items-center gap-2 mb-3">
                          <h3 className="text-white font-bold text-xl group-hover:text-cyan-400 transition-colors">
                            {feature.title}
                          </h3>
                          {feature.comingSoon && (
                            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-xs font-medium">
                              Coming Soon
                            </span>
                          )}
                        </div>
                        <p className="text-slate-400 mb-4 line-clamp-2">{feature.desc}</p>
                        
                        {/* Metrics Preview */}
                        <div className="grid grid-cols-3 gap-2 mb-4">
                          {feature.metrics.slice(0, 2).map((metric, i) => (
                            <div key={i} className="text-center">
                              <div className="text-sm font-bold text-white">{metric.value}</div>
                              <div className="text-xs text-slate-500 truncate">{metric.label}</div>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-slate-500 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-green-400" />
                            Tersedia
                          </span>
                          <button className="text-cyan-400 text-sm flex items-center gap-1 group-hover:gap-2 transition-all">
                            Detail <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className={`w-48 p-6 bg-gradient-to-br ${feature.gradient} flex items-center justify-center`}>
                          <Icon className="w-16 h-16 text-white" />
                        </div>
                        <div className="flex-1 p-6">
                          <div className="flex items-center gap-2 mb-3">
                            <h3 className="text-white font-bold text-xl">{feature.title}</h3>
                            {feature.demo && (
                              <span className="px-2 py-1 bg-blue-500/20 text-blue-400 rounded-lg text-xs font-medium">
                                Demo Tersedia
                              </span>
                            )}
                          </div>
                          <p className="text-slate-400 mb-4">{feature.fullDesc}</p>
                          
                          <div className="grid grid-cols-3 gap-4 mb-4">
                            {feature.benefits.map((benefit, i) => (
                              <div key={i} className="flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-cyan-400 mt-0.5 flex-shrink-0" />
                                <span className="text-xs text-slate-300">{benefit}</span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center gap-4">
                            <button className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all flex items-center gap-2">
                              <Play className="w-3 h-3" />
                              Coba Demo
                            </button>
                            <button className="text-cyan-400 text-sm flex items-center gap-1">
                              Pelajari <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Perbandingan Fitur</h2>
            <p className="text-slate-400 text-lg">Pilih paket yang sesuai dengan kebutuhan bisnis Anda</p>
          </motion.div>

          <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="p-6 text-left text-white font-semibold">Fitur</th>
                  <th className="p-6 text-center text-white font-semibold">Basic</th>
                  <th className="p-6 text-center text-white font-semibold bg-gradient-to-r from-blue-500/20 to-cyan-400/20">Pro</th>
                  <th className="p-6 text-center text-white font-semibold">Enterprise</th>
                </tr>
              </thead>
              <tbody>
                {comparisonData.map((item, index) => (
                  <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-6 text-slate-300">{item.feature}</td>
                    <td className="p-6 text-center">
                      {item.basic ? (
                        <CheckCircle className="w-5 h-5 text-green-400 mx-auto" />
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-6 text-center">
                      {item.pro ? (
                        <CheckCircle className="w-5 h-5 text-green-400 mx-auto" />
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                    <td className="p-6 text-center">
                      {item.enterprise ? (
                        <CheckCircle className="w-5 h-5 text-green-400 mx-auto" />
                      ) : (
                        <span className="text-slate-600">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-center gap-4 mt-8">
            <Link
              href="/pricing"
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium hover:shadow-lg transition-all"
            >
              Lihat Semua Paket
            </Link>
            <button
              onClick={() => setShowComparison(!showComparison)}
              className="px-6 py-3 bg-white/5 border border-white/20 text-white rounded-xl font-medium hover:bg-white/10 transition-all"
            >
              Download PDF Comparison
            </button>
          </div>
        </div>
      </section>

      {/* Integration Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Integrasi Mudah</h2>
            <p className="text-slate-400 text-lg">Terhubung dengan tools favorit Anda</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'Shopify', icon: '🛍️' },
              { name: 'WooCommerce', icon: '🎯' },
              { name: 'Tokopedia', icon: '🛒' },
              { name: 'Shopee', icon: '📦' },
              { name: 'Lazada', icon: '🚀' },
              { name: 'Blibli', icon: '💙' },
              { name: 'Bukalapak', icon: '📱' },
              { name: 'Custom API', icon: '🔌' }
            ].map((integration, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                viewport={{ once: true }}
                className="group p-6 bg-slate-800/40 backdrop-blur-sm rounded-xl border border-white/5 text-center hover:border-white/10 transition-all duration-300"
              >
                <div className="text-3xl mb-3 group-hover:scale-110 transition-transform">
                  {integration.icon}
                </div>
                <div className="text-white font-medium text-sm">{integration.name}</div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              href="/integrations"
              className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Lihat Semua Integrasi <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* API Section */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="inline-flex p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl mb-6">
                <FileJson className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-4">API First Platform</h2>
              <p className="text-slate-400 mb-6">
                Integrasikan KirimCepat dengan sistem Anda melalui REST API yang lengkap dan dokumentasi yang jelas.
              </p>
              <ul className="space-y-3 mb-6">
                {[
                  'Dokumentasi API lengkap dengan contoh kode',
                  'Webhook untuk notifikasi real-time',
                  'Rate limiting hingga 1000 request/menit',
                  'SDK untuk berbagai bahasa pemrograman'
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-cyan-400 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-300 text-sm">{item}</span>
                  </li>
                ))}
              </ul>
              <div className="flex gap-4">
                <Link
                  href="/api-docs"
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  Baca Dokumentasi
                </Link>
                <Link
                  href="/api-playground"
                  className="px-6 py-3 bg-white/5 border border-white/20 text-white rounded-xl font-medium hover:bg-white/10 transition-all"
                >
                  Coba API Playground
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 rounded-2xl p-6 border border-white/5"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <div className="w-3 h-3 bg-yellow-500 rounded-full" />
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="text-xs text-slate-500 ml-2">API Example</span>
              </div>
              <pre className="text-xs text-green-400 overflow-x-auto">
                <code>{`// Contoh request API
fetch('https://api.kirimcepat.com/v1/deliveries', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    pickup_address: "Jl. Sudirman No.1",
    delivery_address: "Jl. Thamrin No.2",
    package_weight: 2.5
  })
})
.then(res => res.json())
.then(data => console.log(data));`}</code>
              </pre>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Apa Kata Mereka</h2>
            <p className="text-slate-400 text-lg">Dari bisnis yang telah menggunakan fitur KirimCepat</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: 'PT Maju Jaya',
                role: 'E-commerce',
                text: 'Smart Routing membantu menghemat 40% biaya operasional kami.',
                rating: 5
              },
              {
                name: 'UD Sumber Rejeki',
                role: 'UMKM',
                text: 'Real-time tracking membuat pelanggan kami semakin puas.',
                rating: 5
              },
              {
                name: 'CV Karya Mandiri',
                role: 'Distributor',
                text: 'Integrasi dengan marketplace sangat mudah dan seamless.',
                rating: 5
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-300 mb-4">"{testimonial.text}"</p>
                <div>
                  <p className="text-white font-medium">{testimonial.name}</p>
                  <p className="text-slate-400 text-sm">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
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
              <h2 className="text-3xl font-bold text-white mb-4">
                Siap Menggunakan Fitur Lengkap?
              </h2>
              <p className="text-lg text-slate-300 mb-8">
                Mulai transformasi bisnis logistik Anda dengan teknologi terkini
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link
                  href="/register"
                  className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
                >
                  <Rocket className="w-4 h-4" />
                  Mulai Sekarang
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/contact"
                  className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Hubungi Sales
                </Link>
              </div>

              {/* Contact Options */}
              <div className="mt-8 pt-8 border-t border-white/10 flex flex-wrap justify-center gap-6">
                <a href="tel:+622112345678" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                  <Phone className="w-4 h-4" />
                  +62 21 1234 5678
                </a>
                <a href="mailto:sales@kirimcepat.com" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                  <Mail className="w-4 h-4" />
                  sales@kirimcepat.com
                </a>
                <a href="#" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  Live Chat
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}