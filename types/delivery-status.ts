/**
 * Delivery Status Constants
 * 
 * Standarisasi status pengiriman di seluruh aplikasi.
 * Gunakan enum ini untuk konsistensi antara frontend, backend, dan database.
 * 
 * Urutan alur kerja delivery:
 * 1. MENUNGGU -> Customer membuat pesanan, belum ada kurir
 * 2. DITUGASKAN -> Admin/Sistem menugaskan kurir
 * 3. DIAMBIL -> Kurir mengambil paket dari pengirim
 * 4. DALAM_PERJALANAN -> Kurir dalam perjalanan ke tujuan
 * 5. MENUJU_TUJUAN -> Kurir mendekati lokasi tujuan
 * 6. TERKIRIM -> Paket berhasil diterima penerima
 * 7. GAGAL -> Pengiriman gagal (alasan tertentu)
 */

export const DELIVERY_STATUS = {
  // Status awal - belum ada kurir
  MENUNGGU: 'MENUNGGU',
  
  // Status中期 - sudah ada kurir
  DITUGASKAN: 'DITUGASKAN',   // Kurir ditugaskan
  DIAMBIL: 'DIAMBIL',         // Kurir mengambil paket
  
  // Status perjalanan
  DALAM_PERJALANAN: 'DALAM_PERJALANAN', // Dalam perjalanan
  MENUJU_TUJUAN: 'MENUJU_TUJUAN',       // Mendekati tujuan
  
  // Status akhir
  TERKIRIM: 'TERKIRIM',     // Berhasil terkirim
  GAGAL: 'GAGAL',           // Gagal terkirim
} as const

// Type untuk status delivery
export type DeliveryStatus = typeof DELIVERY_STATUS[keyof typeof DELIVERY_STATUS]

/**
 * Helper untuk cek apakah status adalah status aktif (belum selesai)
 */
export const isActiveStatus = (status: string): boolean => {
  return [
    DELIVERY_STATUS.MENUNGGU,
    DELIVERY_STATUS.DITUGASKAN,
    DELIVERY_STATUS.DIAMBIL,
    DELIVERY_STATUS.DALAM_PERJALANAN,
    DELIVERY_STATUS.MENUJU_TUJUAN,
  ].includes(status as DeliveryStatus)
}

/**
 * Helper untuk cek apakah status adalah status selesai (berakhir)
 */
export const isFinishedStatus = (status: string): boolean => {
  return [
    DELIVERY_STATUS.TERKIRIM,
    DELIVERY_STATUS.GAGAL,
  ].includes(status as DeliveryStatus)
}

/**
 * Helper untuk cek apakah status adalah status yang membutuhkan kurir
 */
export const needsCourier = (status: string): boolean => {
  return [
    DELIVERY_STATUS.DITUGASKAN,
    DELIVERY_STATUS.DIAMBIL,
    DELIVERY_STATUS.DALAM_PERJALANAN,
    DELIVERY_STATUS.MENUJU_TUJUAN,
  ].includes(status as DeliveryStatus)
}

/**
 * Konfigurasi tampilan status untuk UI
 */
export const DELIVERY_STATUS_CONFIG: Record<DeliveryStatus, {
  label: string
  color: string
  bgColor: string
  progress: number
  description: string
}> = {
  MENUNGGU: {
    label: 'Menunggu Kurir',
    color: 'text-gray-600',
    bgColor: 'bg-gray-50',
    progress: 10,
    description: 'Menunggu penugasan kurir'
  },
  DITUGASKAN: {
    label: 'Ditugaskan',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50',
    progress: 25,
    description: 'Kurir telah ditugaskan'
  },
  DIAMBIL: {
    label: 'Di Ambil',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50',
    progress: 50,
    description: 'Paket telah diambil kurir'
  },
  DALAM_PERJALANAN: {
    label: 'Dalam Perjalanan',
    color: 'text-yellow-600',
    bgColor: 'bg-yellow-50',
    progress: 75,
    description: 'Paket dalam perjalanan'
  },
  MENUJU_TUJUAN: {
    label: 'Menuju Tujuan',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50',
    progress: 90,
    description: 'Kurir mendekati tujuan'
  },
  TERKIRIM: {
    label: 'Terselesaikan',
    color: 'text-green-600',
    bgColor: 'bg-green-50',
    progress: 100,
    description: 'Paket telah diterima'
  },
  GAGAL: {
    label: 'Gagal',
    color: 'text-red-600',
    bgColor: 'bg-red-50',
    progress: 0,
    description: 'Pengiriman gagal'
  }
}

/**
 * Status yang hanya bisa diakses oleh role tertentu
 */
export const STATUS_PERMISSIONS = {
  // Admin bisa mengubah ke semua status
  ADMIN: Object.values(DELIVERY_STATUS),
  
  // Kurir bisa mengubah ke status ini
  COURIER: [
    DELIVERY_STATUS.DIAMBIL,
    DELIVERY_STATUS.DALAM_PERJALANAN,
    DELIVERY_STATUS.MENUJU_TUJUAN,
    DELIVERY_STATUS.TERKIRIM,
    DELIVERY_STATUS.GAGAL,
  ],
  
  // Customer hanya bisa cancel
  CUSTOMER: [
    DELIVERY_STATUS.MENUNGGU, // Bisa lihat pesanan sendiri
  ]
}

export default DELIVERY_STATUS
