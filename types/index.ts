import { DeliveryStatus } from '@/types'

export { DeliveryStatus }

export interface User {
  id: number
  name: string
  email: string
  role: Role
  status: UserStatus
  phone?: string | null
  address?: string | null
  dateOfBirth?: Date | null
  profileImage?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface Courier {
  id: number
  userId: number
  phone: string
  address?: string | null
  vehicleType: VehicleType
  licensePlate?: string | null
  simNumber?: string | null
  isVerified: boolean
  createdAt: Date
  user?: User
}

export interface Delivery {
  id: number
  trackingCode: string
  senderName: string
  senderAddress?: string
  receiverName: string
  receiverPhone: string
  destinationAddress: string
  itemType: string
  weight: number
  status: DeliveryStatus
  courierId: number | null
  estimatedDeliveryAt: Date | null
  createdAt: Date
  courier?: Courier
  priority?: boolean
  urgent?: boolean
  
  // Cost information (from delivery_service relation)
  totalCost?: number
  shippingCost?: number
  insuranceCost?: number
  packagingCost?: number
  isInsurance?: boolean
  isCOD?: boolean
  codAmount?: number
  promoCode?: string
  promoDiscount?: number
  distance?: number
  serviceType?: string
}

export interface DeliveryLog {
  id: number
  deliveryId: number
  status: DeliveryStatus
  note: string | null
  createdBy: number
  createdAt: Date
  creator?: User
}

export interface ProofOfDelivery {
  id: number
  deliveryId: number
  imageUrl: string
  createdAt: Date
}

export interface AuditLog {
  id: number
  userId: number
  action: string
  entity: string
  entityId: number | null
  details: string | null
  createdAt: Date
  user?: User
}

export type RoleType = 'COURIER' | 'ADMIN' | 'SUPER_ADMIN' | 'BUSINESS'

export interface SessionUser {
  id: number
  name: string
  email: string
  role: RoleType
}

export interface PasswordReset {
  id: number
  email: string
  token: string
  expiresAt: Date
  used: boolean
  createdAt: Date
}

export interface Customer {
  id: number
  name: string
  phone: string
  email: string | null
  address: string | null
  notes: string | null
  createdAt: Date
  updatedAt: Date
}

export interface ItemType {
  id: number
  name: string
  description: string | null
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

export interface SystemConfig {
  id: number
  key: string
  value: string
  category: string
  isPublic: boolean
  createdAt: Date
  updatedAt: Date
}

export interface DeliveryIssue {
  id: number
  deliveryId: number
  reporterId: number
  issueType: string
  description: string
  evidenceUrl: string | null
  status: string
  resolvedBy: number | null
  resolution: string | null
  resolvedAt: Date | null
  createdAt: Date
  updatedAt: Date
  reporter?: User
  resolver?: User | null
}

export interface CourierRating {
  id: number
  deliveryId: number
  courierId: number
  rating: number
  note: string | null
  createdAt: Date
}
