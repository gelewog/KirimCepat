// Types for Courier Maps feature

export type DeliveryStatus = 'MENUNGGU' | 'DITUGASKAN' | 'DIAMBIL' | 'DALAM_PERJALANAN' | 'MENUJU_TUJUAN' | 'TERKIRIM' | 'GAGAL'

export interface Location {
  lat: number
  lng: number
  address: string
  accuracy?: number
  lastUpdate: string
  heading?: number | null  // Arah pergerakan dalam derajat (0-360)
  speed?: number | null    // Kecepatan dalam m/s
}

export interface DeliveryData {
  id: string
  trackingCode: string
  status: DeliveryStatus
  senderName: string
  senderAddress?: string
  senderLatitude?: number
  senderLongitude?: number
  receiverName: string
  receiverPhone: string
  destinationAddress: string
  receiverLatitude?: number
  receiverLongitude?: number
  itemType: string
  weight: number
  distance?: number
  estimatedTime?: number
  priority?: 'high' | 'medium' | 'low'
  notes?: string
  scheduledTime?: string
  deliveredAt?: string
  signature?: string
  photos?: string[]
}

export interface RouteInfo {
  distance: number
  duration: number
  polyline?: string
  steps?: Array<{
    instruction: string
    distance: number
    duration: number
  }>
}

export type RouteType = 'car' | 'motorcycle' | 'walking'

export interface RouteOption {
  id: string
  type: RouteType
  duration: number // in minutes
  distance: number // in km
  description: string
  tags: string[]
  warnings?: string[]
  polyline?: string
  isRecommended?: boolean
  instructions?: RouteInstruction[]
}

export interface RouteInstruction {
  type: number
  instruction: string
  distance: number
  duration: number
  name: string
  way_points: number[]
}

export interface WeatherInfo {
  temperature: number
  condition: string
  windSpeed: number
  humidity: number
  icon: string
}

export interface TrafficInfo {
  congestion: 'low' | 'moderate' | 'heavy'
  incidents?: Array<{
    type: string
    description: string
    location: string
  }>
}

export interface StatusConfig {
  label: string
  bg: string
  textColor: string
  icon: React.ComponentType<{ className?: string }>
  description: string
}

export interface HighlightedInstruction {
  lat: number
  lng: number
  instruction: string
  name: string
  distance: number
}

export interface MapData {
  currentLocation: Location
  senderLocation: {
    lat: number
    lng: number
    address?: string
  }
  receiverLocation?: {
    lat: number
    lng: number
    address?: string
  }
  route: {
    start: string
    end: string
    distance: number
    estimatedTime: number
  }
}