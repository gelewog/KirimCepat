'use client'

import Link from 'next/link'
import { 
  ArrowLeft, 
  RefreshCw, 
  FileText, 
  Clock, 
  CreditCard, 
  CheckCircle, 
  AlertTriangle, 
  Wallet,
  Headphones,
  Mail,
  MessageCircle,
  FileSearch,
  HelpCircle,
  ChevronRight,
  Calendar,
  Shield,
  ShieldCheck,
  ShieldX,
  TrendingUp,
  Award,
  ThumbsUp,
  FileCheck,
  Timer,
  Percent,
  Building,
  Smartphone
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { useState } from 'react'

export default function RefundPage() {
  const [activeTab, setActiveTab] = useState('overview')

  const refundStats = [
    { icon: TrendingUp, label: 'Tingkat Keberhasilan', value: '98.5%', color: 'green' },
    { icon: Clock, label: 'Rata-rata Pemrosesan', value: '2.4 Hari', color: 'blue' },
    { icon: ThumbsUp, label: 'Kepuasan Pelanggan', value: '4.8/5.0', color: 'purple' },
    { icon: ShieldCheck, label: 'Klaim Disetujui', value: '95%', color: 'cyan' }
  ]

  const refundMethods = [
    { 
      id: 'wallet',
      icon: Wallet, 
      name: 'Saldo Kirim Cepat', 
      time: '1-2 Jam', 
      fee: 'Gratis',
      min: 'Min. Rp 1.000',
      max: 'Maks. Rp 10.000.000',
      description: 'Langsung masuk ke saldo akun Anda, bisa digunakan untuk transaksi berikutnya',
      color: 'green',
      bg: 'from-green-500/10 to-emerald-500/5',
      border: 'border-green-500/20'
    },
    { 
      id: 'card',
      icon: CreditCard, 
      name: 'Kartu Kredit/Debit', 
      time: '3-7 Hari', 
      fee: 'Gratis',
      min: 'Min. Rp 5.000',
      max: 'Maks. Rp 25.000.000',
      description: 'Pengembalian ke kartu yang sama dengan metode pembayaran awal',
      color: 'blue',
      bg: 'from-blue-500/10 to-indigo-500/5',
      border: 'border-blue-500/20'
    },
    { 
      id: 'bank',
      icon: Building, 
      name: 'Transfer Bank', 
      time: '5-7 Hari', 
      fee: 'Rp 2.500',
      min: 'Min. Rp 10.000',
      max: 'Maks. Rp 50.000.000',
      description: 'Transfer ke rekening bank atas nama pemilik akun',
      color: 'cyan',
      bg: 'from-cyan-500/10 to-blue-500/5',
      border: 'border-cyan-500/20'
    },
    { 
      id: 'ewallet',
      icon: Smartphone, 
      name: 'E-Wallet', 
      time: '1-2 Hari', 
      fee: 'Rp 1.000',
      min: 'Min. Rp 5.000',
      max: 'Maks. Rp 10.000.000',
      description: 'OVO, GoPay, DANA, LinkAja, ShopeePay',
      color: 'purple',
      bg: 'from-purple-500/10 to-pink-500/5',
      border: 'border-purple-500/20'
    }
  ]

  const refundConditions = [
    {
      type: 'qualified',
      icon: CheckCircle,
      color: 'green',
      conditions: [
        { title: 'Paket Hilang', desc: 'Paket tidak ditemukan dalam proses pengiriman', compensation: '100% + Biaya Kirim' },
        { title: 'Paket Rusak Parah', desc: 'Kerusakan >70% pada isi paket', compensation: '100% + Biaya Kirim' },
        { title: 'Pengiriman Terlambat', desc: 'Terlambat >3 hari dari estimasi', compensation: '50% dari Biaya Kirim' },
        { title: 'Pembatalan Sebelum Diambil', desc: 'Status masih "MENUNGGU DIAMBIL"', compensation: '100% tanpa potongan' },
        { title: 'Double Charge', desc: 'Pembayaran ganda terdeteksi', compensation: 'Kelebihan pembayaran' }
      ]
    },
    {
      type: 'unqualified',
      icon: ShieldX,
      color: 'yellow',
      conditions: [
        { title: 'Paket Ditolak Penerima', desc: 'Tanpa alasan yang sah sesuai ketentuan' },
        { title: 'Alamat Tidak Lengkap', desc: 'Kesalahan alamat dari pengirim' },
        { title: 'Penerima Tidak Dapat Dihubungi', desc: 'Nomor tidak aktif/salah' },
        { title: 'Force Majeure', desc: 'Bencana alam, kerusuhan, dll' },
        { title: 'Paket Berisi Barang Terlarang', desc: 'Melanggar ketentuan pengiriman' }
      ]
    }
  ]

  const submissionSteps = [
    {
      icon: Headphones,
      title: 'Hubungi Customer Service',
      desc: 'Laporkan masalah melalui live chat, email, atau WhatsApp',
      details: ['Live Chat: 24/7', 'Email: support@kirimcepat.com', 'WhatsApp: +62 812-3456-7890'],
      time: '5-10 menit'
    },
    {
      icon: FileSearch,
      title: 'Verifikasi Masalah',
      desc: 'Tim kami akan memverifikasi laporan Anda',
      details: ['Cek status pengiriman', 'Konfirmasi dengan kurir', 'Validasi dokumen'],
      time: '1-2 jam'
    },
    {
      icon: FileCheck,
      title: 'Pengajuan Refund',
      desc: 'Jika disetujui, refund akan diproses',
      details: ['Konfirmasi metode refund', 'Tanda tangan digital', 'Nomor referensi refund'],
      time: '2-4 jam'
    },
    {
      icon: Wallet,
      title: 'Dana Diterima',
      desc: 'Dana masuk ke rekening/saldo Anda',
      details: ['Notifikasi email/SMS', 'Cek status refund', 'Bukti transfer'],
      time: 'Sesuai metode'
    }
  ]

  const faqItems = [
    {
      question: 'Berapa lama proses refund selesai?',
      answer: 'Waktu pemrosesan bervariasi tergantung metode: Saldo Kirim Cepat (1-2 jam), E-Wallet (1-2 hari), Kartu Kredit (3-7 hari), Transfer Bank (5-7 hari).'
    },
    {
      question: 'Apakah ada biaya untuk pengajuan refund?',
      answer: 'Tidak ada biaya untuk pengajuan refund. Biaya administrasi hanya berlaku untuk metode transfer bank dan e-wallet tertentu sesuai kebijakan bank/penyedia jasa.'
    },
    {
      question: 'Bagaimana jika refund ditolak?',
      answer: 'Jika refund ditolak, Anda akan menerima pemberitahuan lengkap dengan alasan penolakan. Anda dapat mengajukan banding dalam 3x24 jam dengan menyertakan bukti tambahan.'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Premium Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-80 h-80 bg-green-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-green-600/5 to-cyan-600/5 rounded-full blur-3xl" />
        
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
            <span className="text-white">Kebijakan Refund</span>
          </nav>
        </div>

        {/* Hero Section */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-green-600 via-green-500 to-cyan-400 p-8 lg:p-12">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="flex-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                  <Shield className="w-4 h-4" />
                  Garansi Pengembalian Dana
                </div>
                
                <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                  Kebijakan Refund
                  <span className="block text-xl lg:text-2xl text-white/80 mt-2">
                    Kirim Cepat
                  </span>
                </h1>
                
                <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                  Kami memberikan jaminan pengembalian dana untuk setiap kendala pengiriman 
                  yang memenuhi syarat. Proses cepat, transparan, dan tanpa ribet.
                </p>

                <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
                  <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span className="text-white text-sm">Proses Mudah</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span className="text-white text-sm">Transparan</span>
                  </div>
                  <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                    <CheckCircle className="w-4 h-4 text-white" />
                    <span className="text-white text-sm">Terpercaya</span>
                  </div>
                </div>
              </div>
              
              <div className="flex-1 max-w-md">
                <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <Timer className="w-5 h-5" />
                    Estimasi Refund
                  </h3>
                  <div className="space-y-3">
                    {refundMethods.slice(0, 3).map((method, index) => (
                      <div key={index} className="flex justify-between items-center pb-2 border-b border-white/10">
                        <span className="text-white/80">{method.name}</span>
                        <span className="text-white font-semibold">{method.time}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/10">
                    <p className="text-sm text-white/60 text-center">
                      *Terhitung sejak refund disetujui
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {refundStats.map((stat, index) => {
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
            { id: 'overview', label: 'Ringkasan Refund', icon: FileText },
            { id: 'conditions', label: 'Syarat & Ketentuan', icon: ShieldCheck },
            { id: 'methods', label: 'Metode Refund', icon: Wallet },
            { id: 'steps', label: 'Cara Pengajuan', icon: FileSearch },
            { id: 'faq', label: 'Tanya Jawab', icon: HelpCircle }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-green-500 to-cyan-400 text-white shadow-lg shadow-green-500/25'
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
              {/* General Terms */}
              <div className="group bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-white/5 p-6 hover:bg-slate-800/40 transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-green-500/20 rounded-xl group-hover:scale-110 transition-transform">
                    <FileText className="w-5 h-5 text-green-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Ketentuan Umum Refund</h2>
                </div>
                
                <p className="text-slate-300 mb-6 leading-relaxed">
                  Kirim Cepat berkomitmen untuk memberikan pengalaman pengiriman yang terbaik. 
                  Jika terjadi masalah dengan pengiriman Anda, kami memiliki kebijakan pengembalian dana yang jelas 
                  dan transparan untuk melindungi hak Anda sebagai pelanggan.
                </p>

                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    {
                      title: 'Waktu Pengajuan',
                      desc: 'Maksimal 3x24 jam setelah masalah terjadi',
                      icon: Clock,
                      color: 'blue'
                    },
                    {
                      title: 'Dokumen Pendukung',
                      desc: 'Bukti foto, resi, dan dokumen relevan',
                      icon: FileText,
                      color: 'purple'
                    },
                    {
                      title: 'Verifikasi',
                      desc: 'Tim akan memverifikasi dalam 1-2 hari kerja',
                      icon: FileSearch,
                      color: 'cyan'
                    },
                    {
                      title: 'Pencairan Dana',
                      desc: 'Sesuai metode pembayaran yang dipilih',
                      icon: Wallet,
                      color: 'green'
                    }
                  ].map((item, index) => {
                    const Icon = item.icon
                    const colors = {
                      blue: 'text-blue-400 bg-blue-400/10',
                      purple: 'text-purple-400 bg-purple-400/10',
                      cyan: 'text-cyan-400 bg-cyan-400/10',
                      green: 'text-green-400 bg-green-400/10'
                    }
                    return (
                      <div key={index} className="bg-white/5 rounded-xl p-4 flex items-start gap-3">
                        <div className={`w-8 h-8 rounded-lg ${colors[item.color]} flex items-center justify-center flex-shrink-0`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="text-white font-medium text-sm">{item.title}</h3>
                          <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 rounded-2xl border border-blue-500/20 p-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-blue-400" />
                    Perlindungan Pengiriman
                  </h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Setiap pengiriman Anda dilindungi oleh asuransi pengiriman hingga Rp 5.000.000 secara otomatis.
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Nilai Perlindungan</span>
                    <span className="text-white font-semibold">Rp 5.000.000</span>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/5 rounded-2xl border border-purple-500/20 p-6">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <Award className="w-5 h-5 text-purple-400" />
                    Garansi Kepuasan
                  </h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Kami menjamin kepuasan Anda. Jika tidak puas dengan layanan, kami akan proses refund Anda.
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-500">Rating Kepuasan</span>
                    <span className="text-white font-semibold">4.8/5.0</span>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'conditions' && (
            <div className="grid md:grid-cols-2 gap-6">
              {/* Qualified Conditions */}
              <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/5 rounded-2xl border border-green-500/20 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-green-500/20 rounded-xl">
                    <CheckCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Kualifikasi Refund</h2>
                </div>

                <div className="space-y-4">
                  {refundConditions[0].conditions.map((item, index) => (
                    <div key={index} className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-white font-medium">{item.title}</h3>
                        {item.compensation && (
                          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded-full">
                            {item.compensation}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-400">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Unqualified Conditions */}
              <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/5 rounded-2xl border border-yellow-500/20 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-yellow-500/20 rounded-xl">
                    <ShieldX className="w-5 h-5 text-yellow-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Tidak Dapat Refund</h2>
                </div>

                <div className="space-y-4">
                  {refundConditions[1].conditions.map((item, index) => (
                    <div key={index} className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all">
                      <h3 className="text-white font-medium mb-1">{item.title}</h3>
                      <p className="text-sm text-slate-400">{item.desc}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-yellow-500/10 rounded-xl">
                  <p className="text-sm text-slate-300 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                    <span>
                      Untuk kondisi force majeure, kami akan memberikan kompensasi sesuai kebijakan 
                      yang berlaku dan situasi yang terjadi.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'methods' && (
            <div className="space-y-6">
              {/* Refund Methods Grid */}
              <div className="grid md:grid-cols-2 gap-6">
                {refundMethods.map((method) => {
                  const Icon = method.icon
                  const colors = {
                    green: 'text-green-400 bg-green-400/10 border-green-500/20',
                    blue: 'text-blue-400 bg-blue-400/10 border-blue-500/20',
                    cyan: 'text-cyan-400 bg-cyan-400/10 border-cyan-500/20',
                    purple: 'text-purple-400 bg-purple-400/10 border-purple-500/20'
                  }
                  return (
                    <div 
                      key={method.id} 
                      className={`bg-gradient-to-br ${method.bg} rounded-2xl border ${method.border} p-6 hover:shadow-lg transition-all`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className={`p-3 ${colors[method.color]} rounded-xl`}>
                          <Icon className="w-6 h-6" />
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${colors[method.color]}`}>
                          {method.time}
                        </span>
                      </div>

                      <h3 className="text-white font-semibold text-lg mb-2">{method.name}</h3>
                      <p className="text-sm text-slate-400 mb-4">{method.description}</p>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-slate-500">Biaya Admin</span>
                          <span className="text-white font-medium">{method.fee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Minimal</span>
                          <span className="text-white font-medium">{method.min}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Maksimal</span>
                          <span className="text-white font-medium">{method.max}</span>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/10">
                        <div className="flex items-center gap-2 text-xs text-slate-400">
                          <CheckCircle className="w-3 h-3 text-green-400" />
                          <span>Proses otomatis setelah verifikasi</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Comparison Note */}
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Percent className="w-5 h-5 text-cyan-400" />
                  Perbandingan Metode Refund
                </h3>
                <p className="text-sm text-slate-400 mb-4">
                  Pilih metode refund yang paling sesuai dengan kebutuhan Anda. Saldo Kirim Cepat 
                  adalah metode tercepat untuk mendapatkan dana kembali.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-2 text-slate-400 font-medium">Metode</th>
                        <th className="text-left py-2 text-slate-400 font-medium">Kecepatan</th>
                        <th className="text-left py-2 text-slate-400 font-medium">Biaya</th>
                        <th className="text-left py-2 text-slate-400 font-medium">Limit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {refundMethods.map((method, index) => (
                        <tr key={index} className="border-b border-white/5">
                          <td className="py-2 text-white">{method.name}</td>
                          <td className="py-2 text-slate-300">{method.time}</td>
                          <td className="py-2 text-slate-300">{method.fee}</td>
                          <td className="py-2 text-slate-300">{method.max}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'steps' && (
            <>
              {/* Submission Steps */}
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h2 className="text-xl font-semibold text-white mb-6">Cara Mengajukan Refund</h2>
                
                <div className="relative">
                  {/* Progress Line */}
                  <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-green-500 via-cyan-500 to-blue-500 hidden md:block" />
                  
                  <div className="space-y-8">
                    {submissionSteps.map((step, index) => {
                      const Icon = step.icon
                      return (
                        <div key={index} className="relative flex flex-col md:flex-row gap-6">
                          <div className="relative z-10 flex items-center justify-center w-12 h-12 bg-gradient-to-r from-green-500 to-cyan-400 rounded-xl text-white font-bold flex-shrink-0">
                            {index + 1}
                          </div>
                          
                          <div className="flex-1 bg-white/5 rounded-xl p-6 hover:bg-white/10 transition-all">
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-500/20 rounded-lg">
                                  <Icon className="w-5 h-5 text-green-400" />
                                </div>
                                <h3 className="text-white font-semibold">{step.title}</h3>
                              </div>
                              <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded-full">
                                {step.time}
                              </span>
                            </div>
                            
                            <p className="text-sm text-slate-400 mb-3">{step.desc}</p>
                            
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
              </div>

              {/* Required Documents */}
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-4">Dokumen yang Diperlukan</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    'Nomor Resi Pengiriman',
                    'Foto Bukti Kerusakan (jika ada)',
                    'Screenshot Bukti Pembayaran',
                    'KTP Pemilik Akun',
                    'Nomor Rekening Tujuan',
                    'Form Pengajuan Refund'
                  ].map((doc, index) => (
                    <div key={index} className="bg-white/5 rounded-lg p-3 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-cyan-400" />
                      <span className="text-sm text-slate-300">{doc}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'faq' && (
            <div className="space-y-4">
              {faqItems.map((item, index) => (
                <div key={index} className="bg-slate-800/30 rounded-2xl border border-white/5 p-6 hover:bg-slate-800/40 transition-all">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-green-400" />
                    {item.question}
                  </h3>
                  <p className="text-slate-400 pl-7">{item.answer}</p>
                </div>
              ))}

              {/* Additional FAQ Link */}
              <div className="text-center mt-6">
                <Link 
                  href="/faq" 
                  className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors"
                >
                  Lihat semua pertanyaan FAQ
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-gradient-to-r from-green-600 via-green-500 to-cyan-400 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Butuh Bantuan Refund?</h2>
              <p className="text-white/90 max-w-lg">
                Tim dukungan kami siap membantu proses refund Anda. Hubungi kami melalui channel berikut:
              </p>
              
              <div className="flex flex-wrap gap-4 mt-4">
                {[
                  { icon: Headphones, label: 'Live Chat', active: true },
                  { icon: Mail, label: 'Email', active: true },
                  { icon: MessageCircle, label: 'WhatsApp', active: true }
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
                href="/help"
                className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl text-white font-medium hover:bg-white/30 transition-all border border-white/30"
              >
                Ajukan Refund
              </Link>
              <Link
                href="/track-refund"
                className="px-6 py-3 bg-white text-green-600 rounded-xl font-medium hover:bg-white/90 transition-all shadow-lg"
              >
                Lacak Refund
              </Link>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10">
          <div className="flex items-center gap-4 text-sm text-slate-500">
            <Calendar className="w-4 h-4" />
            <span>Terakhir diperbarui: {new Date().toLocaleDateString('id-ID', { 
              day: 'numeric', 
              month: 'long', 
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })} WIB</span>
          </div>
          
          <div className="flex gap-4">
            <Link href="/terms" className="text-sm text-slate-500 hover:text-white transition-colors">
              Syarat & Ketentuan
            </Link>
            <Link href="/privacy" className="text-sm text-slate-500 hover:text-white transition-colors">
              Kebijakan Privasi
            </Link>
            <Link href="/cancellation" className="text-sm text-slate-500 hover:text-white transition-colors">
              Kebijakan Pembatalan
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}