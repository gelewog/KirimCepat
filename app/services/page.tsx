'use client'

import Link from 'next/link'
import { 
  ArrowLeft, 
  Package, 
  Truck, 
  Clock, 
  Shield, 
  MapPin, 
  RefreshCw, 
  Star, 
  Zap, 
  Box, 
  Plane, 
  Ship, 
  Bike, 
  Phone, 
  Mail, 
  CheckCircle,
  TrendingUp,
  Award,
  Users,
  Globe,
  Headphones,
  CreditCard,
  Calendar,
  ChevronRight,
  Sparkles,
  Rocket,
  Briefcase,
  Home,
  Building,
  Wallet,
  Percent,
  Timer,
  Scale,
  Weight,
  Ruler,
  Boxes,
  Heart,
  ThumbsUp,
  FileText,
  Search,
  Filter,
  Download,
  Printer,
  Share2,
  Bookmark,
  Info,
  AlertCircle,
  HelpCircle,
  MessageCircle
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { useState } from 'react'

export default function ServicesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedService, setSelectedService] = useState(null)
  const [showComparison, setShowComparison] = useState(false)

  const categories = [
    { id: 'all', name: 'Semua Layanan', icon: Package, count: 12 },
    { id: 'domestic', name: 'Domestik', icon: Home, count: 6 },
    { id: 'international', name: 'Internasional', icon: Globe, count: 4 },
    { id: 'special', name: 'Layanan Khusus', icon: Star, count: 2 }
  ]

  const services = [
    {
      id: 1,
      icon: Bike,
      title: 'Same Day Delivery',
      description: 'Pengiriman dalam hari yang sama untuk area metropolitan',
      longDescription: 'Layanan tercepat kami untuk dokumen dan paket urgent dalam kota. Dijamin sampai hari yang sama.',
      features: [
        'Diambil maksimal pukul 12:00 siang',
        'Sampai tujuan sebelum pukul 20:00',
        'Tracking real-time per 30 menit',
        'Prioritas handling di cabang',
        'Notifikasi setiap checkpoint'
      ],
      benefits: [
        'Ideal untuk dokumen legal urgent',
        'Cocok untuk pengiriman medis',
        'Garansi tepat waktu 99%'
      ],
      pricing: {
        start: 'Rp 25.000',
        perKg: 'Rp 5.000/kg',
        minWeight: '1 kg'
      },
      deliveryTime: '3-8 jam',
      coverage: 'Jabodetabek, Surabaya, Bandung, Medan, Makassar',
      color: 'from-green-500 to-emerald-400',
      bgColor: 'bg-green-500/20',
      iconColor: 'text-green-400',
      borderColor: 'border-green-500/20',
      category: 'domestic',
      popular: true,
      stats: {
        success: '99.2%',
        delivery: '3-8 jam',
        tracking: 'Real-time'
      }
    },
    {
      id: 2,
      icon: Truck,
      title: 'Regular Delivery',
      description: 'Layanan standar dengan harga terjangkau untuk semua kota',
      longDescription: 'Layanan reguler andalan untuk pengiriman sehari-hari dengan harga ekonomis.',
      features: [
        'Estimasi 2-4 hari kerja',
        'Tracking real-time per 6 jam',
        'Asuransi dasar termasuk',
        'Gratis pick-up untuk area tertentu',
        'Notifikasi status via SMS/Email'
      ],
      benefits: [
        'Paling ekonomis untuk pengiriman rutin',
        'Jangkauan seluruh Indonesia',
        'Fleksibel untuk berbagai jenis barang'
      ],
      pricing: {
        start: 'Rp 15.000',
        perKg: 'Rp 3.000/kg',
        minWeight: '0.5 kg'
      },
      deliveryTime: '2-4 hari',
      coverage: 'Seluruh Indonesia (500+ kota)',
      color: 'from-blue-500 to-cyan-400',
      bgColor: 'bg-blue-500/20',
      iconColor: 'text-blue-400',
      borderColor: 'border-blue-500/20',
      category: 'domestic',
      popular: false,
      stats: {
        success: '98.5%',
        delivery: '2-4 hari',
        tracking: '6 jam'
      }
    },
    {
      id: 3,
      icon: Plane,
      title: 'Express Air Freight',
      description: 'Pengiriman via udara untuk kecepatan maksimal antar pulau',
      longDescription: 'Layanan prioritas via udara untuk pengiriman antar pulau yang membutuhkan kecepatan.',
      features: [
        'Sampai tujuan dalam 24 jam',
        'Priority handling di bandara',
        'Tracking real-time per 2 jam',
        'Asuransi premium termasuk',
        'Customs clearance assistance'
      ],
      benefits: [
        'Tercepat antar pulau',
        'Handling khusus untuk barang fragile',
        'Dokumen perjalanan lengkap'
      ],
      pricing: {
        start: 'Rp 75.000',
        perKg: 'Rp 15.000/kg',
        minWeight: '5 kg'
      },
      deliveryTime: '1-2 hari',
      coverage: '15 kota besar antar pulau',
      color: 'from-purple-500 to-pink-400',
      bgColor: 'bg-purple-500/20',
      iconColor: 'text-purple-400',
      borderColor: 'border-purple-500/20',
      category: 'domestic',
      popular: true,
      stats: {
        success: '97.8%',
        delivery: '1-2 hari',
        tracking: '2 jam'
      }
    },
    {
      id: 4,
      icon: Ship,
      title: 'Sea Freight',
      description: 'Pengiriman dalam jumlah besar via laut untuk kargo berat',
      longDescription: 'Solusi ekonomis untuk pengiriman dalam jumlah besar antar pulau via laut.',
      features: [
        'Kapasitas hingga 20 ton',
        'Estimasi 5-14 hari',
        'Container FCL/LCL tersedia',
        'Door to door service',
        'Dokumen ekspor/impor lengkap'
      ],
      benefits: [
        'Paling ekonomis untuk kargo besar',
        'Cocok untuk pengiriman komersial',
        'Fleksibel volume dan berat'
      ],
      pricing: {
        start: 'Rp 500.000',
        perKg: 'Rp 2.000/kg',
        minWeight: '100 kg'
      },
      deliveryTime: '5-14 hari',
      coverage: '30+ pelabuhan utama Indonesia',
      color: 'from-cyan-500 to-blue-400',
      bgColor: 'bg-cyan-500/20',
      iconColor: 'text-cyan-400',
      borderColor: 'border-cyan-500/20',
      category: 'domestic',
      popular: false,
      stats: {
        success: '96.5%',
        delivery: '5-14 hari',
        tracking: '24 jam'
      }
    },
    {
      id: 5,
      icon: Package,
      title: 'COD (Cash on Delivery)',
      description: 'Pembayaran saat paket diterima untuk keamanan transaksi',
      longDescription: 'Layanan pembayaran di tempat untuk kemudahan dan keamanan transaksi online.',
      features: [
        'Bayar tunai atau transfer saat terima',
        'Pencairan dana H+1 setelah sukses',
        'Biaya COD 2.5% dari nilai barang',
        'Max nilai COD Rp 10 juta',
        'Verifikasi penerima wajib'
      ],
      benefits: [
        'Meningkatkan kepercayaan pembeli',
        'Minimal risiko penipuan',
        'Cocok untuk UMKM online'
      ],
      pricing: {
        fee: '2.5% dari nilai barang',
        max: 'Rp 10.000.000',
        min: 'Rp 50.000'
      },
      deliveryTime: 'Sesuai layanan',
      coverage: '150+ kota',
      color: 'from-yellow-500 to-orange-400',
      bgColor: 'bg-yellow-500/20',
      iconColor: 'text-yellow-400',
      borderColor: 'border-yellow-500/20',
      category: 'special',
      popular: true,
      stats: {
        success: '99.5%',
        maxValue: 'Rp 10 juta',
        fee: '2.5%'
      }
    },
    {
      id: 6,
      icon: Shield,
      title: 'Insured Shipping',
      description: 'Pengiriman dengan perlindungan asuransi komprehensif',
      longDescription: 'Perlindungan maksimal untuk barang berharga dengan proses klaim mudah.',
      features: [
        'Coverage hingga Rp 100 juta',
        'Klaim online 24 jam',
        'Proses klaim maksimal 3 hari',
        'Surveyor independen',
        'All-risk coverage optional'
      ],
      benefits: [
        'Tenang untuk barang berharga',
        'Proses klaim cepat',
        'Premi kompetitif'
      ],
      pricing: {
        start: '0.5% dari nilai barang',
        max: 'Rp 100.000.000',
        min: 'Rp 5.000'
      },
      deliveryTime: 'Sesuai layanan',
      coverage: 'Nasional & Internasional',
      color: 'from-red-500 to-pink-400',
      bgColor: 'bg-red-500/20',
      iconColor: 'text-red-400',
      borderColor: 'border-red-500/20',
      category: 'special',
      popular: false,
      stats: {
        success: '98%',
        maxCoverage: 'Rp 100 jt',
        claimTime: '3 hari'
      }
    },
    {
      id: 7,
      icon: Globe,
      title: 'International Express',
      description: 'Pengiriman cepat ke seluruh dunia via partner global',
      longDescription: 'Layanan internasional dengan jaringan partner terpercaya di 200+ negara.',
      features: [
        'Door to door worldwide',
        'Customs clearance included',
        'Tracking international',
        'Dokumen ekspor lengkap',
        'Garansi waktu kirim'
      ],
      benefits: [
        'Jaringan global terpercaya',
        'Urus dokumen ekspor',
        'Rate kompetitif'
      ],
      pricing: {
        start: 'Rp 250.000',
        perKg: 'Mulai Rp 50.000/kg',
        zone: 'Zona Asia/Internasional'
      },
      deliveryTime: '2-7 hari kerja',
      coverage: '200+ negara',
      color: 'from-indigo-500 to-purple-400',
      bgColor: 'bg-indigo-500/20',
      iconColor: 'text-indigo-400',
      borderColor: 'border-indigo-500/20',
      category: 'international',
      popular: true,
      stats: {
        success: '94.5%',
        countries: '200+',
        tracking: 'Real-time'
      }
    },
    {
      id: 8,
      icon: Briefcase,
      title: 'Corporate Logistics',
      description: 'Solusi logistik khusus untuk kebutuhan korporasi',
      longDescription: 'Layanan khusus untuk perusahaan dengan volume tinggi dan kebutuhan spesifik.',
      features: [
        'Dedicated account manager',
        'Monthly billing tersedia',
        'API integration',
        'Custom reporting',
        'Priority support 24/7'
      ],
      benefits: [
        'Efisiensi biaya logistik',
        'Integrasi sistem mudah',
        'Laporan detail per periode'
      ],
      pricing: {
        type: 'Custom quote',
        minVolume: '100 paket/bulan',
        contract: 'Bulanan/Tahunan'
      },
      deliveryTime: 'Sesuai kebutuhan',
      coverage: 'Nasional & Internasional',
      color: 'from-gray-500 to-slate-400',
      bgColor: 'bg-gray-500/20',
      iconColor: 'text-gray-400',
      borderColor: 'border-gray-500/20',
      category: 'special',
      popular: false,
      stats: {
        clients: '500+',
        satisfaction: '4.9/5',
        support: '24/7'
      }
    }
  ]

  const features = [
    { 
      icon: MapPin, 
      title: 'Real-time Tracking', 
      desc: 'Lacak paket Anda kapan saja dengan update real-time',
      detail: 'Update setiap 30 menit - 6 jam tergantung layanan'
    },
    { 
      icon: Clock, 
      title: 'On-Time Delivery', 
      desc: 'Garansi tepat waktu dengan kompensasi jika terlambat',
      detail: 'Komitmen ketepatan waktu 98%'
    },
    { 
      icon: Shield, 
      title: 'Secure Handling', 
      desc: 'Perlindungan maksimal dengan standar keamanan tinggi',
      detail: 'Asuransi otomatis untuk semua kiriman'
    },
    { 
      icon: RefreshCw, 
      title: 'Easy Returns', 
      desc: 'Pengembalian mudah jika ada kendala',
      detail: 'Proses return dalam 1-2 hari'
    },
    { 
      icon: Star, 
      title: 'Best Rates', 
      desc: 'Harga kompetitif dengan berbagai promo',
      detail: 'Harga mulai Rp 15.000'
    },
    { 
      icon: Zap, 
      title: '24/7 Support', 
      desc: 'Layanan pelanggan selalu siap membantu',
      detail: 'Live chat, telepon, email, WhatsApp'
    },
    { 
      icon: Wallet, 
      title: 'Flexible Payment', 
      desc: 'Berbagai metode pembayaran',
      detail: 'Transfer, kartu, e-wallet, COD'
    },
    { 
      icon: Award, 
      title: 'Trusted Service', 
      desc: 'Terpercaya dengan jutaan pengiriman',
      detail: '5+ juta paket sukses terkirim'
    }
  ]

  const coverage = [
    { region: 'Jabodetabek', cities: '13 kota', sameDay: true, nextDay: true },
    { region: 'Jawa', cities: '78 kota', sameDay: true, nextDay: true },
    { region: 'Sumatera', cities: '85 kota', sameDay: false, nextDay: true },
    { region: 'Kalimantan', cities: '47 kota', sameDay: false, nextDay: true },
    { region: 'Sulawesi', cities: '42 kota', sameDay: false, nextDay: true },
    { region: 'Bali & Nusa Tenggara', cities: '23 kota', sameDay: false, nextDay: true },
    { region: 'Maluku & Papua', cities: '31 kota', sameDay: false, nextDay: false },
    { region: 'Internasional', cities: '200+ negara', sameDay: false, nextDay: false }
  ]

  const faqItems = [
    {
      question: 'Bagaimana cara memilih layanan yang tepat?',
      answer: 'Pertimbangkan urgensi, jarak, jenis barang, dan budget. Same Day untuk urgent dalam kota, Regular untuk hemat, Air Freight untuk cepat antar pulau.'
    },
    {
      question: 'Apakah ada minimal berat pengiriman?',
      answer: 'Minimal berat bervariasi per layanan: Regular (0.5 kg), Same Day (1 kg), Air Freight (5 kg), Sea Freight (100 kg).'
    },
    {
      question: 'Bagaimana dengan barang fragile atau berharga?',
      answer: 'Kami sarankan menggunakan Insured Shipping dengan perlindungan ekstra dan handling khusus untuk barang fragile.'
    }
  ]

  const filteredServices = selectedCategory === 'all' 
    ? services 
    : services.filter(s => s.category === selectedCategory)

  const popularServices = services.filter(s => s.popular)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Premium Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-600/5 to-cyan-600/5 rounded-full blur-3xl" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <Header />

      <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 hover:text-white transition-all border border-white/10"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Kembali ke Beranda
          </Link>
          
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/" className="text-slate-400 hover:text-white transition-colors">Beranda</Link>
            <ChevronRight className="w-4 h-4 text-slate-600" />
            <span className="text-white">Layanan</span>
          </nav>
        </div>

        {/* Hero Section */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 p-8 lg:p-12">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                <Rocket className="w-4 h-4" />
                Solusi Pengiriman Lengkap
              </div>
              
              <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">
                Layanan{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-100">
                  Kirim Cepat
                </span>
              </h1>
              
              <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                Berbagai pilihan layanan pengiriman untuk memenuhi kebutuhan Anda, 
                dari dokumen urgent hingga kargo besar, domestik maupun internasional.
              </p>

              <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">500+ Kota</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">200+ Negara</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">5 Juta+ Kiriman</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Layanan Populer
                </h3>
                <div className="space-y-3">
                  {popularServices.map((service, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <service.icon className="w-4 h-4 text-white" />
                        <span className="text-white text-sm">{service.title}</span>
                      </div>
                      <span className="text-xs text-white/60">{service.deliveryTime}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setShowComparison(!showComparison)}
                  className="mt-4 w-full px-3 py-2 bg-white/5 rounded-lg text-white text-xs hover:bg-white/10 transition-colors"
                >
                  {showComparison ? 'Sembunyikan Perbandingan' : 'Bandingkan Semua Layanan'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Package, label: 'Layanan Tersedia', value: '8 Layanan', color: 'blue' },
            { icon: MapPin, label: 'Kota Coverage', value: '500+ Kota', color: 'green' },
            { icon: Globe, label: 'Negara Tujuan', value: '200+ Negara', color: 'purple' },
            { icon: Users, label: 'Pelanggan Aktif', value: '2 Juta+', color: 'cyan' }
          ].map((stat, index) => {
            const Icon = stat.icon
            const colors = {
              blue: 'text-blue-400 bg-blue-400/10',
              green: 'text-green-400 bg-green-400/10',
              purple: 'text-purple-400 bg-purple-400/10',
              cyan: 'text-cyan-400 bg-cyan-400/10'
            }
            return (
              <div key={index} className="bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-white/5 p-4 text-center hover:bg-white/5 transition-all group">
                <div className={`w-10 h-10 rounded-xl ${colors[stat.color]} flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5" />
                </div>
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
              </div>
            )
          })}
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6">
          {categories.map((category) => {
            const Icon = category.icon
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                  selectedCategory === category.id
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-500/25'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {category.name}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  selectedCategory === category.id
                    ? 'bg-white/20 text-white'
                    : 'bg-white/10 text-slate-400'
                }`}>
                  {category.count}
                </span>
              </button>
            )
          })}
        </div>

        {/* Services Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
          {filteredServices.map((service) => {
            const Icon = service.icon
            return (
              <div
                key={service.id}
                className="group bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/10 transition-all overflow-hidden cursor-pointer"
                onClick={() => setSelectedService(service.id === selectedService ? null : service.id)}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 ${service.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-6 h-6 ${service.iconColor}`} />
                    </div>
                    {service.popular && (
                      <span className="flex items-center gap-1 text-xs bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded-full">
                        <Star className="w-3 h-3" />
                        Populer
                      </span>
                    )}
                  </div>
                  
                  <h3 className="text-lg font-semibold text-white mb-2">{service.title}</h3>
                  <p className="text-sm text-slate-400 mb-4">{service.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Estimasi</span>
                      <span className="text-white">{service.deliveryTime}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Mulai dari</span>
                      <span className="text-white font-semibold">{service.pricing.start}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button className="flex-1 px-3 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white text-xs font-medium rounded-lg hover:shadow-lg transition-all">
                      Kirim Sekarang
                    </button>
                    <button className="px-3 py-2 bg-white/5 rounded-lg text-white text-xs hover:bg-white/10 transition-colors">
                      <Info className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {selectedService === service.id && (
                  <div className="border-t border-white/5 bg-white/5 p-6">
                    <h4 className="text-white text-sm font-semibold mb-3">Detail Layanan</h4>
                    <p className="text-sm text-slate-400 mb-4">{service.longDescription}</p>
                    
                    <div className="space-y-4">
                      <div>
                        <h5 className="text-xs text-slate-500 mb-2">Fitur:</h5>
                        <ul className="space-y-1">
                          {service.features.map((feature, idx) => (
                            <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                              <CheckCircle className="w-3 h-3 text-green-400 mt-0.5 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h5 className="text-xs text-slate-500 mb-2">Keuntungan:</h5>
                        <ul className="space-y-1">
                          {service.benefits.map((benefit, idx) => (
                            <li key={idx} className="text-xs text-slate-300 flex items-start gap-2">
                              <Star className="w-3 h-3 text-yellow-400 mt-0.5 flex-shrink-0" />
                              {benefit}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2">
                        <div className="bg-white/5 rounded-lg p-2">
                          <p className="text-xs text-slate-400">Cakupan</p>
                          <p className="text-xs text-white mt-1">{service.coverage}</p>
                        </div>
                        <div className="bg-white/5 rounded-lg p-2">
                          <p className="text-xs text-slate-400">Tingkat Sukses</p>
                          <p className="text-xs text-white mt-1">{service.stats.success}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Comparison Table */}
        {showComparison && (
          <div className="mb-12 bg-slate-800/30 rounded-2xl border border-white/5 p-6 overflow-x-auto">
            <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <Scale className="w-5 h-5 text-cyan-400" />
              Perbandingan Layanan
            </h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left py-3 text-slate-400 font-medium">Layanan</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Estimasi</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Mulai Harga</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Min Berat</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Tracking</th>
                  <th className="text-left py-3 text-slate-400 font-medium">Asuransi</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id} className="border-b border-white/5">
                    <td className="py-3 text-white">{service.title}</td>
                    <td className="py-3 text-slate-300">{service.deliveryTime}</td>
                    <td className="py-3 text-slate-300">{service.pricing.start}</td>
                    <td className="py-3 text-slate-300">{service.pricing.minWeight || '-'}</td>
                    <td className="py-3 text-slate-300">{service.stats.tracking || 'Ya'}</td>
                    <td className="py-3 text-slate-300">
                      {service.id === 6 ? 'Premium' : service.id === 2 ? 'Dasar' : 'Opsional'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Features Grid */}
        <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-8 mb-12">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Keunggulan Layanan
            </span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <div key={index} className="group bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-all">
                  <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5 text-blue-400" />
                  </div>
                  <h3 className="text-white font-medium text-sm mb-1">{feature.title}</h3>
                  <p className="text-xs text-slate-400 mb-2">{feature.desc}</p>
                  <p className="text-xs text-slate-500">{feature.detail}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Coverage Map */}
        <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-8 mb-12">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            Jangkauan Layanan
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {coverage.map((area, index) => (
              <div key={index} className="bg-white/5 rounded-xl p-4">
                <h3 className="text-white font-semibold mb-2">{area.region}</h3>
                <p className="text-xs text-slate-400 mb-3">{area.cities}</p>
                <div className="flex gap-2 text-xs">
                  {area.sameDay && (
                    <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded-full">Same Day</span>
                  )}
                  {area.nextDay && (
                    <span className="bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">Next Day</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-8 mb-12">
          <h2 className="text-2xl font-bold text-white text-center mb-8">
            Pertanyaan Umum
          </h2>
          <div className="space-y-4">
            {faqItems.map((item, index) => (
              <div key={index} className="bg-white/5 rounded-xl p-4">
                <h3 className="text-white font-medium mb-2 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-400" />
                  {item.question}
                </h3>
                <p className="text-sm text-slate-400 pl-6">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Siap Kirim Paket?
              </h2>
              <p className="text-white/90 max-w-lg">
                Daftar sekarang dan nikmati promo spesial untuk pengiriman pertama Anda. 
                Gratis ongkir hingga Rp 50.000!
              </p>
              
              <div className="flex flex-wrap gap-4 mt-4">
                {[
                  { icon: CreditCard, label: 'Pembayaran Mudah' },
                  { icon: Headphones, label: '24/7 Support' },
                  { icon: Clock, label: 'Pick-up Gratis' }
                ].map((item, index) => {
                  const Icon = item.icon
                  return (
                    <div key={index} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                      <Icon className="w-4 h-4 text-white" />
                      <span className="text-white text-sm">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            
            <div className="flex gap-3">
              <Link
                href="/register"
                className="px-6 py-3 bg-white text-blue-600 rounded-xl font-medium hover:bg-white/90 transition-all shadow-lg"
              >
                Daftar Gratis
              </Link>
              <Link
                href="/contact"
                className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl text-white font-medium hover:bg-white/30 transition-all border border-white/30"
              >
                Hubungi Kami
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>Harga dan layanan dapat berubah. Update terakhir: {new Date().toLocaleDateString('id-ID', { 
              day: 'numeric', 
              month: 'long', 
              year: 'numeric'
            })}</span>
          </div>
          
          <div className="flex gap-4">
            <Link href="/tracking" className="text-sm text-slate-500 hover:text-white transition-colors">
              Lacak Kiriman
            </Link>
            <Link href="/cek-tarif" className="text-sm text-slate-500 hover:text-white transition-colors">
              Cek Tarif
            </Link>
            <Link href="/pickup" className="text-sm text-slate-500 hover:text-white transition-colors">
              Jadwal Pick-up
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}