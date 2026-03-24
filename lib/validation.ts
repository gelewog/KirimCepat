import { z } from 'zod'

// Common validation patterns
export const patterns = {
  phone: /^(\+62|62|0)[0-9]{9,12}$/,
  trackingCode: /^[A-Z0-9]{6,20}$/i,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[a-zA-Z\d@$!%*?&]{8,}$/,
  url: /^https?:\/\/.+/,
}

// User validation schemas
export const userSchemas = {
  register: z.object({
    name: z.string()
      .min(2, 'Nama minimal 2 karakter')
      .max(100, 'Nama maksimal 100 karakter'),
    email: z.string()
      .email('Email tidak valid')
      .min(1, 'Email wajib diisi')
      .max(255, 'Email maksimal 255 karakter'),
    phone: z.string()
      .regex(patterns.phone, 'Nomor HP tidak valid (gunakan format: 08xx atau +62xx)')
      .min(10, 'Nomor HP terlalu pendek')
      .max(15, 'Nomor HP terlalu panjang'),
    password: z.string()
      .min(8, 'Password minimal 8 karakter')
      .max(100, 'Password maksimal 100 karakter'),
    role: z.enum(['COURIER', 'CUSTOMER']).optional(),
  }),

  login: z.object({
    email: z.string()
      .email('Email tidak valid')
      .min(1, 'Email wajib diisi'),
    password: z.string()
      .min(1, 'Password wajib diisi'),
  }),

  profile: z.object({
    name: z.string()
      .min(2, 'Nama minimal 2 karakter')
      .max(100, 'Nama maksimal 100 karakter')
      .optional(),
    phone: z.string()
      .regex(patterns.phone, 'Nomor HP tidak valid')
      .optional(),
    address: z.string()
      .max(500, 'Alamat maksimal 500 karakter')
      .optional(),
  }),

  changePassword: z.object({
    currentPassword: z.string()
      .min(1, 'Password saat ini wajib diisi'),
    newPassword: z.string()
      .min(8, 'Password baru minimal 8 karakter')
      .regex(/[A-Z]/, 'Password harus mengandung huruf besar')
      .regex(/[a-z]/, 'Password harus mengandung huruf kecil')
      .regex(/[0-9]/, 'Password harus mengandung angka'),
    confirmPassword: z.string(),
  }).refine(data => data.newPassword === data.confirmPassword, {
    message: 'Konfirmasi password tidak cocok',
    path: ['confirmPassword'],
  }),
}

// Delivery validation schemas
export const deliverySchemas = {
  create: z.object({
    senderName: z.string()
      .min(2, 'Nama pengirim minimal 2 karakter')
      .max(100, 'Nama pengirim maksimal 100 karakter'),
    senderPhone: z.string()
      .regex(patterns.phone, 'Nomor HP pengirim tidak valid'),
    senderAddress: z.string()
      .min(10, 'Alamat pengirim minimal 10 karakter')
      .max(500, 'Alamat pengirim maksimal 500 karakter'),
    receiverName: z.string()
      .min(2, 'Nama penerima minimal 2 karakter')
      .max(100, 'Nama penerima maksimal 100 karakter'),
    receiverPhone: z.string()
      .regex(patterns.phone, 'Nomor HP penerima tidak valid'),
    destinationAddress: z.string()
      .min(10, 'Alamat tujuan minimal 10 karakter')
      .max(500, 'Alamat tujuan maksimal 500 karakter'),
    itemType: z.enum(['DOKUMEN', 'PAKET', 'MAKANAN', 'LAINNYA']),
    itemDescription: z.string()
      .max(500, 'Deskripsi maksimal 500 karakter')
      .optional(),
    itemWeight: z.number()
      .min(0.1, 'Berat minimal 0.1 kg')
      .max(100, 'Berat maksimal 100 kg'),
    priority: z.boolean().optional(),
  }),

  updateStatus: z.object({
    status: z.enum([
      'DITUGASKAN',
      'DITERIMA',
      'DALAM_PERJALANAN',
      'TERKIRIM',
      'GAGAL'
    ]),
    notes: z.string()
      .max(500, 'Catatan maksimal 500 karakter')
      .optional(),
  }),

  assign: z.object({
    courierId: z.string()
      .min(1, 'ID kurir wajib diisi'),
  }),
}

// Rating validation schemas
export const ratingSchemas = {
  create: z.object({
    rating: z.number()
      .int('Rating harus bilangan bulat')
      .min(1, 'Rating minimal 1')
      .max(5, 'Rating maksimal 5'),
    comment: z.string()
      .max(500, 'Komentar maksimal 500 karakter')
      .optional(),
  }),
}

// Issue validation schemas
export const issueSchemas = {
  create: z.object({
    type: z.enum([
      'ALAMAT_SALAH',
      'PENERIMA_TIDAK_ADA',
      'PAKET_RUSAK',
      'PAKET_HILANG',
      'LAINNYA'
    ]),
    description: z.string()
      .min(10, 'Deskripsi minimal 10 karakter')
      .max(1000, 'Deskripsi maksimal 1000 karakter'),
    deliveryId: z.string()
      .min(1, 'ID pengiriman wajib diisi'),
  }),
}

// Courier validation schemas
export const courierSchemas = {
  updateStatus: z.object({
    status: z.enum(['ONLINE', 'OFFLINE']),
    location: z.object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    }).optional(),
  }),

  updateProfile: z.object({
    vehicleType: z.enum(['MOTOR', 'MOBIL', 'SEPEDA']).optional(),
    vehicleNumber: z.string()
      .min(3, 'Plat nomor minimal 3 karakter')
      .max(20, 'Plat nomor maksimal 20 karakter')
      .optional(),
    bankName: z.string()
      .max(50, 'Nama bank maksimal 50 karakter')
      .optional(),
    bankAccount: z.string()
      .min(5, 'Nomor rekening minimal 5 digit')
      .max(20, 'Nomor rekening maksimal 20 digit')
      .optional(),
    bankAccountName: z.string()
      .min(2, 'Nama pemilik rekening minimal 2 karakter')
      .max(100, 'Nama pemilik rekening maksimal 100 karakter')
      .optional(),
  }),
}

// Earnings/Payout validation schemas
export const earningsSchemas = {
  payoutRequest: z.object({
    amount: z.number()
      .int('Jumlah harus bilangan bulat')
      .min(10000, 'Minimal penarikan Rp 10.000')
      .max(10000000, 'Maksimal penarikan Rp 10.000.000'),
  }),
}

// Utility functions
export function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): {
  success: boolean
  data?: T
  errors?: Record<string, string>
} {
  const result = schema.safeParse(data)
  
  if (result.success) {
    return { success: true, data: result.data }
  }
  
  const errors: Record<string, string> = {}
  result.error.errors.forEach(err => {
    const path = err.path.join('.')
    errors[path] = err.message
  })
  
  return { success: false, errors }
}

export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
}

export function validatePhone(phone: string): boolean {
  return patterns.phone.test(phone)
}

export function validateTrackingCode(code: string): boolean {
  return patterns.trackingCode.test(code)
}

export function formatPhoneForStorage(phone: string): string {
  // Remove all non-digit characters except +
  let cleaned = phone.replace(/[^\d+]/g, '')
  
  // If starts with 0, replace with 62
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.slice(1)
  }
  
  // Add + if not present
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned
  }
  
  return cleaned
}

export function formatPhoneForDisplay(phone: string): string {
  // Remove + and 62
  let cleaned = phone.replace(/^\+62/, '0').replace(/^62/, '0')
  return cleaned
}
