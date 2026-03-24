'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  ChevronRight,
  Book,
  User,
  Smartphone,
  CheckCircle,
  ArrowRight,
  Star,
  Shield,
  Bell,
  MapPin,
  MessageCircle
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
    title: 'Cara Daftar dan Login',
    description: 'Langkah-langkah untuk membuat akun dan masuk ke aplikasi',
    icon: User,
    steps: [
      'Buka aplikasi KirimCepat',
      'Pilih menu "Daftar" atau "Register"',
      'Isi data diri: nama lengkap, nomor HP, email',
      'Buat password yang kuat',
      'Verifikasi nomor HP dengan kode OTP',
      'Setelah verifikasi, Anda bisa login'
    ]
  },
  {
    id: '2',
    title: 'Mengaktifkan Status Online',
    description: 'Cara mengatur status online/offline untuk menerima job',
    icon: Smartphone,
    steps: [
      'Buka menu Profil di aplikasi',
      'Cari tombol "Status Online"',
      'Geser toggle ke posisi ON',
      'Anda akan menerima notifikasi job baru',
      'Untuk offline, geser toggle ke OFF'
    ]
  },
  {
    id: '3',
    title: 'Mengatur Profil',
    description: 'Cara melengkapi dan mengedit data profil Anda',
    icon: Shield,
    steps: [
      'Buka menu Profil',
      'Klik tombol "Edit" pada foto profil',
      'Upload foto profil yang jelas',
      'Lengkapi data: nama, nomor HP, alamat',
      'Simpan perubahan'
    ]
  },
  {
    id: '4',
    title: 'Mengatur Notifikasi',
    description: 'Cara menerima notifikasi sesuai preferensi',
    icon: Bell,
    steps: [
      'Buka menu Pengaturan',
      'Pilih "Notifikasi"',
      'Aktifkan/Nonaktifkan: Push, Email, SMS',
      'Atur notifikasi job baru',
      'Simpan pengaturan'
    ]
  },
  {
    id: '5',
    title: 'Menambahkan Rekening Bank',
    description: 'Cara menambahkan rekening untuk pencairan earnings',
    icon: CheckCircle,
    steps: [
      'Buka menu Profil',
      'Pilih "Rekening Bank"',
      'Klik "Tambah Rekening"',
      'Pilih nama bank',
      'Masukkan nomor rekening',
      'Masukkan nama pemilik rekening',
      'Simpan data'
    ]
  }
]

export default function GettingStartedPage() {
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
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Memulai</h1>
      </div>

      {/* Intro */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Book className="w-8 h-8" />
          <h2 className="text-lg font-semibold">Panduan Awal</h2>
        </div>
        <p className="text-white/80 text-sm">
          Pelajari cara menggunakan aplikasi KirimCepat dengan mudah
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3">
        <Link 
          href="/courier/profile"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <User className="w-5 h-5 text-blue-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Edit Profil</span>
        </Link>
        <Link 
          href="/courier/settings"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Shield className="w-5 h-5 text-purple-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Pengaturan</span>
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
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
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
                              <span className="flex-shrink-0 w-5 h-5 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center text-xs font-medium">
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
          className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-sm text-blue-600 dark:text-blue-400">Hubungi Customer Service</span>
          </div>
          <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        </Link>
      </div>
    </div>
  )
}
