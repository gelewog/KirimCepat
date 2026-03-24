// Shared Types for Delivery Creation

export interface Item {
  id: string
  name: string
  quantity: number
  weight: number
  length?: number
  width?: number
  height?: number
  description?: string
  category: string
  isFragile: boolean
  isDangerous: boolean
  isPerishable: boolean
  requiresCooling: boolean
  value: number
  photo?: string
  barcode?: string
  sku?: string
}

export interface ServiceOption {
  id: string
  name: string
  description: string
  price: number
  icon: any
  features: string[]
  estimatedDays: string
  maxWeight: number
  insuranceIncluded: boolean
  trackingType: 'basic' | 'premium' | 'realtime'
}

export interface AddressSuggestion {
  id: string
  label: string
  detail: string
  lat?: number
  lng?: number
}

export interface SavedAddress {
  id: string
  label: string
  name: string
  phone: string
  address: string
  city: string
  province: string
  postalCode: string
  isDefault: boolean
  type: 'home' | 'office' | 'other'
}

export interface Promotion {
  id: string
  code: string
  description: string
  discount: number
  minPurchase: number
  expiryDate: string
  isActive: boolean
}

export interface DeliverySchedule {
  date: string
  timeSlot: 'morning' | 'afternoon' | 'evening'
  isExpress: boolean
}

export interface SenderInfo {
  senderName: string
  senderPhone: string
  senderEmail: string
  senderAddress: string
  senderCity: string
  senderProvince: string
  senderPostalCode: string
  senderNote: string
}

export interface ReceiverInfo {
  receiverName: string
  receiverPhone: string
  receiverEmail: string
  destinationAddress: string
  receiverCity: string
  receiverProvince: string
  receiverPostalCode: string
  receiverNote: string
}

export interface DeliveryFormData {
  // Sender Info
  senderName: string
  senderPhone: string
  senderEmail: string
  senderAddress: string
  senderCity: string
  senderProvince: string
  senderPostalCode: string
  senderNote: string
  senderLatitude?: number | null
  senderLongitude?: number | null
  
  // Receiver Info
  receiverName: string
  receiverPhone: string
  receiverEmail: string
  destinationAddress: string
  receiverCity: string
  receiverProvince: string
  receiverPostalCode: string
  receiverNote: string
  receiverLatitude?: number | null
  receiverLongitude?: number | null
  
  // Delivery Details
  items: Item[]
  serviceType: string
  isInsurance: boolean
  isFragile: boolean
  isDangerous: boolean
  isPerishable: boolean
  requiresCooling: boolean
  notes: string
  
  // Additional Options
  schedule: DeliverySchedule
  promoCode: string
  isGift: boolean
  giftMessage: string
  isCOD: boolean
  codAmount: number
  packagingType: string
  isReturn: boolean
}

export interface SuccessData {
  trackingCode: string
  qrCode: string
}

// Category options
export const CATEGORIES = [
  { id: 'electronics', name: 'Elektronik', subcategories: ['Smartphone', 'Laptop', 'Tablet', 'Aksesoris'] },
  { id: 'fashion', name: 'Fashion', subcategories: ['Pakaian', 'Sepatu', 'Aksesoris'] },
  { id: 'food', name: 'Makanan', subcategories: ['Makanan Kering', 'Makanan Basah', 'Minuman'] },
  { id: 'fragile', name: 'Barang Rapuh', subcategories: ['Kaca', 'Keramik', 'Elektronik'] },
  { id: 'documents', name: 'Dokumen', subcategories: ['Surat', 'Kontrak', 'Ijazah'] },
  { id: 'other', name: 'Lainnya', subcategories: ['Lainnya'] }
] as const

// Time slots
export const TIME_SLOTS = [
  { id: 'morning', label: 'Pagi (08:00 - 11:00)' },
  { id: 'afternoon', label: 'Siang (11:00 - 14:00)' },
  { id: 'evening', label: 'Sore (14:00 - 17:00)' }
] as const

// Packaging types
export const PACKAGING_TYPES = [
  { id: 'standard', label: 'Standar', price: 0 },
  { id: 'premium', label: 'Premium', price: 5000 },
  { id: 'custom', label: 'Custom', price: 10000 }
] as const

// Initial form data
export const INITIAL_FORM_DATA: DeliveryFormData = {
  senderName: '',
  senderPhone: '',
  senderEmail: '',
  senderAddress: '',
  senderCity: '',
  senderProvince: '',
  senderPostalCode: '',
  senderNote: '',
  senderLatitude: undefined,
  senderLongitude: undefined,
  receiverName: '',
  receiverPhone: '',
  receiverEmail: '',
  destinationAddress: '',
  receiverCity: '',
  receiverProvince: '',
  receiverPostalCode: '',
  receiverNote: '',
  receiverLatitude: undefined,
  receiverLongitude: undefined,
  items: [],
  serviceType: '',
  isInsurance: false,
  isFragile: false,
  isDangerous: false,
  isPerishable: false,
  requiresCooling: false,
  notes: '',
  schedule: {
    date: new Date().toISOString().split('T')[0],
    timeSlot: 'morning',
    isExpress: false
  },
  promoCode: '',
  isGift: false,
  giftMessage: '',
  isCOD: false,
  codAmount: 0,
  packagingType: 'standard',
  isReturn: false,
}
