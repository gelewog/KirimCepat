'use client'

import Link from 'next/link'
import { 
  ArrowLeft, 
  XCircle, 
  RefreshCw, 
  Clock, 
  CreditCard, 
  AlertTriangle, 
  CheckCircle, 
  Mail,
  FileText,
  Headphones,
  MessageCircle,
  Calendar,
  ChevronRight,
  HelpCircle,
  Shield,
  Zap,
  Timer,
  DollarSign,
  Percent,
  TrendingDown,
  Wallet,
  Phone,
  MessageSquare,
  LifeBuoy,
  Info,
  AlertCircle,
  CheckCircle2,
  X,
  Ban,
  Truck,
  Package,
  MapPin,
  User,
  Users,
  Building,
  Home,
  Briefcase,
  Scale,
  Gavel,
  FileCheck,
  FileWarning,
  FileX,
  FileClock,
  FileSignature,
  FileDigit,
  Clipboard,
  ClipboardCheck,
  ClipboardX,
  ClipboardList,
  ThumbsUp,
  ThumbsDown,
  Star,
  Award,
  ShieldCheck,
  ShieldX,
  Bell,
  BellRing,
  BellOff,
  Download,
  Upload,
  Printer,
  Share2,
  Bookmark,
  BookOpen,
  PenTool,
  Settings,
  Sliders,
  Filter,
  Search,
  Eye,
  EyeOff,
  Lock,
  Unlock
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { useState } from 'react'

export default function CancellationPage() {
  const [activeTab, setActiveTab] = useState('overview')
  const [selectedOrderId, setSelectedOrderId] = useState('')
  const [showSimulator, setShowSimulator] = useState(false)

  const stats = [
    { icon: Clock, label: 'Waktu Proses', value: '1-5 Hari', color: 'blue' },
    { icon: Percent, label: 'Biaya Admin', value: 'Rp 5K - 25K', color: 'green' },
    { icon: CheckCircle, label: 'Pembatalan Gratis', value: 'Sebelum diambil', color: 'purple' },
    { icon: RefreshCw, label: 'Pengajuan per Hari', value: '500+', color: 'cyan' }
  ]

  const cancellationSteps = [
    {
      step: 1,
      title: 'Login ke Akun',
      description: 'Masuk ke akun Kirim Cepat Anda',
      details: ['Gunakan email dan password', 'Atau login dengan OTP'],
      icon: User,
      duration: '1 menit',
      color: 'blue'
    },
    {
      step: 2,
      title: 'Pilih Pesanan',
      description: 'Buka menu "Riwayat Pengiriman"',
      details: ['Cek status pesanan', 'Pastikan status bisa dibatalkan'],
      icon: ClipboardList,
      duration: '2 menit',
      color: 'cyan'
    },
    {
      step: 3,
      title: 'Ajukan Pembatalan',
      description: 'Klik tombol "Batalkan" dan isi alasan',
      details: ['Pilih alasan pembatalan', 'Tambahkan keterangan jika perlu'],
      icon: FileSignature,
      duration: '3 menit',
      color: 'purple'
    },
    {
      step: 4,
      title: 'Konfirmasi',
      description: 'Konfirmasi pembatalan Anda',
      details: ['Periksa ringkasan', 'Klik "Konfirmasi"'],
      icon: ClipboardCheck,
      duration: '1 menit',
      color: 'green'
    },
    {
      step: 5,
      title: 'Proses Refund',
      description: 'Dana akan dikembalikan',
      details: ['Sesuai metode pembayaran', 'Terima notifikasi'],
      icon: RefreshCw,
      duration: '1-5 hari',
      color: 'orange'
    }
  ]

  const feeStructure = [
    {
      stage: 'Sebelum Pick-up',
      condition: 'Status "Menunggu" atau "Dijadwalkan"',
      fee: 'Gratis',
      refund: '100%',
      timeline: '1-2 hari',
      icon: Clock,
      color: 'green',
      eligible: true
    },
    {
      stage: 'Kurir Tiba',
      condition: 'Kurir sudah di lokasi, paket belum discan',
      fee: 'Rp 5.000 - Rp 10.000',
      refund: '90-95%',
      timeline: '2-3 hari',
      icon: Truck,
      color: 'yellow',
      eligible: true
    },
    {
      stage: 'Proses Sortir',
      condition: 'Paket sudah di cabang sortir',
      fee: 'Rp 15.000 - Rp 25.000',
      refund: '75-85%',
      timeline: '3-5 hari',
      icon: Package,
      color: 'orange',
      eligible: true
    },
    {
      stage: 'Dalam Perjalanan',
      condition: 'Paket sedang menuju tujuan',
      fee: 'Tidak dapat dibatalkan',
      refund: '0%',
      timeline: '-',
      icon: Ban,
      color: 'red',
      eligible: false
    },
    {
      stage: 'Telah Sampai',
      condition: 'Paket sudah diterima penerima',
      fee: 'Tidak dapat dibatalkan',
      refund: '0%',
      timeline: '-',
      icon: XCircle,
      color: 'red',
      eligible: false
    }
  ]

  const refundMethods = [
    {
      method: 'Saldo Kirim Cepat',
      icon: Wallet,
      time: '1-2 jam',
      fee: 'Gratis',
      min: 'Rp 1.000',
      max: 'Rp 10.000.000',
      notes: 'Langsung masuk ke saldo akun',
      color: 'green',
      popular: true
    },
    {
      method: 'Kartu Kredit/Debit',
      icon: CreditCard,
      time: '3-7 hari',
      fee: 'Gratis',
      min: 'Rp 5.000',
      max: 'Rp 25.000.000',
      notes: 'Kembali ke kartu yang sama',
      color: 'blue',
      popular: false
    },
    {
      method: 'Transfer Bank',
      icon: Building,
      time: '5-7 hari',
      fee: 'Rp 2.500',
      min: 'Rp 10.000',
      max: 'Rp 50.000.000',
      notes: 'Ke rekening atas nama pemilik',
      color: 'purple',
      popular: false
    },
    {
      method: 'E-Wallet',
      icon: Phone,
      time: '1-2 hari',
      fee: 'Rp 1.000',
      min: 'Rp 5.000',
      max: 'Rp 10.000.000',
      notes: 'OVO, GoPay, DANA, LinkAja',
      color: 'cyan',
      popular: false
    }
  ]

  const reasons = [
    'Berubah pikiran',
    'Kesalahan alamat',
    'Kesalahan berat/dimensi',
    'Barang belum siap',
    'Pengiriman dibatalkan penerima',
    'Menemukan jasa lain lebih murah',
    'Kendala pembayaran',
    'Lainnya'
  ]

  const faqItems = [
    {
      question: 'Apakah semua pesanan bisa dibatalkan?',
      answer: 'Tidak. Pesanan hanya bisa dibatalkan sebelum status "Dalam Perjalanan". Cek status di halaman riwayat pengiriman.'
    },
    {
      question: 'Berapa lama refund diproses?',
      answer: 'Tergantung metode: Saldo Kirim Cepat (1-2 jam), E-Wallet (1-2 hari), Kartu Kredit (3-7 hari), Transfer Bank (5-7 hari).'
    },
    {
      question: 'Apakah ada biaya pembatalan?',
      answer: 'Gratis jika sebelum pick-up. Setelah kurir tiba, dikenakan biaya administrasi Rp 5.000 - Rp 25.000 tergantung tahapan.'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Premium Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-80 h-80 bg-red-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-red-600/5 to-orange-600/5 rounded-full blur-3xl" />
        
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
            <span className="text-white">Kebijakan Pembatalan</span>
          </nav>
        </div>

        {/* Hero Section */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-red-600 via-red-500 to-orange-400 p-8 lg:p-12">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                <XCircle className="w-4 h-4" />
                Prosedur Pembatalan Mudah
              </div>
              
              <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">
                Kebijakan{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-orange-100">
                  Pembatalan
                </span>
              </h1>
              
              <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                Prosedur dan ketentuan pembatalan pengiriman yang jelas, adil, 
                dan transparan untuk memberikan pengalaman terbaik bagi pengguna.
              </p>

              <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Proses Online</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Refund Otomatis</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">24/7 Support</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Cek Status Pembatalan
                </h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Masukkan No. Resi atau Order ID"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/50 focus:outline-none focus:border-white/30"
                    value={selectedOrderId}
                    onChange={(e) => setSelectedOrderId(e.target.value)}
                  />
                  <button className="w-full px-4 py-2 bg-white text-red-600 rounded-lg font-medium hover:bg-white/90 transition-colors">
                    Lacak Status
                  </button>
                  <p className="text-xs text-white/60 text-center">
                    Masukkan nomor resi untuk cek status pembatalan
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => {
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

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide">
          {[
            { id: 'overview', label: 'Ringkasan', icon: FileText },
            { id: 'steps', label: 'Cara Membatalkan', icon: ClipboardList },
            { id: 'fees', label: 'Biaya Pembatalan', icon: DollarSign },
            { id: 'refund', label: 'Pengembalian Dana', icon: RefreshCw },
            { id: 'faq', label: 'Tanya Jawab', icon: HelpCircle }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-red-500 to-orange-400 text-white shadow-lg shadow-red-500/25'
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
              {/* Quick Summary */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-2xl border border-green-500/20 p-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                    Dapat Dibatalkan
                  </h3>
                  <ul className="space-y-2">
                    {[
                      'Status "Menunggu Pick-up"',
                      'Status "Dijadwalkan"',
                      'Kurir belum scan paket',
                      'Paket belum masuk sortir'
                    ].map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
                        <CheckCircle className="w-4 h-4 text-green-400 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-gradient-to-br from-red-500/10 to-orange-500/5 rounded-2xl border border-red-500/20 p-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <XCircle className="w-5 h-5 text-red-400" />
                    Tidak Dapat Dibatalkan
                  </h3>
                  <ul className="space-y-2">
                    {[
                      'Status "Dalam Perjalanan"',
                      'Status "Telah Sampai"',
                      'Paket sudah discan kurir',
                      'Paket di tangan penerima'
                    ].map((item, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-slate-300">
                        <XCircle className="w-4 h-4 text-red-400 mt-0.5 flex-shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Important Notes */}
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  Catatan Penting
                </h3>
                <div className="space-y-3">
                  {[
                    'Pembatalan hanya dapat dilakukan oleh pemilik akun yang melakukan pemesanan',
                    'Dana refund akan dikembalikan ke metode pembayaran asli',
                    'Biaya administrasi tidak dapat dikembalikan jika pembatalan di luar masa gratis',
                    'Simpan bukti pembatalan untuk referensi',
                    'Proses refund dimulai setelah pembatalan disetujui sistem'
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-3 text-sm text-slate-300">
                      <Info className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Quick Action */}
              <button
                onClick={() => setShowSimulator(!showSimulator)}
                className="w-full bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-2xl border border-blue-500/20 p-4 hover:bg-blue-500/30 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Timer className="w-5 h-5 text-blue-400" />
                    <span className="text-white font-medium">Simulasi Biaya Pembatalan</span>
                  </div>
                  <ChevronRight className={`w-5 h-5 text-blue-400 transition-transform ${showSimulator ? 'rotate-90' : ''}`} />
                </div>
              </button>

              {/* Simulator */}
              {showSimulator && (
                <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                  <h3 className="text-white font-semibold mb-4">Simulasi Biaya Pembatalan</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm text-slate-400 mb-2 block">Pilih Tahap Pembatalan:</label>
                      <select className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white">
                        {feeStructure.map((fee, index) => (
                          <option key={index} value={fee.stage} disabled={!fee.eligible} className="bg-slate-800">
                            {fee.stage} - {fee.eligible ? fee.fee : 'Tidak dapat dibatalkan'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-sm text-slate-400 mb-2 block">Nominal Pengiriman (Rp):</label>
                      <input type="number" placeholder="Contoh: 50000" className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white" />
                    </div>
                    <div className="bg-white/5 rounded-xl p-4">
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-slate-400">Biaya Awal:</span>
                        <span className="text-white">Rp 50.000</span>
                      </div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-slate-400">Biaya Admin:</span>
                        <span className="text-red-400">Rp 10.000</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-white/10">
                        <span className="text-sm font-semibold text-white">Total Refund:</span>
                        <span className="text-lg font-bold text-green-400">Rp 40.000</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'steps' && (
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-cyan-400" />
                Langkah-Langkah Pembatalan
              </h2>

              <div className="relative">
                {/* Progress Line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 via-cyan-500 to-green-500 hidden md:block" />
                
                <div className="space-y-6">
                  {cancellationSteps.map((step, index) => {
                    const Icon = step.icon
                    const colors = {
                      blue: 'text-blue-400 bg-blue-400/10',
                      cyan: 'text-cyan-400 bg-cyan-400/10',
                      purple: 'text-purple-400 bg-purple-400/10',
                      green: 'text-green-400 bg-green-400/10',
                      orange: 'text-orange-400 bg-orange-400/10'
                    }
                    return (
                      <div key={index} className="relative flex flex-col md:flex-row gap-6">
                        <div className="relative z-10 flex items-center justify-center w-12 h-12 bg-gradient-to-r from-red-500 to-orange-400 rounded-xl text-white font-bold flex-shrink-0">
                          {step.step}
                        </div>
                        
                        <div className="flex-1 bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-all">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 ${colors[step.color]} rounded-lg`}>
                                <Icon className={`w-5 h-5 text-${step.color}-400`} />
                              </div>
                              <h3 className="text-white font-semibold">{step.title}</h3>
                            </div>
                            <span className="text-xs bg-orange-500/20 text-orange-400 px-2 py-1 rounded-full">
                              {step.duration}
                            </span>
                          </div>
                          
                          <p className="text-sm text-slate-400 mb-2">{step.description}</p>
                          
                          <ul className="space-y-1">
                            {step.details.map((detail, idx) => (
                              <li key={idx} className="text-xs text-slate-500 flex items-center gap-2">
                                <CheckCircle className="w-3 h-3 text-green-400" />
                                {detail}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Visual Guide */}
              <div className="mt-6 p-4 bg-blue-500/10 rounded-xl">
                <h4 className="text-white font-medium mb-2 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-blue-400" />
                  Panduan Visual
                </h4>
                <div className="grid md:grid-cols-4 gap-2">
                  {['Dashboard', 'Riwayat', 'Detail', 'Konfirmasi'].map((item, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-2 text-center">
                      <p className="text-xs text-slate-400">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'fees' && (
            <>
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-yellow-400" />
                  Struktur Biaya Pembatalan
                </h2>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 text-slate-400 font-medium">Tahap</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Kondisi</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Biaya</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Refund</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Timeline</th>
                      </tr>
                    </thead>
                    <tbody>
                      {feeStructure.map((fee, index) => {
                        const colors = {
                          green: 'text-green-400',
                          yellow: 'text-yellow-400',
                          orange: 'text-orange-400',
                          red: 'text-red-400'
                        }
                        return (
                          <tr key={index} className="border-b border-white/5">
                            <td className="py-3 text-white">{fee.stage}</td>
                            <td className="py-3 text-slate-300 text-sm">{fee.condition}</td>
                            <td className={`py-3 ${colors[fee.color]} font-medium`}>{fee.fee}</td>
                            <td className={`py-3 ${fee.eligible ? 'text-green-400' : 'text-red-400'}`}>{fee.refund}</td>
                            <td className="py-3 text-slate-300">{fee.timeline}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-yellow-500/10 rounded-2xl border border-yellow-500/20 p-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-yellow-400 mt-0.5" />
                  <div>
                    <h3 className="text-white font-semibold mb-2">Informasi Tambahan</h3>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li>• Biaya administrasi bersifat non-refundable</li>
                      <li>• Perhitungan refund berdasarkan nilai setelah dipotong biaya admin</li>
                      <li>• Untuk COD, refund tidak termasuk biaya COD yang sudah diproses</li>
                      <li>• Biaya asuransi tidak dapat dikembalikan jika klaim sudah diproses</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'refund' && (
            <>
              <div className="grid md:grid-cols-2 gap-6">
                {refundMethods.map((method, index) => {
                  const Icon = method.icon
                  const colors = {
                    green: 'text-green-400 bg-green-400/10 border-green-500/20',
                    blue: 'text-blue-400 bg-blue-400/10 border-blue-500/20',
                    purple: 'text-purple-400 bg-purple-400/10 border-purple-500/20',
                    cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-500/20'
                  }
                  return (
                    <div key={index} className={`bg-gradient-to-br from-${method.color}-500/5 to-transparent rounded-2xl border ${colors[method.color]} p-5`}>
                      <div className="flex items-start justify-between mb-3">
                        <div className={`p-2 ${colors[method.color]} rounded-lg`}>
                          <Icon className={`w-5 h-5 text-${method.color}-400`} />
                        </div>
                        {method.popular && (
                          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                            Tercepat
                          </span>
                        )}
                      </div>
                      <h3 className="text-white font-semibold mb-2">{method.method}</h3>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Waktu:</span>
                          <span className="text-white">{method.time}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Biaya:</span>
                          <span className="text-white">{method.fee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Min/Max:</span>
                          <span className="text-white">{method.min} - {method.max}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-3">{method.notes}</p>
                    </div>
                  )
                })}
              </div>

              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-3">Alur Refund</h3>
                <div className="grid md:grid-cols-4 gap-2">
                  {[
                    { step: 'Pembatalan Disetujui', time: 'H+0' },
                    { step: 'Verifikasi', time: 'H+1' },
                    { step: 'Proses Refund', time: 'H+2-4' },
                    { step: 'Dana Masuk', time: 'H+5-7' }
                  ].map((item, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-3 text-center">
                      <p className="text-xs text-slate-400">{item.step}</p>
                      <p className="text-sm text-white font-semibold mt-1">{item.time}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'faq' && (
            <div className="space-y-4">
              {faqItems.map((item, index) => (
                <div key={index} className="bg-slate-800/30 rounded-2xl border border-white/5 p-5 hover:bg-slate-800/40 transition-all">
                  <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <HelpCircle className="w-4 h-4 text-red-400" />
                    {item.question}
                  </h3>
                  <p className="text-sm text-slate-400 pl-6">{item.answer}</p>
                </div>
              ))}

              {/* More Questions */}
              <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 rounded-2xl border border-white/5 p-5">
                <h3 className="text-white font-semibold mb-3">Pertanyaan Lain?</h3>
                <p className="text-sm text-slate-400 mb-4">
                  Tim customer service kami siap membantu menjawab pertanyaan Anda seputar pembatalan.
                </p>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 text-red-400 hover:text-red-300 transition-colors text-sm"
                >
                  Hubungi Kami
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-gradient-to-r from-red-600 via-red-500 to-orange-400 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Butuh Bantuan Pembatalan?</h2>
              <p className="text-white/90 max-w-lg">
                Tim customer service kami siap membantu proses pembatalan Anda. Hubungi kami melalui:
              </p>
              
              <div className="flex flex-wrap gap-4 mt-4">
                {[
                  { icon: Headphones, label: 'Live Chat' },
                  { icon: MessageCircle, label: 'WhatsApp' },
                  { icon: Mail, label: 'Email' }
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
                Hubungi Kami
              </Link>
              <Link
                href="/cancellation-request"
                className="px-6 py-3 bg-white text-red-600 rounded-xl font-medium hover:bg-white/90 transition-all shadow-lg"
              >
                Ajukan Pembatalan
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>Efektif: 1 Januari 2024 | Diperbarui: {new Date().toLocaleDateString('id-ID')}</span>
          </div>
          
          <div className="flex gap-4">
            <Link href="/terms" className="text-sm text-slate-500 hover:text-white transition-colors">
              Syarat & Ketentuan
            </Link>
            <Link href="/privacy" className="text-sm text-slate-500 hover:text-white transition-colors">
              Kebijakan Privasi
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