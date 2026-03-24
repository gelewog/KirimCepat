'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  ChevronRight,
  CreditCard,
  Wallet,
  Banknote,
  Clock,
  ArrowRight,
  MessageCircle,
  CheckCircle,
  TrendingUp,
  Calendar
} from 'lucide-react'

interface GuideItem {
  id: string
  title: string
  description: string
  steps?: string[]
  icon: any
}

const guides: GuideItem[] = [
  {
    id: '1',
    title: 'Jadwal Pembayaran',
    description: 'Kapan Anda menerima pembayaran earnings',
    icon: Calendar,
    steps: [
      'Pembayaran dilakukan setiap hari Minggu',
      'Untuk job selesai hari Senin-Minggu',
      'Pembayaran masuk hari Minggu berikutnya',
      'Jika hari Minggu libur, Senin',
      'Pengecualian untuk kondisi khusus'
    ]
  },
  {
    id: '2',
    title: 'Cara Pencairan',
    description: 'Langkah-langkah mencairkan earnings',
    icon: Wallet,
    steps: [
      'Pastikan sudah添加rekening bank',
      'Pastikan data rekening benar',
      'Buka menu "Pendapatan"',
      'Pilih nominal yang akan dicairkan',
      'Klik "Cairkan"',
      'Tunggu proses verifikasi',
      'Dana masuk ke rekening 1-2 hari'
    ]
  },
  {
    id: '3',
    title: 'Menghitung Pendapatan',
    description: 'Cara melihat detail pendapatan Anda',
    icon: TrendingUp,
    steps: [
      'Buka menu "Profil"',
      'Cari bagian "Pendapatan"',
      'Lihat detail: hari ini, minggu, bulan',
      'Tap untuk melihat riwayat lengkap',
      'Setiap job selesai akan dihitung',
      'Potongan komisi sudah diterapkan'
    ]
  },
  {
    id: '4',
    title: 'Minimal Pencairan',
    description: 'Batas minimum pencairan earnings',
    icon: Banknote,
    steps: [
      'Minimal pencairan: Rp 50.000',
      'Di bawah Rp 50.000 tidak bisa cair',
      'Accumulate hingga mencapai minimal',
      'Komisi diterapkan per job',
      'Net earnings setelah potongan'
    ]
  },
  {
    id: '5',
    title: 'Ganti Rekening Tujuan',
    description: 'Cara mengubah rekening bank',
    icon: CreditCard,
    steps: [
      'Buka menu "Profil"',
      'Pilih "Rekening Bank"',
      'Klik "Ubah" atau "Hapus"',
      'Tambahkan rekening baru',
      'Pastikan nama sesuai rekening',
      'Simpan perubahan'
    ]
  },
  {
    id: '6',
    title: 'Riwayat Transaksi',
    description: 'Melihat history pembayaran',
    icon: Clock,
    steps: [
      'Buka menu "Riwayat Pendapatan"',
      'Lihat semua transaksi',
      'Filter berdasarkan periode',
      'Lihat detail per transaksi',
      'Download untuk laporan'
    ]
  }
]

export default function PaymentPage() {
  const router = useRouter()
  const [expandedGuide, setExpandedGuide] = useState<string | null>(null)

  const toggleGuide = (id: string) => {
    setExpandedGuide(prev => prev === id ? null : id)
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
        >
          <ChevronRight className="w-5 h-5 rotate-180 text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Pembayaran</h1>
      </div>

      {/* Intro */}
      <div className="bg-gradient-to-r from-yellow-500 to-orange-400 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <CreditCard className="w-8 h-8" />
          <h2 className="text-lg font-semibold">Pembayaran</h2>
        </div>
        <p className="text-white/80 text-sm">
          Informasi lengkap tentang earnings dan pencairan
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3">
        <Link 
          href="/courier/profile"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Wallet className="w-5 h-5 text-yellow-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Pendapatan</span>
        </Link>
        <Link 
          href="/courier/history"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Clock className="w-5 h-5 text-blue-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Riwayat</span>
        </Link>
      </div>

      {/* Guide List */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Panduan Lengkap</h2>
        </div>
        
        <div className="divide-y divide-gray-100 dark:divide-gray-700">
          {guides.map((guide) => {
            const Icon = guide.icon
            const isExpanded = expandedGuide === guide.id
            
            return (
              <div key={guide.id}>
                <button
                  onClick={() => toggleGuide(guide.id)}
                  className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{guide.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{guide.description}</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {isExpanded && guide.steps && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 bg-gray-50 dark:bg-gray-800/50">
                        <ol className="space-y-2 mt-2">
                          {guide.steps.map((step, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <span className="flex-shrink-0 w-5 h-5 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center text-xs font-medium">
                                {index + 1}
                              </span>
                              {step}
                            </li>
                          ))}
                        </ol>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </div>

      {/* Contact Support */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Butuh Bantuan?</h3>
        <Link 
          href="/courier/help"
          className="flex items-center justify-between p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            <span className="text-sm text-yellow-600 dark:text-yellow-400">Hubungi Customer Service</span>
          </div>
          <ArrowRight className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
        </Link>
      </div>
    </div>
  )
}
