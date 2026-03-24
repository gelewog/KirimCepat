'use client'

import Link from 'next/link'
import { 
  ArrowLeft, 
  FileText, 
  Shield, 
  Users, 
  CreditCard, 
  Truck, 
  Package, 
  Phone, 
  Mail, 
  Globe,
  Scale,
  Gavel,
  AlertCircle,
  CheckCircle,
  XCircle,
  HelpCircle,
  ChevronRight,
  Calendar,
  Headphones,
  MessageCircle,
  BookOpen,
  PenTool,
  Eye,
  Lock,
  Zap,
  Clock,
  DollarSign,
  FileCheck,
  UserCheck,
  Briefcase,
  Home,
  Building,
  MapPin,
  Settings,
  Bell,
  Download,
  Printer,
  Share2,
  Bookmark,
  Info,
  AlertTriangle,
  ThumbsUp,
  Award,
  TrendingUp,
  Users2,
  Handshake,
  FileWarning,
  FileX,
  FileClock,
  FileCheck2,
  FileSignature,
  FileDigit,
  FileSpreadsheet,
  FileStack,
  FileArchive,
  FileVideo,
  FileAudio,
  FileImage,
  FileCode,
  FileType,
  FileBox,
  FileKey,
  FileLock,
  FileSearch,
  FileHeart,
  FileStar
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { useState } from 'react'

export default function TermsPage() {
  const [activeSection, setActiveSection] = useState('overview')
  const [showAllTerms, setShowAllTerms] = useState(false)

  const termsStats = [
    { icon: FileText, label: 'Pasal', value: '15', color: 'blue' },
    { icon: Scale, label: 'Tanggal Berlaku', value: '1 Jan 2024', color: 'green' },
    { icon: Users, label: 'Pengguna Terikat', value: '500K+', color: 'purple' },
    { icon: Gavel, label: 'Hukum yang Berlaku', value: 'Indonesia', color: 'cyan' }
  ]

  const sections = [
    { id: 'overview', label: 'Ringkasan', icon: FileText },
    { id: 'definitions', label: 'Definisi', icon: BookOpen },
    { id: 'eligibility', label: 'Kelayakan', icon: UserCheck },
    { id: 'services', label: 'Layanan', icon: Package },
    { id: 'payment', label: 'Pembayaran', icon: CreditCard },
    { id: 'obligations', label: 'Kewajiban', icon: Briefcase },
    { id: 'prohibited', label: 'Barang Dilarang', icon: FileX },
    { id: 'liability', label: 'Tanggung Jawab', icon: Shield },
    { id: 'dispute', label: 'Penyelesaian Sengketa', icon: Handshake },
    { id: 'changes', label: 'Perubahan', icon: Settings }
  ]

  const definitions = [
    {
      term: 'Kirim Cepat',
      definition: 'PT Kirim Cepat Indonesia, perusahaan penyedia layanan logistik dan pengiriman barang.',
      category: 'Pihak'
    },
    {
      term: 'Pengguna',
      definition: 'Individu atau entitas yang menggunakan layanan Kirim Cepat, termasuk pengirim dan penerima.',
      category: 'Pihak'
    },
    {
      term: 'Layanan',
      definition: 'Semua layanan pengiriman, pelacakan, dan layanan terkait yang disediakan oleh Kirim Cepat.',
      category: 'Layanan'
    },
    {
      term: 'Paket',
      definition: 'Barang atau dokumen yang dikirim melalui layanan Kirim Cepat.',
      category: 'Barang'
    },
    {
      term: 'Hari Kerja',
      definition: 'Senin sampai Jumat, tidak termasuk hari libur nasional yang ditetapkan pemerintah.',
      category: 'Waktu'
    }
  ]

  const prohibitedItems = [
    {
      category: 'Narkotika & Psikotropika',
      items: ['Narkoba', 'Obat-obatan terlarang', 'Psikotropika tanpa izin'],
      icon: FileWarning,
      color: 'red'
    },
    {
      category: 'Senjata & Bahan Peledak',
      items: ['Senjata api', 'Bahan peledak', 'Amunisi', 'Senjata tajam'],
      icon: FileX,
      color: 'orange'
    },
    {
      category: 'Bahan Berbahaya',
      items: ['Bahan kimia beracun', 'Zat radioaktif', 'Bahan mudah terbakar', 'Gas bertekanan'],
      icon: AlertTriangle,
      color: 'yellow'
    },
    {
      category: 'Barang Ilegal',
      items: ['Uang palsu', 'Barang palsu/miras', 'Dokumen palsu', 'Satwa dilindungi'],
      icon: FileX,
      color: 'red'
    },
    {
      category: 'Barang Bernilai Tinggi',
      items: ['Uang tunai > Rp 10 juta', 'Logam mulia tanpa asuransi', 'Barang antik tanpa deklarasi'],
      icon: FileWarning,
      color: 'yellow'
    },
    {
      category: 'Barang Mudah Rusak',
      items: ['Makanan basah', 'Tanaman hidup', 'Hewan hidup', 'Cairan tanpa kemasan khusus'],
      icon: AlertTriangle,
      color: 'orange'
    }
  ]

  const userObligations = [
    {
      category: 'Saat Pendaftaran',
      items: [
        'Memberikan informasi yang akurat dan lengkap',
        'Menjaga kerahasiaan akun dan password',
        'Memperbarui informasi jika ada perubahan'
      ],
      icon: UserCheck
    },
    {
      category: 'Saat Pengiriman',
      items: [
        'Mengemas barang dengan aman dan sesuai standar',
        'Memberikan deklarasi isi paket yang jujur',
        'Menyerahkan paket tepat waktu sesuai jadwal'
      ],
      icon: Package
    },
    {
      category: 'Saat Pembayaran',
      items: [
        'Melakukan pembayaran sesuai tarif yang berlaku',
        'Memastikan dana cukup untuk transaksi',
        'Menyimpan bukti pembayaran'
      ],
      icon: CreditCard
    }
  ]

  const liabilityLimits = [
    {
      title: 'Tanggung Jawab Kirim Cepat',
      items: [
        'Kehilangan paket akibat kelalaian internal: Ganti rugi 100% nilai barang (max Rp 5 juta)',
        'Kerusakan akibat penanganan: Ganti rugi sesuai tingkat kerusakan',
        'Keterlambatan di luar estimasi: Kompensasi biaya kirim',
        'Kesalahan pengiriman: Pengiriman ulang gratis'
      ],
      icon: Shield,
      color: 'green'
    },
    {
      title: 'Bukan Tanggung Jawab Kirim Cepat',
      items: [
        'Kerusakan akibat pengemasan tidak memadai oleh pengirim',
        'Force majeure (bencana alam, kerusuhan, pemogokan)',
        'Keterlambatan karena kondisi lalu lintas atau cuaca',
        'Isi paket yang tidak dideklarasikan dengan benar',
        'Barang terlarang yang disita pihak berwenang'
      ],
      icon: Shield,
      color: 'red'
    }
  ]

  const disputeResolution = [
    {
      step: 1,
      title: 'Pengaduan Internal',
      description: 'Ajukan pengaduan melalui customer service dalam 3x24 jam',
      duration: '1-2 hari kerja',
      icon: Headphones
    },
    {
      step: 2,
      title: 'Mediasi',
      description: 'Jika tidak puas, mediasi oleh tim khusus Kirim Cepat',
      duration: '3-5 hari kerja',
      icon: Handshake
    },
    {
      step: 3,
      title: 'Badan Penyelesaian Sengketa',
      description: 'Melalui BPSK untuk sengketa konsumen',
      duration: '14-30 hari',
      icon: Gavel
    },
    {
      step: 4,
      title: 'Pengadilan Negeri',
      description: 'Langkah terakhir melalui jalur hukum di Jakarta',
      duration: 'Sesuai proses hukum',
      icon: Scale
    }
  ]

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
            <span className="text-white">Syarat & Ketentuan</span>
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
                <Scale className="w-4 h-4" />
                Dokumen Legal & Ketentuan
              </div>
              
              <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">
                Ketentuan{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-100">
                  Layanan
                </span>
              </h1>
              
              <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                Syarat dan ketentuan yang mengatur hubungan antara Kirim Cepat dan Pengguna 
                dalam penggunaan layanan pengiriman kami.
              </p>

              <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">15 Pasal</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Update 2024</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Sesuai UU RI</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Poin Penting
                </h3>
                <div className="space-y-3">
                  {[
                    'Wajib baca sebelum menggunakan layanan',
                    'Mengikat secara hukum saat registrasi',
                    'Update terakhir: 1 Januari 2024'
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-yellow-300 mt-0.5 flex-shrink-0" />
                      <span className="text-white text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {termsStats.map((stat, index) => {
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

        {/* Quick Navigation */}
        <div className="mb-8 overflow-x-auto">
          <div className="flex gap-2 pb-2 min-w-max">
            {sections.map((section) => {
              const Icon = section.icon
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
                    activeSection === section.id
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-500/25'
                      : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {section.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-6">
          {activeSection === 'overview' && (
            <>
              {/* Introduction */}
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-xl">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Pendahuluan</h2>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Dengan menggunakan layanan Kirim Cepat, Anda setuju untuk terikat oleh syarat dan ketentuan 
                  yang tercantum dalam dokumen ini. Jika Anda tidak setuju dengan syarat dan ketentuan ini, 
                  harap jangan menggunakan layanan kami. Ketentuan ini merupakan perjanjian sah antara Anda 
                  dan PT Kirim Cepat Indonesia.
                </p>
              </div>

              {/* Agreement Summary */}
              <div className="grid md:grid-cols-3 gap-4">
                {[
                  {
                    icon: CheckCircle,
                    title: 'Persetujuan',
                    desc: 'Dengan registrasi, Anda menyetujui semua ketentuan',
                    color: 'green'
                  },
                  {
                    icon: AlertCircle,
                    title: 'Kewajiban Membaca',
                    desc: 'Anda bertanggung jawab membaca seluruh ketentuan',
                    color: 'yellow'
                  },
                  {
                    icon: Shield,
                    title: 'Perlindungan Hukum',
                    desc: 'Ketentuan ini melindungi hak kedua belah pihak',
                    color: 'blue'
                  }
                ].map((item, index) => {
                  const Icon = item.icon
                  const colors = {
                    green: 'text-green-400 bg-green-400/10 border-green-500/20',
                    yellow: 'text-yellow-400 bg-yellow-400/10 border-yellow-500/20',
                    blue: 'text-blue-400 bg-blue-400/10 border-blue-500/20'
                  }
                  return (
                    <div key={index} className={`bg-gradient-to-br from-${item.color}-500/5 to-transparent rounded-xl border ${colors[item.color]} p-4`}>
                      <Icon className={`w-6 h-6 ${item.color === 'green' ? 'text-green-400' : item.color === 'yellow' ? 'text-yellow-400' : 'text-blue-400'} mb-2`} />
                      <h3 className="text-white font-medium text-sm mb-1">{item.title}</h3>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                  )
                })}
              </div>
            </>
          )}

          {activeSection === 'definitions' && (
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-cyan-400" />
                Definisi
              </h2>
              <div className="space-y-4">
                {definitions.map((def, index) => {
                  const colors = {
                    Pihak: 'text-blue-400 bg-blue-400/10',
                    Layanan: 'text-green-400 bg-green-400/10',
                    Barang: 'text-purple-400 bg-purple-400/10',
                    Waktu: 'text-yellow-400 bg-yellow-400/10'
                  }
                  return (
                    <div key={index} className="bg-white/5 rounded-xl p-4">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="text-white font-semibold">{def.term}</h3>
                        <span className={`text-xs px-2 py-1 rounded-full ${colors[def.category]}`}>
                          {def.category}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">{def.definition}</p>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {activeSection === 'eligibility' && (
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-green-400" />
                Kelayakan Pengguna
              </h2>
              
              <div className="space-y-6">
                <div>
                  <h3 className="text-white font-medium mb-3">Persyaratan Umum:</h3>
                  <ul className="space-y-3">
                    {[
                      'Berusia minimal 17 tahun atau memiliki izin tertulis dari orang tua/wali',
                      'Memiliki kapasitas hukum untuk membuat perjanjian yang mengikat',
                      'Tidak sedang dalam pengampuan atau dinyatakan pailit',
                      'Memiliki metode pembayaran yang valid dan dapat dipertanggungjawabkan',
                      'Terdaftar sebagai pengguna dengan data yang valid dan terverifikasi'
                    ].map((item, index) => (
                      <li key={index} className="flex items-start gap-3 text-slate-300">
                        <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-yellow-500/10 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
                    <div>
                      <h4 className="text-white font-medium mb-1">Untuk Pengguna di Bawah Umur</h4>
                      <p className="text-sm text-slate-400">
                        Pengguna berusia 17-21 tahun wajib memiliki persetujuan orang tua/wali. 
                        Kirim Cepat berhak meminta bukti persetujuan tersebut.
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-white font-medium mb-3">Verifikasi Identitas:</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    {['KTP', 'NPWP', 'Akun Bank'].map((item, index) => (
                      <div key={index} className="bg-white/5 rounded-lg p-3 text-center">
                        <p className="text-white text-sm">{item}</p>
                        <p className="text-xs text-green-400 mt-1">Wajib</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'prohibited' && (
            <div className="space-y-6">
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <FileX className="w-5 h-5 text-red-400" />
                  Barang yang Dilarang
                </h2>
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {prohibitedItems.map((category, index) => {
                    const Icon = category.icon
                    const colors = {
                      red: 'text-red-400 bg-red-400/10 border-red-500/20',
                      orange: 'text-orange-400 bg-orange-400/10 border-orange-500/20',
                      yellow: 'text-yellow-400 bg-yellow-400/10 border-yellow-500/20'
                    }
                    return (
                      <div key={index} className={`bg-gradient-to-br from-${category.color}-500/5 to-transparent rounded-xl border ${colors[category.color]} p-4`}>
                        <div className="flex items-center gap-2 mb-3">
                          <Icon className={`w-5 h-5 ${
                            category.color === 'red' ? 'text-red-400' : 
                            category.color === 'orange' ? 'text-orange-400' : 'text-yellow-400'
                          }`} />
                          <h3 className="text-white font-medium text-sm">{category.category}</h3>
                        </div>
                        <ul className="space-y-1">
                          {category.items.map((item, idx) => (
                            <li key={idx} className="text-xs text-slate-400 flex items-start gap-2">
                              <XCircle className="w-3 h-3 text-red-400 mt-0.5 flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6 p-4 bg-red-500/10 rounded-xl">
                  <p className="text-sm text-slate-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                    <span>
                      Pengiriman barang terlarang dapat mengakibatkan tuntutan pidana sesuai 
                      dengan hukum yang berlaku di Indonesia. Kirim Cepat wajib melaporkan 
                      setiap pelanggaran kepada pihak berwenang.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'liability' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {liabilityLimits.map((section, index) => (
                  <div key={index} className={`bg-gradient-to-br from-${section.color === 'green' ? 'green' : 'red'}-500/10 to-transparent rounded-2xl border border-${section.color === 'green' ? 'green' : 'red'}-500/20 p-6`}>
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`p-2 bg-${section.color}-500/20 rounded-lg`}>
                        <section.icon className={`w-5 h-5 text-${section.color}-400`} />
                      </div>
                      <h3 className="text-white font-semibold">{section.title}</h3>
                    </div>
                    <ul className="space-y-3">
                      {section.items.map((item, idx) => (
                        <li key={idx} className="text-sm text-slate-300 flex items-start gap-2">
                          {section.color === 'green' ? (
                            <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                          )}
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="bg-blue-500/10 rounded-2xl border border-blue-500/20 p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-blue-400" />
                  Batas Maksimal Ganti Rugi
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    { type: 'Standar', value: 'Rp 5.000.000', note: 'Tanpa asuransi tambahan' },
                    { type: 'Premium', value: 'Rp 50.000.000', note: 'Dengan asuransi' },
                    { type: 'Korporasi', value: 'Rp 100.000.000', note: 'Perjanjian khusus' }
                  ].map((item, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-sm text-slate-400">{item.type}</p>
                      <p className="text-lg font-bold text-white">{item.value}</p>
                      <p className="text-xs text-slate-500">{item.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeSection === 'dispute' && (
            <div className="space-y-6">
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Handshake className="w-5 h-5 text-purple-400" />
                  Penyelesaian Sengketa
                </h2>

                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-purple-500 to-red-500 hidden md:block" />
                  
                  <div className="space-y-6">
                    {disputeResolution.map((step, index) => {
                      const Icon = step.icon
                      return (
                        <div key={index} className="relative flex flex-col md:flex-row gap-6">
                          <div className="relative z-10 flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full text-white font-bold flex-shrink-0">
                            {step.step}
                          </div>
                          
                          <div className="flex-1 bg-white/5 rounded-xl p-4">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="text-white font-semibold">{step.title}</h3>
                              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">
                                {step.duration}
                              </span>
                            </div>
                            <p className="text-sm text-slate-400">{step.description}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="mt-6 p-4 bg-purple-500/10 rounded-xl">
                  <p className="text-sm text-slate-300 flex items-start gap-2">
                    <Scale className="w-4 h-4 text-purple-400 mt-0.5" />
                    <span>
                      Hukum yang berlaku adalah hukum Negara Republik Indonesia. Tempat 
                      penyelesaian sengketa dipilih di Pengadilan Negeri Jakarta Pusat.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'changes' && (
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-cyan-400" />
                Perubahan Layanan dan Ketentuan
              </h2>
              
              <div className="space-y-4">
                <p className="text-slate-300">
                  Kirim Cepat berhak untuk mengubah, menangguhkan, atau menghentikan layanan 
                  serta memperbarui ketentuan ini kapan saja dengan ketentuan sebagai berikut:
                </p>

                <ul className="space-y-3">
                  {[
                    'Perubahan akan diinformasikan melalui email atau pemberitahuan di situs web minimal 7 hari sebelum berlaku',
                    'Pengguna dianggap menyetujui perubahan jika tetap menggunakan layanan setelah perubahan berlaku',
                    'Pengguna berhak menghentikan penggunaan layanan jika tidak setuju dengan perubahan',
                    'Perubahan tidak berlaku surut kecuali diwajibkan oleh hukum'
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-3 text-slate-300">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="bg-yellow-500/10 rounded-xl p-4 mt-4">
                  <div className="flex items-start gap-3">
                    <Bell className="w-5 h-5 text-yellow-400 mt-0.5" />
                    <div>
                      <h4 className="text-white font-medium mb-1">Riwayat Perubahan</h4>
                      <p className="text-sm text-slate-400">
                        Versi 3.2 - 1 Januari 2024: Penyesuaian dengan UU Perlindungan Data Pribadi<br />
                        Versi 3.1 - 1 Juni 2023: Penambahan layanan COD<br />
                        Versi 3.0 - 1 Januari 2023: Pembaruan besar struktur dokumen
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Show other sections similarly... */}
          {(activeSection === 'services' || activeSection === 'payment' || activeSection === 'obligations') && (
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                {activeSection === 'services' && <Package className="w-5 h-5 text-purple-400" />}
                {activeSection === 'payment' && <CreditCard className="w-5 h-5 text-yellow-400" />}
                {activeSection === 'obligations' && <Briefcase className="w-5 h-5 text-orange-400" />}
                {activeSection === 'services' && 'Layanan'}
                {activeSection === 'payment' && 'Pembayaran'}
                {activeSection === 'obligations' && 'Kewajiban Pengguna'}
              </h2>
              
              {activeSection === 'services' && (
                <div className="space-y-4">
                  <p className="text-slate-300">Kirim Cepat menyediakan layanan pengiriman barang dengan ketentuan:</p>
                  <ul className="space-y-3">
                    {[
                      'Pengiriman dalam kota dan antar kota dengan berbagai pilihan kecepatan',
                      'Pelacakan paket secara real-time melalui website dan aplikasi',
                      'Asuransi pengiriman untuk barang berharga (dapat dipilih saat checkout)',
                      'Layanan pelanggan 24/7 melalui berbagai channel',
                      'Pick-up dan delivery ke alamat tujuan dalam area layanan',
                      'COD (Cash on Delivery) untuk transaksi online'
                    ].map((item, index) => (
                      <li key={index} className="flex items-start gap-3 text-slate-300">
                        <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeSection === 'payment' && (
                <div className="space-y-4">
                  <ul className="space-y-3">
                    {[
                      'Semua pembayaran harus dilakukan di muka sebelum pengiriman diproses',
                      'Kami menerima pembayaran via kartu kredit, kartu debit, transfer bank, dan e-wallet',
                      'Harga yang tercantum sudah termasuk pajak (PPN) yang berlaku',
                      'Biaya pengiriman dihitung berdasarkan berat volume, dimensi, dan jarak pengiriman',
                      'Biaya tambahan mungkin berlaku untuk layanan khusus (asuransi, COD, handling khusus)',
                      'Pengembalian dana sesuai kebijakan refund yang berlaku'
                    ].map((item, index) => (
                      <li key={index} className="flex items-start gap-3 text-slate-300">
                        <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="grid md:grid-cols-2 gap-4 mt-4">
                    {[
                      { method: 'Transfer Bank', fee: 'Gratis', time: '1x24 jam' },
                      { method: 'Kartu Kredit', fee: '2.5%', time: 'Instant' },
                      { method: 'E-Wallet', fee: 'Rp 1.000', time: 'Instant' },
                      { method: 'COD', fee: '2.5%', time: 'H+1' }
                    ].map((item, index) => (
                      <div key={index} className="bg-white/5 rounded-lg p-3">
                        <p className="text-white font-medium text-sm">{item.method}</p>
                        <div className="flex justify-between mt-2 text-xs">
                          <span className="text-slate-400">Biaya: {item.fee}</span>
                          <span className="text-slate-400">Proses: {item.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeSection === 'obligations' && (
                <div className="space-y-6">
                  {userObligations.map((obligation, index) => {
                    const Icon = obligation.icon
                    return (
                      <div key={index}>
                        <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                          <Icon className="w-4 h-4 text-blue-400" />
                          {obligation.category}
                        </h3>
                        <ul className="space-y-2">
                          {obligation.items.map((item, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-slate-300">
                              <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Contact Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Pertanyaan Legal?</h2>
              <p className="text-white/90 max-w-lg">
                Tim legal kami siap membantu menjawab pertanyaan Anda tentang syarat dan ketentuan.
              </p>
              
              <div className="flex flex-wrap gap-4 mt-4">
                {[
                  { icon: Mail, label: 'legal@kirimcepat.com' },
                  { icon: Headphones, label: 'Live Chat Legal' },
                  { icon: MessageCircle, label: 'WhatsApp Legal' }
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
                href="/contact"
                className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl text-white font-medium hover:bg-white/30 transition-all border border-white/30"
              >
                Hubungi Legal
              </Link>
              <Link
                href="/download/terms.pdf"
                className="px-6 py-3 bg-white text-blue-600 rounded-xl font-medium hover:bg-white/90 transition-all shadow-lg flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>Efektif: 1 Januari 2024 | Versi 3.2</span>
          </div>
          
          <div className="flex gap-4">
            <Link href="/privacy" className="text-sm text-slate-500 hover:text-white transition-colors">
              Kebijakan Privasi
            </Link>
            <Link href="/cancellation" className="text-sm text-slate-500 hover:text-white transition-colors">
              Kebijakan Pembatalan
            </Link>
            <Link href="/refund" className="text-sm text-slate-500 hover:text-white transition-colors">
              Kebijakan Refund
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}