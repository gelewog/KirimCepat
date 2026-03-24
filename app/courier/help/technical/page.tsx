'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  ChevronRight,
  AlertCircle,
  Wifi,
  Smartphone,
  RefreshCw,
  ArrowRight,
  MessageCircle,
  Bug,
  Download,
  Trash2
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
    title: 'Aplikasi Tidak Bisa Dibuka',
    description: 'Solusi jika aplikasi stuck atau tidak respons',
    icon: Smartphone,
    steps: [
      'Tutup aplikasi sepenuhnya',
      'Buka Settings HP',
      'Cari aplikasi KirimCepat',
      'Tap "Force Stop"',
      'Buka kembali aplikasi',
      'Jika masih error, restart HP'
    ]
  },
  {
    id: '2',
    title: 'Tidak Bisa Login',
    description: 'Cara mengatasi masalah login',
    icon: AlertCircle,
    steps: [
      'Pastikan internet stabil',
      'Periksa username/email dengan benar',
      'Periksa password dengan benar',
      'Coba fitur "Lupa Password"',
      'Pastikan nomor HP aktif',
      'Hubungi CS jika masih error'
    ]
  },
  {
    id: '3',
    title: 'Tidak Mendapat Notifikasi',
    description: 'Cara mengaktifkan notifikasi',
    icon: AlertCircle,
    steps: [
      'Buka Settings HP',
      'Cari "Notifications" atau "Notifikasi"',
      'Cari KirimCepat',
      'Aktifkan semua notifikasi',
      'Periksa di pengaturan aplikasi',
      'Pastikan mode DO NOT DISTURB off'
    ]
  },
  {
    id: '4',
    title: 'Internet Lambat',
    description: 'Cara mempercepat koneksi',
    icon: Wifi,
    steps: [
      'Coba koneksi lain (WiFi/Data)',
      'Matikan dan hidupkan data',
      'Tutup aplikasi lain',
      'Hapus cache browser',
      'Coba lokasi berbeda',
      'Hubungi provider jika tetap lambat'
    ]
  },
  {
    id: '5',
    title: 'Ganti Bahasa',
    description: 'Cara mengubah bahasa aplikasi',
    icon: RefreshCw,
    steps: [
      'Buka menu "Pengaturan"',
      'Cari opsi "Bahasa"',
      'Pilih bahasa yang diinginkan',
      'Indonesia atau English',
      'Pengaturan tersimpan otomatis',
      'Tampilan berubah langsung'
    ]
  },
  {
    id: '6',
    title: 'Hapus Cache Aplikasi',
    description: 'Cara membersihkan cache',
    icon: Trash2,
    steps: [
      'Buka Settings HP',
      'Cari aplikasi KirimCepat',
      'Tap "Storage" atau "Penyimpanan"',
      'Tap "Clear Cache"',
      'JANGAN Clear Data!',
      'Buka aplikasi lagi'
    ]
  },
  {
    id: '7',
    title: 'Update Aplikasi',
    description: 'Cara update ke versi terbaru',
    icon: Download,
    steps: [
      'Buka Play Store/App Store',
      'Cari "KirimCepat"',
      'Jika ada update, tap "Update"',
      'Tunggu download selesai',
      'Buka aplikasi versi baru',
      'Login seperti biasa'
    ]
  },
  {
    id: '8',
    title: 'Lapor Bug/Error',
    description: 'Cara melaporkan masalah teknis',
    icon: Bug,
    steps: [
      'Buka menu "Pusat Bantuan"',
      'Pilih "Hubungi Kami"',
      'Jelaskan masalah dengan detail',
      'Sertakan screenshot jika ada',
      'Kirim pesan ke CS',
      'Tunggu respons dari tim teknis'
    ]
  }
]

export default function TechnicalPage() {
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
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Bantuan Teknis</h1>
      </div>

      {/* Intro */}
      <div className="bg-gradient-to-r from-red-500 to-rose-400 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <AlertCircle className="w-8 h-8" />
          <h2 className="text-lg font-semibold">Bantuan Teknis</h2>
        </div>
        <p className="text-white/80 text-sm">
          Solusi untuk masalah teknis dan error aplikasi
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3">
        <Link 
          href="/courier/help"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <MessageCircle className="w-5 h-5 text-red-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Hubungi CS</span>
        </Link>
        <button 
          onClick={() => alert('Sedang dalam pengembangan')}
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Download className="w-5 h-5 text-green-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Update App</span>
        </button>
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
                    <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-red-600 dark:text-red-400" />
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
                              <span className="flex-shrink-0 w-5 h-5 bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center text-xs font-medium">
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
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Masih Error?</h3>
        <Link 
          href="/courier/help"
          className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
            <span className="text-sm text-red-600 dark:text-red-400">Hubungi Customer Service</span>
          </div>
          <ArrowRight className="w-4 h-4 text-red-600 dark:text-red-400" />
        </Link>
      </div>
    </div>
  )
}
