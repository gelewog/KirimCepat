export type VehicleType = 'motor' | 'mobil' | 'pickup' | 'truck'

export interface ItemType {
  id: number
  name: string
  description: string | null
  category: string
  basePrice: number
  weightMultiplier: number
  isFragile: boolean
  requiresSpecialHandling: boolean
  allowedVehicles: string[]
  minWeight: number
  maxWeight: number
  handlingInstructions: string | null
  sampleImage: string | null
  isActive: boolean
  usageCount: number
  createdAt: string
  updatedAt: string
}

// Simplified type for database response
export interface ItemTypeDB {
  id: number
  name: string
  description: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface ItemStats {
  totalItems: number
  activeItems: number
  mostUsed: { name: string; count: number }[]
  categories: { name: string; count: number }[]
}

export interface ItemFormData {
  name: string
  description: string
  category: string
  basePrice: number
  weightMultiplier: number
  isFragile: boolean
  requiresSpecialHandling: boolean
  allowedVehicles: string[]
  minWeight: number
  maxWeight: number
  handlingInstructions: string
  sampleImage: string
}

export interface ItemFilters {
  search: string
  category: VehicleType | 'all'
  vehicle: VehicleType | 'all'
  showInactive: boolean
}

export const CATEGORIES = [
  'Dokumen',
  'Elektronik',
  'Pakaian',
  'Makanan',
  'Minuman',
  'Furniture',
  'Kendaraan',
  'Bahan Kimia',
  'Lainnya'
] as const

export const VEHICLE_OPTIONS: { value: VehicleType; label: string; icon: string }[] = [
  { value: 'motor', label: 'Motor', icon: '🏍️' },
  { value: 'mobil', label: 'Mobil', icon: '🚗' },
  { value: 'pickup', label: 'Pickup', icon: '🚛' },
  { value: 'truck', label: 'Truck', icon: '🚚' },
]

export const INITIAL_FORM_DATA: ItemFormData = {
  name: '',
  description: '',
  category: '',
  basePrice: 0,
  weightMultiplier: 1,
  isFragile: false,
  requiresSpecialHandling: false,
  allowedVehicles: [],
  minWeight: 0,
  maxWeight: 100,
  handlingInstructions: '',
  sampleImage: '',
}
