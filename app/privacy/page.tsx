'use client'

import Link from 'next/link'
import { 
  ArrowLeft, 
  Shield, 
  Eye, 
  Lock, 
  Database, 
  Bell, 
  Trash2, 
  Mail, 
  Globe,
  Fingerprint,
  Key,
  FileCheck,
  UserCheck,
  Cookie,
  Share2,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  HelpCircle,
  ChevronRight,
  Calendar,
  Headphones,
  MessageCircle,
  FileText,
  Server,
  Cloud,
  Users,
  Settings,
  Gavel,
  Download,
  RefreshCw,
  ShieldCheck,
  ShieldX
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { useState } from 'react'

export default function PrivacyPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [showCookieConsent, setShowCookieConsent] = useState(false)

  const privacyStats = [
    { icon: ShieldCheck, label: 'Data Terenkripsi', value: '100%', color: 'green' },
    { icon: Users, label: 'Pengguna Terdaftar', value: '500K+', color: 'blue' },
    { icon: Clock, label: 'Retensi Data', value: '5 Tahun', color: 'purple' },
    { icon: FileCheck, label: 'Sertifikasi', value: 'ISO 27001', color: 'cyan' }
  ]

  const dataCollected = [
    {
      category: 'Informasi Akun',
      icon: Users,
      items: [
        'Nama lengkap',
        'Alamat email',
        'Nomor telepon',
        'Alamat domisili',
        'Foto profil (opsional)',
        'Tanggal lahir'
      ],
      purpose: 'Untuk identifikasi dan komunikasi dengan pengguna',
      retention: 'Selama akun aktif + 2 tahun',
      color: 'blue'
    },
    {
      category: 'Data Pengiriman',
      icon: Globe,
      items: [
        'Alamat pengirim',
        'Alamat penerima',
        'Detail paket (berat, dimensi)',
        'Jenis barang',
        'Nilai barang',
        'Instruksi khusus'
      ],
      purpose: 'Untuk memproses dan mengelola pengiriman',
      retention: '5 tahun (sesuai regulasi)',
      color: 'green'
    },
    {
      category: 'Informasi Pembayaran',
      icon: Key,
      items: [
        'Metode pembayaran',
        'Token pembayaran (terenkripsi)',
        'Riwayat transaksi',
        'Nomor referensi',
        'Alamat penagihan'
      ],
      purpose: 'Untuk memproses transaksi dan mencegah fraud',
      retention: '7 tahun (sesuai hukum)',
      color: 'purple'
    },
    {
      category: 'Data Teknis',
      icon: Server,
      items: [
        'Alamat IP',
        'Jenis perangkat',
        'Sistem operasi',
        'Browser yang digunakan',
        'Lokasi geografis',
        'Cookie dan tracker'
      ],
      purpose: 'Untuk analisis dan peningkatan layanan',
      retention: '2 tahun',
      color: 'cyan'
    }
  ]

  const dataSharing = [
    {
      party: 'Kurir dan Mitra Logistik',
      purpose: 'Untuk menyelesaikan proses pengiriman',
      data: ['Nama', 'Alamat', 'Nomor telepon', 'Detail paket'],
      icon: Globe,
      color: 'blue'
    },
    {
      party: 'Penyedia Pembayaran',
      purpose: 'Untuk memproses transaksi',
      data: ['Token pembayaran', 'Jumlah transaksi', 'Metode pembayaran'],
      icon: Key,
      color: 'green'
    },
    {
      party: 'Penyedia Layanan Cloud',
      purpose: 'Untuk hosting dan penyimpanan data',
      data: ['Data terenkripsi', 'Log sistem'],
      icon: Cloud,
      color: 'purple'
    },
    {
      party: 'Pihak Berwenang',
      purpose: 'Untuk mematuhi kewajiban hukum',
      data: ['Sesuai permintaan legal'],
      icon: Gavel,
      color: 'red'
    }
  ]

  const userRights = [
    {
      right: 'Hak Akses',
      description: 'Anda berhak mengakses data pribadi yang kami simpan',
      icon: Eye,
      action: 'Lihat Data',
      link: '/account/data',
      color: 'blue'
    },
    {
      right: 'Hak Perbaikan',
      description: 'Memperbaiki data yang tidak akurat atau tidak lengkap',
      icon: FileCheck,
      action: 'Perbaiki Data',
      link: '/account/edit',
      color: 'green'
    },
    {
      right: 'Hak Penghapusan',
      description: 'Meminta penghapusan data pribadi Anda',
      icon: Trash2,
      action: 'Hapus Akun',
      link: '/account/delete',
      color: 'red'
    },
    {
      right: 'Hak Portabilitas',
      description: 'Menerima salinan data Anda dalam format terstruktur',
      icon: Download,
      action: 'Download Data',
      link: '/account/export',
      color: 'purple'
    },
    {
      right: 'Hak Membatasi',
      description: 'Membatasi pemrosesan data Anda',
      icon: Lock,
      action: 'Atur Privasi',
      link: '/account/privacy',
      color: 'yellow'
    },
    {
      right: 'Hak Menolak',
      description: 'Menolak pemrosesan data untuk tujuan tertentu',
      icon: XCircle,
      action: 'Atur Preferensi',
      link: '/account/preferences',
      color: 'orange'
    }
  ]

  const securityMeasures = [
    {
      measure: 'Enkripsi End-to-End',
      description: 'Semua data sensitif dienkripsi menggunakan AES-256',
      icon: Lock,
      status: 'Aktif',
      color: 'green'
    },
    {
      measure: 'Autentikasi Dua Faktor',
      description: 'Lapisan keamanan tambahan untuk akun',
      icon: Fingerprint,
      status: 'Opsional',
      color: 'blue'
    },
    {
      measure: 'Audit Keamanan Rutin',
      description: 'Penilaian keamanan berkala oleh pihak ketiga',
      icon: FileCheck,
      status: 'Berkala',
      color: 'purple'
    },
    {
      measure: 'Firewall & IDS',
      description: 'Perlindungan dari serangan siber',
      icon: Shield,
      status: '24/7',
      color: 'cyan'
    }
  ]

  const cookieTypes = [
    {
      name: 'Essential Cookies',
      description: 'Diperlukan untuk fungsi dasar situs',
      duration: 'Sesi',
      icon: Cookie,
      required: true
    },
    {
      name: 'Functional Cookies',
      description: 'Mengingat preferensi Anda',
      duration: '1 tahun',
      icon: Settings,
      required: false
    },
    {
      name: 'Analytics Cookies',
      description: 'Membantu kami memahami penggunaan situs',
      duration: '2 tahun',
      icon: Eye,
      required: false
    },
    {
      name: 'Marketing Cookies',
      description: 'Untuk personalisasi iklan',
      duration: '90 hari',
      icon: Share2,
      required: false
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Premium Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-pink-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-purple-600/5 to-pink-600/5 rounded-full blur-3xl" />
        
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
            <span className="text-white">Kebijakan Privasi</span>
          </nav>
        </div>

        {/* Hero Section */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-purple-600 via-purple-500 to-pink-400 p-8 lg:p-12">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                  <Shield className="w-4 h-4" />
                  Privasi adalah Prioritas Kami
                </div>
                
                <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                  Kebijakan Privasi
                  <span className="block text-xl lg:text-2xl text-white/80 mt-2">
                    Kirim Cepat
                  </span>
                </h1>
                
                <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                  Kami melindungi data pribadi Anda dengan standar keamanan tertinggi. 
                  Transparan dalam pengumpulan, penggunaan, dan perlindungan data.
                </p>

                <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
                  <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span className="text-white text-sm">GDPR Compliant</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span className="text-white text-sm">ISO 27001 Certified</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span className="text-white text-sm">PCI DSS Compliant</span>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 max-w-md">
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <Fingerprint className="w-5 h-5" />
                    Komitmen Privasi
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <span className="text-white text-sm">Tidak menjual data ke pihak ketiga</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <span className="text-white text-sm">Enkripsi data sensitif</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-300" />
                      <span className="text-white text-sm">Audit keamanan rutin</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {privacyStats.map((stat, index) => {
            const Icon = stat.icon
            const colors = {
              green: 'text-green-400 bg-green-400/10',
              blue: 'text-blue-400 bg-blue-400/10',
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

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide">
          {[
            { id: 'overview', label: 'Ringkasan', icon: Shield },
            { id: 'data-collected', label: 'Data Dikumpulkan', icon: Database },
            { id: 'data-usage', label: 'Penggunaan Data', icon: Eye },
            { id: 'data-sharing', label: 'Berbagi Data', icon: Share2 },
            { id: 'security', label: 'Keamanan', icon: Lock },
            { id: 'rights', label: 'Hak Anda', icon: UserCheck }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-purple-500 to-pink-400 text-white shadow-lg shadow-purple-500/25'
                    : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <div className="space-y-6">
          {activeTab === 'overview' && (
            <>
              {/* Introduction */}
              <div className="group bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-white/5 p-6 hover:bg-slate-800/40 transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-500/20 rounded-xl group-hover:scale-110 transition-transform">
                    <Eye className="w-5 h-5 text-purple-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Pendahuluan</h2>
                </div>
                
                <p className="text-slate-300 mb-4 leading-relaxed">
                  Kirim Cepat menghargai privasi Anda. Kebijakan Privasi ini menjelaskan bagaimana kami mengumpulkan, 
                  menggunakan, mengungkapkan, dan melindungi informasi pribadi Anda ketika menggunakan layanan kami. 
                  Kami berkomitmen untuk memproses data pribadi Anda sesuai dengan peraturan perlindungan data yang berlaku.
                </p>

                <div className="grid md:grid-cols-3 gap-4 mt-6">
                  {[
                    {
                      title: 'Transparansi',
                      desc: 'Kami jelaskan dengan jelas bagaimana data Anda digunakan',
                      icon: Eye,
                      color: 'blue'
                    },
                    {
                      title: 'Keamanan',
                      desc: 'Data Anda dilindungi dengan standar tertinggi',
                      icon: Lock,
                      color: 'green'
                    },
                    {
                      title: 'Kontrol',
                      desc: 'Anda memiliki kontrol penuh atas data pribadi',
                      icon: Settings,
                      color: 'purple'
                    }
                  ].map((item, index) => {
                    const Icon = item.icon
                    return (
                      <div key={index} className="bg-white/5 rounded-xl p-4 text-center">
                        <div className={`w-10 h-10 rounded-lg bg-${item.color}-500/20 flex items-center justify-center mx-auto mb-2`}>
                          <Icon className={`w-5 h-5 text-${item.color}-400`} />
                        </div>
                        <h3 className="text-white font-medium text-sm">{item.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Quick Privacy Summary */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 rounded-2xl border border-blue-500/20 p-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <Database className="w-5 h-5 text-blue-400" />
                    Data yang Dikumpulkan
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {dataCollected.slice(0, 2).map((category, idx) => (
                      <li key={idx} className="text-slate-300">
                        • {category.category}: {category.items.slice(0, 3).join(', ')}...
                      </li>
                    ))}
                  </ul>
                  <Link href="#" onClick={() => setActiveTab('data-collected')} className="inline-flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 mt-3">
                    Lihat selengkapnya <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>

                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 rounded-2xl border border-purple-500/20 p-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <Shield className="w-5 h-5 text-purple-400" />
                    Keamanan Data
                  </h3>
                  <ul className="space-y-2 text-sm">
                    {securityMeasures.slice(0, 3).map((measure, idx) => (
                      <li key={idx} className="text-slate-300 flex items-center gap-2">
                        <CheckCircle className="w-3 h-3 text-green-400" />
                        {measure.measure}
                      </li>
                    ))}
                  </ul>
                  <Link href="#" onClick={() => setActiveTab('security')} className="inline-flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 mt-3">
                    Lihat detail keamanan <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </>
          )}

          {activeTab === 'data-collected' && (
            <div className="space-y-6">
              {dataCollected.map((category, index) => {
                const Icon = category.icon
                const colors = {
                  blue: 'text-blue-400 bg-blue-400/10 border-blue-500/20',
                  green: 'text-green-400 bg-green-400/10 border-green-500/20',
                  purple: 'text-purple-400 bg-purple-400/10 border-purple-500/20',
                  cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-500/20'
                }
                return (
                  <div key={index} className={`bg-gradient-to-br from-${category.color}-500/5 to-transparent rounded-2xl border ${colors[category.color]} p-6`}>
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`p-3 ${colors[category.color]} rounded-xl`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold text-lg">{category.category}</h3>
                        <p className="text-sm text-slate-400 mt-1">{category.purpose}</p>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mt-4">
                      <div>
                        <h4 className="text-sm text-slate-400 mb-2">Data yang dikumpulkan:</h4>
                        <ul className="space-y-1">
                          {category.items.map((item, idx) => (
                            <li key={idx} className="text-sm text-slate-300 flex items-center gap-2">
                              <CheckCircle className="w-3 h-3 text-green-400" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-sm text-slate-400 mb-2">Informasi tambahan:</h4>
                        <div className="bg-white/5 rounded-lg p-3">
                          <p className="text-xs text-slate-400">Retensi Data:</p>
                          <p className="text-sm text-white mt-1">{category.retention}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {activeTab === 'data-sharing' && (
            <>
              <div className="grid md:grid-cols-2 gap-6">
                {dataSharing.map((item, index) => {
                  const Icon = item.icon
                  const colors = {
                    blue: 'text-blue-400 bg-blue-400/10',
                    green: 'text-green-400 bg-green-400/10',
                    purple: 'text-purple-400 bg-purple-400/10',
                    red: 'text-red-400 bg-red-400/10'
                  }
                  return (
                    <div key={index} className="bg-slate-800/30 rounded-2xl border border-white/5 p-6 hover:bg-slate-800/40 transition-all">
                      <div className="flex items-center gap-3 mb-4">
                        <div className={`p-2 ${colors[item.color]} rounded-lg`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <h3 className="text-white font-semibold">{item.party}</h3>
                      </div>
                      
                      <p className="text-sm text-slate-400 mb-3">{item.purpose}</p>
                      
                      <div>
                        <p className="text-xs text-slate-500 mb-2">Data yang dibagikan:</p>
                        <ul className="space-y-1">
                          {item.data.map((data, idx) => (
                            <li key={idx} className="text-xs text-slate-300 flex items-center gap-2">
                              <span className="w-1 h-1 bg-slate-500 rounded-full" />
                              {data}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="bg-yellow-500/10 rounded-2xl border border-yellow-500/20 p-6">
                <div className="flex items-start gap-3">
                  <ShieldX className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div>
                    <h3 className="text-white font-semibold mb-2">Catatan Penting:</h3>
                    <p className="text-sm text-slate-300">
                      Kami TIDAK pernah menjual data pribadi Anda kepada pihak ketiga untuk tujuan pemasaran 
                      atau komersial tanpa persetujuan eksplisit dari Anda.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'security' && (
            <>
              <div className="grid md:grid-cols-2 gap-6">
                {securityMeasures.map((item, index) => {
                  const Icon = item.icon
                  const colors = {
                    green: 'text-green-400 bg-green-400/10 border-green-500/20',
                    blue: 'text-blue-400 bg-blue-400/10 border-blue-500/20',
                    purple: 'text-purple-400 bg-purple-400/10 border-purple-500/20',
                    cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-500/20'
                  }
                  return (
                    <div key={index} className={`bg-gradient-to-br from-${item.color}-500/5 to-transparent rounded-2xl border ${colors[item.color]} p-6`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className={`p-2 ${colors[item.color]} rounded-lg`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full bg-${item.color}-500/20 text-${item.color}-400`}>
                          {item.status}
                        </span>
                      </div>
                      <h3 className="text-white font-semibold mb-2">{item.measure}</h3>
                      <p className="text-sm text-slate-400">{item.description}</p>
                    </div>
                  )
                })}
              </div>

              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-cyan-400" />
                  Sertifikasi dan Kepatuhan
                </h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    'ISO 27001:2013',
                    'PCI DSS Level 1',
                    'GDPR Compliant',
                    'SOC 2 Type II',
                    'HIPAA Compliant',
                    'DPO Appointed'
                  ].map((cert, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-sm text-white">{cert}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'rights' && (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {userRights.map((right, index) => {
                  const Icon = right.icon
                  const colors = {
                    blue: 'text-blue-400 bg-blue-400/10',
                    green: 'text-green-400 bg-green-400/10',
                    red: 'text-red-400 bg-red-400/10',
                    purple: 'text-purple-400 bg-purple-400/10',
                    yellow: 'text-yellow-400 bg-yellow-400/10',
                    orange: 'text-orange-400 bg-orange-400/10'
                  }
                  return (
                    <div key={index} className="bg-slate-800/30 rounded-2xl border border-white/5 p-6 hover:bg-slate-800/40 transition-all">
                      <div className={`w-10 h-10 rounded-xl ${colors[right.color]} flex items-center justify-center mb-3`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-white font-semibold mb-2">{right.right}</h3>
                      <p className="text-sm text-slate-400 mb-4">{right.description}</p>
                      <Link 
                        href={right.link}
                        className="inline-flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300"
                      >
                        {right.action}
                        <ChevronRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )
                })}
              </div>

              <div className="bg-blue-500/10 rounded-2xl border border-blue-500/20 p-6">
                <h3 className="text-white font-semibold mb-3">Cara Menggunakan Hak Anda</h3>
                <p className="text-sm text-slate-300 mb-4">
                  Untuk menggunakan hak-hak Anda terkait data pribadi, Anda dapat:
                </p>
                <ul className="space-y-2 text-sm text-slate-300">
                  <li className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-blue-400" />
                    Email: privacy@kirimcepat.com
                  </li>
                  <li className="flex items-center gap-2">
                    <Headphones className="w-4 h-4 text-blue-400" />
                    Live Chat: 24/7 di website
                  </li>
                  <li className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-blue-400" />
                    Pengaturan Akun: dashboard pengguna
                  </li>
                </ul>
              </div>
            </>
          )}

          {/* Cookie Settings (always visible at bottom) */}
          <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <Cookie className="w-5 h-5 text-orange-400" />
                <div>
                  <h3 className="text-white font-semibold">Preferensi Cookie</h3>
                  <p className="text-sm text-slate-400">Atur preferensi cookie Anda</p>
                </div>
              </div>
              <button
                onClick={() => setShowCookieConsent(!showCookieConsent)}
                className="px-4 py-2 bg-white/5 rounded-xl text-white text-sm font-medium hover:bg-white/10 transition-colors"
              >
                Kelola Cookie
              </button>
            </div>

            {showCookieConsent && (
              <div className="mt-6 pt-6 border-t border-white/10">
                <div className="grid md:grid-cols-2 gap-4">
                  {cookieTypes.map((cookie, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <cookie.icon className="w-4 h-4 text-slate-400" />
                          <h4 className="text-white text-sm font-medium">{cookie.name}</h4>
                        </div>
                        {cookie.required ? (
                          <span className="text-xs bg-slate-500/20 text-slate-400 px-2 py-1 rounded-full">
                            Required
                          </span>
                        ) : (
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-purple-600"></div>
                          </label>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mb-2">{cookie.description}</p>
                      <p className="text-xs text-slate-500">Durasi: {cookie.duration}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Contact Section */}
        <div className="mt-8 bg-gradient-to-r from-purple-600 via-purple-500 to-pink-400 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Pertanyaan tentang Privasi?</h2>
              <p className="text-white/90 max-w-lg">
                Tim Data Protection Officer (DPO) kami siap menjawab pertanyaan Anda tentang privasi data.
              </p>
              
              <div className="flex flex-wrap gap-4 mt-4">
                {[
                  { icon: Mail, label: 'privacy@kirimcepat.com' },
                  { icon: Headphones, label: 'Live Chat 24/7' },
                  { icon: MessageCircle, label: 'WhatsApp DPO' }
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
                Hubungi DPO
              </Link>
              <Link
                href="/privacy-request"
                className="px-6 py-3 bg-white text-purple-600 rounded-xl font-medium hover:bg-white/90 transition-all shadow-lg"
              >
                Ajukan Permintaan Data
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>Efektif: 1 Januari 2024 | Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { 
              day: 'numeric', 
              month: 'long', 
              year: 'numeric'
            })}</span>
          </div>
          
          <div className="flex gap-4">
            <Link href="/terms" className="text-sm text-slate-500 hover:text-white transition-colors">
              Syarat & Ketentuan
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