'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { 
  ChevronRight,
  Package,
  QrCode,
  Scan,
  MapPin,
  Camera,
  Phone,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  ArrowRight,
  MessageCircle,
  AlertTriangle
} from 'lucide-react'

interface GuideItem {
  id: string
  title: string
  description: string
  steps?: string[]
  tips?: string[]
  icon: any
}

const guides: GuideItem[] = [
  {
    id: '1',
    title: 'Menerima Job Pengiriman',
    description: 'Cara menerima job pengiriman dari admin',
    icon: Package,
    steps: [
      'Pastikan status Anda "Online"',
      'Tunggu notifikasi job baru dari admin',
      'Buka menu "Jobs" untuk melihat job tersedia',
      'Pilih job yang ingin Anda terima',
      'Klik tombol "Terima Job"',
      'Job akan muncul di menu "Job Saya"'
    ],
    tips: [
      'Terima job segera agar tidak diambil kurir lain',
      'Periksa jarak dan waktu tempuh sebelum menerima',
      'Pilih job yang sesuai dengan kapasitas kendaraan Anda'
    ]
  },
  {
    id: '2',
    title: 'Scan QR Code',
    description: 'Cara menerima job dengan scan QR Code',
    icon: Scan,
    steps: [
      'Buka menu "Scan" di aplikasi',
      'Arahkan kamera ke QR Code dari admin',
      'Tunggu hingga QR terdeteksi',
      'Detail job akan muncul di layar',
      'Klik "Terima" untuk mengkonfirmasi',
      'Job ditambahkan ke daftar job Anda'
    ],
    tips: [
      'Pastikan kamera dalam kondisi fokus',
      'Scan pada tempat dengan pencahayaan cukup',
      'Jika scan gagal, Anda bisa input kode manual'
    ]
  },
  {
    id: '3',
    title: 'Mengambil Paket',
    description: 'Langkah-langkah mengambil paket dari pengirim',
    icon: Package,
    steps: [
      'Datangi alamat pengambilan (pickup)',
      'Tunjukkan kode job ke pengirim',
      'Periksa kondisi paket sebelum diambil',
      'Konfirmasi pengambilan di aplikasi',
      'Ambil foto bukti pengambilan',
      'Paket siap untuk diantar'
    ],
    tips: [
      'Periksa packaging dan kondisi paket',
      'Jika ada kerusakan, foto dan laporkan',
      'Minta pengirim untuk menyegel paket'
    ]
  },
  {
    id: '4',
    title: 'Mengantar Paket',
    description: 'Cara mengantar paket ke alamat tujuan',
    icon: Truck,
    steps: [
      'Buka menu "Job Saya"',
      'Pilih job yang akan diantar',
      'Buka navigasi ke alamat tujuan',
      'Datangi alamat tujuan dengan aman',
      'Serahkan paket ke penerima',
      'Ambil foto bukti pengiriman'
    ],
    tips: [
      'Gunakan helmet dan patuhi lalu lintas',
      'Simpan paket dengan aman di kendaraan',
      'Hubungi penerima jika ada kendala'
    ]
  },
  {
    id: '5',
    title: 'Upload Bukti Pengiriman',
    description: 'Cara mengambil dan upload foto bukti delivery',
    icon: Camera,
    steps: [
      'Setelah paket sampai di tujuan',
      'Buka halaman detail job',
      'Klik tombol "Ambil Foto Bukti"',
      'Arahkan kamera ke paket/penerima',
      'Ambil foto yang jelas',
      'Klik "Simpan Bukti"'
    ],
    tips: [
      'Pastikan foto jelas dan fokus',
      'Foto harus menunjukkan paket dan lokasi',
      'Minta penerima untuk bersama dalam foto'
    ]
  },
  {
    id: '6',
    title: 'Status Pengiriman',
    description: 'Memahami dan mengupdate status pengiriman',
    icon: CheckCircle,
    steps: [
      'Status "MENUNGGU" - Belum ada kurir',
      'Status "DITUGASKAN" - Job sudah ke kurir',
      'Status "DITERIMA" - Paket sudah diambil',
      'Status "DALAM PERJALANAN" - Sedang diantar',
      'Status "TERKIRIM" - Berhasil entregadas',
      'Status "GAGAL" - Tidak berhasil entregadas'
    ]
  },
  {
    id: '7',
    title: 'Jika Penerima Tidak Ada',
    description: 'Cara menangani situasi penerima tidak tersedia',
    icon: AlertTriangle,
    steps: [
      'Hubungi penerima via telepon atau WhatsApp',
      'Tunggu beberapa menit di lokasi',
      'Jika tetap tidak ada, coba hubungi admin',
      'Pilih opsi "GAGAL" dengan alasan',
      'Jelaskan situasi di kolom catatan',
      'Kembalikan paket ke titik terdekat'
    ],
    tips: [
      'Selalu coba hubungi penerima dulu',
      'Dokumentasikan semua komunikasi',
      'Ikuti prosedur dari admin'
    ]
  }
]

export default function JobPage() {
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
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Job & Pengiriman</h1>
      </div>

      {/* Intro */}
      <div className="bg-gradient-to-r from-green-500 to-emerald-400 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Truck className="w-8 h-8" />
          <h2 className="text-lg font-semibold">Panduan Job</h2>
        </div>
        <p className="text-white/80 text-sm">
          Pelajari cara menerima dan menyelesaikan job pengiriman
        </p>
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-3">
        <Link 
          href="/courier/jobs"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Package className="w-5 h-5 text-green-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Lihat Jobs</span>
        </Link>
        <Link 
          href="/courier/scan"
          className="flex items-center gap-2 p-3 bg-white dark:bg-slate-800 rounded-xl border border-gray-100 dark:border-gray-700"
        >
          <Scan className="w-5 h-5 text-purple-500" />
          <span className="text-sm text-gray-700 dark:text-gray-300">Scan QR</span>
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
                    <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">{guide.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{guide.description}</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 bg-gray-50 dark:bg-gray-800/50">
                        {guide.steps && (
                          <div className="mb-3">
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Langkah-langkah:</p>
                            <ol className="space-y-2">
                              {guide.steps.map((step, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                                  <span className="flex-shrink-0 w-5 h-5 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center text-xs font-medium">
                                    {index + 1}
                                  </span>
                                  {step}
                                </li>
                              ))}
                            </ol>
                          </div>
                        )}
                        
                        {guide.tips && (
                          <div>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Tips:</p>
                            <ul className="space-y-1">
                              {guide.tips.map((tip, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                                  <span className="flex-shrink-0 w-5 h-5 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center text-xs">
                                    💡
                                  </span>
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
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
          className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-xl hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors"
        >
          <div className="flex items-center gap-3">
            <MessageCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            <span className="text-sm text-green-600 dark:text-green-400">Hubungi Customer Service</span>
          </div>
          <ArrowRight className="w-4 h-4 text-green-600 dark:text-green-400" />
        </Link>
      </div>
    </div>
  )
}
