'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  ChevronRight,
  Shield,
  User,
  Lock,
  Eye,
  Car,
  CreditCard,
  ArrowRight,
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
    title: 'Edit Profil',
    description: 'Cara mengubah data profil Anda',
    icon: User,
    steps: [
      'Buka menu "Profil" di aplikasi',
      'Klik tombol "Edit" pada foto profil',
      'Ubah data yang ingin diperbarui',
      'Nama lengkap sesuai KTP',
      'Nomor HP yang aktif',
      'Alamat lengkap Anda',
      'Klik "Simpan" untuk menyimpan'
    ]
  },
  {
    id: '2',
    title: 'Upload Foto Profil',
    description: 'Cara mengganti foto profil Anda',
    icon: User,
    steps: [
      'Buka menu "Profil"',
      'Klik tombol kamera pada foto profil',
      'Pilih sumber: Kamera atau Galeri',
      'Pilih atau ambil foto baru',
      'Atur posisi dan ukuran foto',
      'Klik "Simpan"'
    ]
  },
  {
    id: '3',
    title: 'Ubah Password',
    description: 'Cara mengganti kata sandi akun',
    icon: Lock,
    steps: [
      'Buka menu "Pengaturan"',
      'Pilih "Keamanan"',
      'Klik "Ubah Password"',
      'Masukkan password lama',
      'Masukkan password baru',
      'Konfirmasi password baru',
      'Klik "Simpan"'
    ]
  },
  {
    id: '4',
    title: 'Tambah Kendaraan',
    description: 'Cara mendaftarkan kendaraan Anda',
    icon: Car,
    steps: [
      'Buka menu "Profil"',
      'Cari bagian "Kendaraan"',
      'Klik "Edit" atau "Tambah"',
      'Pilih tipe kendaraan (Motor/Mobil)',
      'Masukkan plat nomor',
      'Masukkan merek dan tahun',
      'Masukkan warna kendaraan',
      'Simpan data'
    ]
  },
  {
    id: '5',
    title: 'Tambah Rekening Bank',
    description: 'Cara menambahkan rekening untuk pencairan',
    icon: CreditCard,
    steps: [
      'Buka menu "Profil"',
      'Cari bagian "Rekening Bank"',
      'Klik "Tambah Rekening"',
      'Pilih nama bank',
      'Masukkan nomor rekening',
      'Masukkan nama pemilik rekening',
      'Pastikan data benar',
      'Klik "Simpan"'
    ]
  },
  {
    id: '6',
    title: 'Verifikasi Akun',
    description: 'Proses verifikasi akun kurir',
    icon: Shield,
    steps: [
      'Siapkan dokumen: KTP, SIM, STNK',
      'Pastikan dokumen masih berlaku',
      'Hubungi admin untuk verifikasi',
      'Admin akan memverifikasi data',
      'Setelah verifikasi, status berubah',
      'Anda bisa menerima job prioritas'
    ]
  },
  {
    id: '7',
    title: 'Status Online/Offline',
    description: 'Cara mengatur status menerima job',
    icon: Eye,
    steps: [
      'Buka menu "Profil"',
      'Cari toggle "Status Online"',
      'Geser ke ON untuk online',
      'Geser ke OFF untuk offline',
      'Saat offline, tidak dapat job baru',
      'Status terlihat oleh admin'
    ]
  }
]

export default function AccountPage() {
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
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Akun & Keamanan</h1>
      </div>

      {/* Intro */}
      <div className="bg-gradient-to-r from-purple-500 to-violet-400 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Shield className="w-8 h-8" />
          <h2 className="text-lg font-semibold">Akun & Keamanan</h2>
        </div>
        <p className="text-white/80 text-sm">
          Kelola akun dan pengaturan keamanan Anda
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3">
        <Link 
          href="/courier/profile"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <User className="w-5 h-5 text-purple-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Edit Profil</span>
        </Link>
        <Link 
          href="/courier/settings"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Lock className="w-5 h-5 text-blue-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Keamanan</span>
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
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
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
                              <span className="flex-shrink-0 w-5 h-5 bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center text-xs font-medium">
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
          className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            <span className="text-sm text-purple-600 dark:text-purple-400">Hubungi Customer Service</span>
          </div>
          <ArrowRight className="w-4 h-4 text-purple-600 dark:text-purple-400" />
        </Link>
      </div>
    </div>
  )
}
