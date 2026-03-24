'use client'

import Link from 'next/link'
import { 
  ArrowLeft, 
  Shield, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Headphones,
  Mail,
  MessageCircle,
  FileSearch,
  RefreshCw,
  Wallet,
  CreditCard,
  HelpCircle,
  ChevronRight,
  Calendar,
  Sparkles,
  Award,
  ThumbsUp
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { useState } from 'react'

export default function PolicyPage() {
  const [activeTab, setActiveTab] = useState('cancellation')

  const policyStats = [
    { icon: Clock, label: 'Waktu Pemrosesan', value: '1-5 Hari' },
    { icon: RefreshCw, label: 'Tingkat Keberhasilan', value: '99.8%' },
    { icon: ThumbsUp, label: 'Kepuasan Pelanggan', value: '4.9/5.0' },
    { icon: Award, label: 'Komitmen Layanan', value: '24/7' }
  ]

  const refundMethods = [
    { 
      icon: Wallet, 
      name: 'Saldo Kirim Cepat', 
      time: '1-2 Jam', 
      fee: 'Gratis',
      description: 'Langsung masuk ke saldo akun Anda'
    },
    { 
      icon: CreditCard, 
      name: 'Transfer Bank', 
      time: '3-5 Hari', 
      fee: 'Rp 2.500',
      description: 'Seluruh bank di Indonesia'
    },
    { 
      icon: CreditCard, 
      name: 'E-Wallet', 
      time: '1-2 Hari', 
      fee: 'Rp 1.000',
      description: 'OVO, GoPay, DANA, LinkAja'
    }
  ]

  const faqItems = [
    {
      question: 'Bagaimana cara membatalkan pesanan?',
      answer: 'Login ke akun Anda, buka halaman "Pesanan Saya", pilih pesanan yang ingin dibatalkan, dan klik tombol "Batalkan Pesanan". Ikuti instruksi selanjutnya untuk menyelesaikan proses pembatalan.'
    },
    {
      question: 'Apakah saya bisa membatalkan pesanan setelah kurir mengambil paket?',
      answer: 'Tidak, pembatalan hanya dapat dilakukan sebelum status pesanan berubah menjadi "DIAMBIL". Setelah kurir mengambil paket, pesanan tidak dapat dibatalkan.'
    },
    {
      question: 'Berapa lama dana akan dikembalikan?',
      answer: 'Waktu pengembalian dana bervariasi tergantung metode pembayaran: Saldo Kirim Cepat (1-2 jam), E-Wallet (1-2 hari), Transfer Bank (3-5 hari).'
    }
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Premium Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-80 h-80 bg-blue-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-600/5 to-purple-600/5 rounded-full blur-3xl" />
        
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
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 p-8 lg:p-12">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                <Sparkles className="w-4 h-4" />
                Kebijakan Transparan & Terpercaya
              </div>
              
              <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                Kebijakan Pembatalan
                <span className="block text-xl lg:text-2xl text-white/80 mt-2">
                  Kirim Cepat
                </span>
              </h1>
              
              <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                Kami berkomitmen memberikan layanan terbaik dengan kebijakan yang jelas, 
                adil, dan mengutamakan kepentingan pelanggan.
              </p>
            </div>
            
            <div className="flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <FileSearch className="w-5 h-5" />
                  Ringkasan Kebijakan
                </h3>
                <div className="space-y-3 text-white/90">
                  <div className="flex justify-between items-center pb-2 border-b border-white/10">
                    <span>Pembatalan Gratis</span>
                    <span className="font-semibold text-green-300">Sebelum DIAMBIL</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-white/10">
                    <span>Biaya Administrasi</span>
                    <span className="font-semibold">Rp 5.000 - Rp 25.000</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Pengembalian Dana</span>
                    <span className="font-semibold">1-5 Hari Kerja</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {policyStats.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div key={index} className="bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-white/5 p-4 text-center hover:bg-white/5 transition-all group">
                <Icon className="w-6 h-6 text-blue-400 mx-auto mb-2 group-hover:scale-110 transition-transform" />
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-xs text-slate-400 mt-1">{stat.label}</p>
              </div>
            )
          })}
        </div>

        {/* Tab Navigation */}
        <div className="flex overflow-x-auto gap-2 mb-6 pb-2 scrollbar-hide">
          {[
            { id: 'cancellation', label: 'Kebijakan Pembatalan', icon: FileText },
            { id: 'refund', label: 'Metode Pengembalian', icon: RefreshCw },
            { id: 'faq', label: 'Tanya Jawab', icon: HelpCircle }
          ].map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg shadow-blue-500/25'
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
          {activeTab === 'cancellation' && (
            <>
              {/* General Terms */}
              <div className="group bg-slate-800/30 backdrop-blur-sm rounded-2xl border border-white/5 p-6 hover:bg-slate-800/40 transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-blue-500/20 rounded-xl group-hover:scale-110 transition-transform">
                    <FileText className="w-5 h-5 text-blue-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Ketentuan Umum</h2>
                </div>
                <p className="text-slate-300 mb-4 leading-relaxed">
                  Berikut adalah kebijakan pembatalan pengiriman barang melalui layanan Kirim Cepat. 
                  Kami berkomitmen untuk memberikan layanan terbaik bagi seluruh pelanggan kami dengan 
                  proses yang transparan dan mudah.
                </p>
                <ul className="space-y-3">
                  {[
                    'Pembatalan dapat dilakukan sebelum paket diambil oleh kurir (status "MENUNGGU_DIAMBIL")',
                    'Pengembalian dana akan diproses maksimal 1x24 jam setelah pembatalan disetujui',
                    'Biaya administrasi hanya berlaku untuk pembatalan setelah kurir dalam perjalanan',
                    'Dana akan dikembalikan sesuai metode pembayaran awal'
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-3 text-slate-300">
                      <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Two Column Layout for Conditions */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Free Cancellation */}
                <div className="group bg-gradient-to-br from-green-500/5 to-emerald-500/5 rounded-2xl border border-green-500/10 p-6 hover:border-green-500/20 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-green-500/20 rounded-xl">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                    </div>
                    <h2 className="text-xl font-semibold text-white">Pembatalan Gratis</h2>
                  </div>
                  <div className="space-y-4">
                    <p className="text-sm text-slate-400 bg-white/5 p-3 rounded-lg">
                      Berlaku jika pembatalan dilakukan sebelum status "DIAMBIL"
                    </p>
                    <ul className="space-y-3">
                      {[
                        'Status pesanan masih "MENUNGGU_DIAMBIL"',
                        'Kurir belum melakukan scan paket',
                        'Pengembalian dana 100% tanpa potongan'
                      ].map((item, index) => (
                        <li key={index} className="flex items-start gap-3 text-slate-300">
                          <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Cannot Cancel */}
                <div className="group bg-gradient-to-br from-red-500/5 to-orange-500/5 rounded-2xl border border-red-500/10 p-6 hover:border-red-500/20 transition-all">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-red-500/20 rounded-xl">
                      <XCircle className="w-5 h-5 text-red-400" />
                    </div>
                    <h2 className="text-xl font-semibold text-white">Tidak Dapat Dibatalkan</h2>
                  </div>
                  <ul className="space-y-4">
                    {[
                      { status: 'Paket sudah diambil kurir', desc: 'Status berubah menjadi "DIAMBIL"' },
                      { status: 'Paket dalam perjalanan', desc: 'Sedang menuju ke hub sorting' },
                      { status: 'Paket telah diterima', desc: 'Status "TERKIRIM" atau "SELESAI"' }
                    ].map((item, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <XCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-slate-200 font-medium">{item.status}</p>
                          <p className="text-sm text-slate-500">{item.desc}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Cancellation with Fee */}
              <div className="bg-gradient-to-br from-yellow-500/5 to-orange-500/5 rounded-2xl border border-yellow-500/10 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-yellow-500/20 rounded-xl">
                    <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Pembatalan dengan Biaya Administrasi</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {[
                    { 
                      condition: 'Kurir Tiba di Lokasi', 
                      fee: 'Rp 5.000 - Rp 10.000',
                      desc: 'Kurir sudah dalam perjalanan ke lokasi',
                      timing: 'Sebelum scan'
                    },
                    { 
                      condition: 'Diproses di Cabang', 
                      fee: 'Rp 15.000 - Rp 25.000',
                      desc: 'Paket sudah sampai di cabang',
                      timing: 'Setelah scan cabang'
                    },
                    { 
                      condition: 'Dalam Pengiriman', 
                      fee: '50% dari biaya',
                      desc: 'Paket dalam perjalanan ke tujuan',
                      timing: 'Status "IN_TRANSIT"'
                    }
                  ].map((item, index) => (
                    <div key={index} className="bg-white/5 rounded-xl p-4 hover:bg-white/10 transition-all">
                      <div className="text-yellow-400 font-semibold mb-2">{item.condition}</div>
                      <div className="text-white text-lg font-bold mb-1">{item.fee}</div>
                      <p className="text-sm text-slate-400 mb-2">{item.desc}</p>
                      <div className="text-xs text-slate-500 bg-white/5 px-2 py-1 rounded inline-block">
                        {item.timing}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === 'refund' && (
            <div className="space-y-6">
              {/* Processing Time */}
              <div className="bg-gradient-to-br from-purple-500/5 to-pink-500/5 rounded-2xl border border-purple-500/10 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-purple-500/20 rounded-xl">
                    <Clock className="w-5 h-5 text-purple-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Waktu Pemrosesan Pengembalian Dana</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                  {refundMethods.map((method, index) => {
                    const Icon = method.icon
                    return (
                      <div key={index} className="bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-all group">
                        <div className="flex items-center gap-3 mb-3">
                          <div className="p-2 bg-purple-500/20 rounded-lg group-hover:scale-110 transition-transform">
                            <Icon className="w-5 h-5 text-purple-400" />
                          </div>
                          <div>
                            <h3 className="text-white font-semibold">{method.name}</h3>
                            <p className="text-xs text-slate-400">{method.description}</p>
                          </div>
                        </div>
                        <div className="flex justify-between items-center mt-4 pt-3 border-t border-white/10">
                          <span className="text-sm text-slate-400">Estimasi:</span>
                          <span className="text-green-400 font-semibold">{method.time}</span>
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="text-sm text-slate-400">Biaya:</span>
                          <span className="text-white">{method.fee}</span>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <div className="mt-6 p-4 bg-blue-500/10 rounded-xl">
                  <p className="text-sm text-slate-300 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                    Waktu pemrosesan dihitung setelah pembatalan disetujui dan verifikasi selesai.
                    Hari kerja: Senin - Jumat (kecuali hari libur nasional).
                  </p>
                </div>
              </div>

              {/* Refund Status Tracking */}
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <FileSearch className="w-5 h-5 text-blue-400" />
                  Status Pengembalian Dana
                </h3>
                <div className="relative">
                  <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-blue-500 to-purple-500" />
                  {[
                    { status: 'Pengajuan Diterima', time: '5 menit', desc: 'Tim kami memverifikasi pengajuan Anda' },
                    { status: 'Dalam Proses', time: '1-2 jam', desc: 'Dana sedang diproses untuk dikembalikan' },
                    { status: 'Dana Dikirim', time: '2-24 jam', desc: 'Dana telah dikirim ke rekening tujuan' },
                    { status: 'Selesai', time: '24-48 jam', desc: 'Dana telah diterima di rekening Anda' }
                  ].map((step, index) => (
                    <div key={index} className="relative flex gap-4 mb-6 last:mb-0">
                      <div className="relative z-10 w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center border-2 border-blue-500/30">
                        <CheckCircle className="w-6 h-6 text-blue-400" />
                      </div>
                      <div className="flex-1 pt-2">
                        <h4 className="text-white font-semibold">{step.status}</h4>
                        <p className="text-sm text-slate-400">{step.desc}</p>
                        <p className="text-xs text-blue-400 mt-1">Estimasi: {step.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="space-y-4">
              {faqItems.map((item, index) => (
                <div key={index} className="bg-slate-800/30 rounded-2xl border border-white/5 p-6 hover:bg-slate-800/40 transition-all">
                  <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-blue-400" />
                    {item.question}
                  </h3>
                  <p className="text-slate-400 pl-7">{item.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Butuh Bantuan?</h2>
              <p className="text-white/90 max-w-lg">
                Tim dukungan kami siap membantu Anda 24/7. Hubungi kami melalui berbagai channel berikut:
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
                Hubungi Kami
              </Link>
              <Link
                href="/faq"
                className="px-6 py-3 bg-white text-blue-600 rounded-xl font-medium hover:bg-white/90 transition-all shadow-lg"
              >
                FAQ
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
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}