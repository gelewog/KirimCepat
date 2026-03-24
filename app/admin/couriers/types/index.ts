// Type definitions for Admin Couriers page

export type SortField = 'name' | 'createdAt' | 'totalDeliveries' | 'averageRating'
export type SortDirection = 'asc' | 'desc'
export type FilterStatus = 'all' | 'verified' | 'pending' | 'rejected' | 'suspended'
export type VehicleType = 'all' | 'motor' | 'mobil' | 'truck'
export type BulkActionMode = 'selected' | 'all'
export type ConfirmModalType = 'approve' | 'reject' | 'suspend' | 'activate'

export interface Courier {
  id: number
  userId: number
  phone: string
  emergencyContact?: string
  emergencyPhone?: string
  vehicleType: string
  vehicleBrand?: string
  vehicleYear?: number
  licensePlate: string | null
  simNumber: string | null
  simImage?: string
  ktpImage?: string
  profilePhoto?: string
  isVerified: boolean
  verifiedAt?: string
  verifiedBy?: string
  rejectionReason?: string
  createdAt: string
  updatedAt: string
  user: {
    id: number
    name: string
    email: string
    status: string
    createdAt: string
  }
  profile?: {
    id: number
    userId: number
    profilePhoto?: string | null
    coverPhoto?: string | null
    dateOfBirth?: string | null
    gender?: string | null
    address?: string | null
    city?: string | null
    province?: string | null
    postalCode?: string | null
    bankName?: string | null
    accountNumber?: string | null
    accountName?: string | null
    idCardNumber?: string | null
    idCardPhoto?: string | null
    simPhoto?: string | null
    vehiclePhoto?: string | null
  } | null
  stats?: {
    totalDeliveries: number
    completedDeliveries: number
    averageRating: number
    totalEarnings: number
  }
  documents?: {
    sim: { name: string, url: string, uploadedAt: string } | null
    ktp: { name: string, url: string, uploadedAt: string } | null
    vehiclePhoto: { name: string, url: string, uploadedAt: string } | null
  }
}

export interface CourierStats {
  total: number
  verified: number
  pending: number
  rejected: number
  suspended: number
  totalDeliveries: number
  averageRating: number
}

export interface AuditLog {
  id: number
  action: string
  details: string | null
  createdAt: string
  user: {
    name: string
  }
}

export interface ConfirmModalConfig {
  title: string
  message: string
  onConfirm: () => void
  type: ConfirmModalType
  courier?: Courier | null
  couriers?: Courier[]
}

export interface DocumentViewer {
  url: string
  type: string
}

export interface PaginationState {
  page: number
  itemsPerPage: number
  totalPages: number
  totalCount: number
}

export interface FilterState {
  search: string
  searchInput: string
  filterStatus: FilterStatus
  filterVehicle: VehicleType
  sortBy: SortField
  sortDirection: SortDirection
}
