// Custom Hooks for Delivery Creation

import { useState, useEffect, useCallback, useMemo } from 'react'
import { ServiceOption, Promotion, SavedAddress, DeliveryFormData, Item } from './types'

// Service options - should be fetched from API in production
export const DEFAULT_SERVICE_OPTIONS: ServiceOption[] = [
  { 
    id: 'economy', 
    name: 'Economy', 
    description: 'Pengiriman hemat 3-4 hari kerja', 
    price: 8000,
    icon: null, // Will be imported dynamically
    features: ['Tracking dasar', 'Max 5kg', 'Tanpa asuransi'],
    estimatedDays: '3-4 hari',
    maxWeight: 5,
    insuranceIncluded: false,
    trackingType: 'basic' as const
  },
  { 
    id: 'reguler', 
    name: 'Reguler', 
    description: 'Pengiriman standar 2-3 hari kerja', 
    price: 10000,
    icon: null,
    features: ['Tracking lengkap', 'Max 20kg', 'Asuransi dasar'],
    estimatedDays: '2-3 hari',
    maxWeight: 20,
    insuranceIncluded: true,
    trackingType: 'premium' as const
  },
  { 
    id: 'express', 
    name: 'Express', 
    description: 'Pengiriman cepat 1 hari', 
    price: 20000,
    icon: null,
    features: ['Live tracking', 'Max 10kg', 'Asuransi premium'],
    estimatedDays: '1 hari',
    maxWeight: 10,
    insuranceIncluded: true,
    trackingType: 'realtime' as const
  },
  { 
    id: 'same-day', 
    name: 'Same Day', 
    description: 'Sampai di hari yang sama', 
    price: 35000,
    icon: null,
    features: ['Live tracking', 'Max 5kg', 'Asuransi premium', 'Prioritas'],
    estimatedDays: 'Hari ini',
    maxWeight: 5,
    insuranceIncluded: true,
    trackingType: 'realtime' as const
  },
]

// Hook for fetching saved addresses
export function useSavedAddresses() {
  const [addresses, setAddresses] = useState<SavedAddress[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAddresses = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/customer/addresses', {
        signal,
        headers: { 'Content-Type': 'application/json' }
      })
      if (response.ok) {
        const data = await response.json()
        setAddresses(data.addresses || [])
      } else {
        throw new Error('Failed to fetch addresses')
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message)
        console.error('Error fetching addresses:', err)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  return { addresses, loading, error, fetchAddresses }
}

// Hook for fetching promotions
export function usePromotions() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchPromotions = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/promotions/active', {
        signal,
        headers: { 'Content-Type': 'application/json' }
      })
      if (response.ok) {
        const data = await response.json()
        setPromotions(data.promotions || [])
      } else {
        throw new Error('Failed to fetch promotions')
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message)
        console.error('Error fetching promotions:', err)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  return { promotions, loading, error, fetchPromotions }
}

// Hook for calculating delivery cost - FIXED: Now uses API for consistent pricing
export function useDeliveryCost(
  items: Item[], 
  serviceType: string, 
  formData: Partial<DeliveryFormData>,
  appliedPromo: Promotion | null,
  serviceOptions: ServiceOption[] = DEFAULT_SERVICE_OPTIONS,
  apiServices: ServiceOption[] = []
) {
  // Use API services if available, otherwise fall back to provided serviceOptions
  const activeServiceOptions = apiServices.length > 0 ? apiServices : serviceOptions
  
  // Calculate distance from coordinates (Haversine formula)
  const calculateDistance = useCallback((lat1?: number | null, lon1?: number | null, lat2?: number | null, lon2?: number | null): number => {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 0
    
    const R = 6371 // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180
    const dLon = (lon2 - lon1) * Math.PI / 180
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
    return R * c
  }, [])

  const distance = calculateDistance(
    formData.senderLatitude,
    formData.senderLongitude,
    formData.receiverLatitude,
    formData.receiverLongitude
  )

  // Calculate total value for insurance
  const totalWeight = items.reduce((sum, item) => sum + (item.weight * item.quantity), 0)
  const totalValue = items.reduce((sum, item) => sum + (item.value * item.quantity), 0)
  
  // Map service type from frontend to backend format
  const serviceTypeMap: Record<string, string> = {
    'economy': 'ECONOMY',
    'reguler': 'REGULER',
    'express': 'EXPRESS',
    'same-day': 'SAME_DAY'
  }
  
  // Fetch cost from API
  const [apiCost, setApiCost] = useState<{
    breakdown: {
      shippingCost: number
      insuranceCost: number
      codFee: number
      packagingCost: number
      priorityCost: number
      promoDiscount: number
      subtotal: number
      total: number
    }
    details: {
      basePrice: number
      pricePerKg: number
      pricePerKm: number
      weight: number
      distance: number
      estimatedDays: number
      serviceType: string
    }
  } | null>(null)
  
  const [isLoading, setIsLoading] = useState(false)

  // Call API when dependencies change
  useEffect(() => {
    const fetchCost = async () => {
      // Only call API if we have enough data
      if (!formData.senderCity || !formData.receiverCity || totalWeight <= 0) {
        return
      }
      
      setIsLoading(true)
      try {
        const response = await fetch('/api/customer/deliveries/calculate-cost', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            originCity: formData.senderCity,
            destinationCity: formData.receiverCity,
            originLat: formData.senderLatitude,
            originLng: formData.senderLongitude,
            destLat: formData.receiverLatitude,
            destLng: formData.receiverLongitude,
            weight: totalWeight,
            serviceType: serviceTypeMap[serviceType] || 'REGULER',
            packageValue: totalValue,
            isCOD: formData.isCOD || false,
            codAmount: formData.codAmount || 0,
            packagingType: formData.packagingType || 'BOX',
            isPriority: formData.schedule?.isExpress || false,
            isInsurance: formData.isInsurance || false,
            promoCode: appliedPromo?.code || null
          })
        })
        
        if (response.ok) {
          const data = await response.json()
          if (data.success) {
            setApiCost(data)
          }
        }
      } catch (error) {
        console.error('Error calculating cost:', error)
      } finally {
        setIsLoading(false)
      }
    }
    
    // Debounce API calls
    const timeoutId = setTimeout(fetchCost, 500)
    return () => clearTimeout(timeoutId)
  }, [
    formData.senderCity, 
    formData.receiverCity, 
    formData.senderLatitude,
    formData.senderLongitude,
    formData.receiverLatitude,
    formData.receiverLongitude,
    totalWeight,
    serviceType,
    totalValue,
    formData.isCOD,
    formData.codAmount,
    formData.packagingType,
    formData.schedule?.isExpress,
    formData.isInsurance,
    appliedPromo?.code
  ])

  // Fallback calculation (for when API fails or no route found)
  const fallbackCost = useMemo(() => {
    const servicePrice = activeServiceOptions.find(s => s.id === serviceType)?.price || 10000
    
    // Base cost - including distance if available
    let total = servicePrice * Math.max(totalWeight, 1)
    
    // Add distance-based cost (FIXED: Use same value as backend default)
    if (distance > 0) {
      const pricePerKm = 500 // Same as backend default
      total += distance * pricePerKm
    }
    
    // Insurance cost calculation (FIXED: Use 0.5% to match backend)
    const serviceIncludesInsurance = activeServiceOptions.find(s => s.id === serviceType)?.insuranceIncluded || false
    if (formData.isInsurance && !serviceIncludesInsurance) {
      const insuranceRate = 0.005 // FIXED: 0.5% to match backend (was 0.002)
      total += Math.max(totalValue * insuranceRate, 5000)
    }
    
    // Additional options costs (keep same)
    if (formData.isFragile) total += 5000
    if (formData.isDangerous) total += 10000
    if (formData.requiresCooling) total += 15000
    
    // Packaging cost
    const packagingCosts: Record<string, number> = {
      'standard': 0,
      'premium': 5000,
      'custom': 10000
    }
    total += packagingCosts[formData.packagingType || 'standard'] || 0
    
    // COD fee calculation (FIXED: Use 2.5% to match backend)
    if (formData.isCOD && formData.codAmount) {
      const codFeePercent = 0.025 // FIXED: 2.5% to match backend (was 0.02)
      const codFee = Math.max(formData.codAmount * codFeePercent, 3000)
      total += codFee
    }
    
    // Express pickup fee (FIXED: Use 15000 to match backend)
    if (formData.schedule?.isExpress) total += 15000 // FIXED: was 10000
    
    // Apply promo
    if (appliedPromo) {
      if (appliedPromo.discount < 100) {
        total = total * (1 - appliedPromo.discount / 100)
      } else {
        total -= appliedPromo.discount
      }
    }
    
    return Math.max(Math.round(total), 0)
  }, [items, serviceType, formData, appliedPromo, activeServiceOptions, distance, totalWeight, totalValue])

  // Use API cost if available, otherwise fallback
  const calculatedCost = apiCost?.breakdown?.total ?? fallbackCost

  // Return detailed cost breakdown for display
  const costBreakdown = useMemo(() => {
    const servicePrice = activeServiceOptions.find(s => s.id === serviceType)?.price || 10000
    const baseCost = servicePrice * Math.max(totalWeight, 1)
    
    // FIXED: Use consistent values
    const distanceCost = distance > 0 ? distance * 500 : 0
    
    const serviceIncludesInsurance = activeServiceOptions.find(s => s.id === serviceType)?.insuranceIncluded || false
    const insuranceCost = formData.isInsurance && !serviceIncludesInsurance 
      ? Math.max(totalValue * 0.005, 5000) // FIXED: 0.5%
      : 0
    
    const fragileCost = formData.isFragile ? 5000 : 0
    const dangerousCost = formData.isDangerous ? 10000 : 0
    const coolingCost = formData.requiresCooling ? 15000 : 0
    
    const packagingCosts: Record<string, number> = {
      'standard': 0,
      'premium': 5000,
      'custom': 10000
    }
    const packagingCost = packagingCosts[formData.packagingType || 'standard'] || 0
    
    const codCost = formData.isCOD && formData.codAmount 
      ? Math.max(formData.codAmount * 0.025, 3000) // FIXED: 2.5%
      : 0
    
    const expressCost = formData.schedule?.isExpress ? 15000 : 0 // FIXED: 15000
    
    let promoDiscount = 0
    if (appliedPromo) {
      const subtotal = baseCost + distanceCost + insuranceCost + fragileCost + dangerousCost + 
                       coolingCost + packagingCost + codCost + expressCost
      if (appliedPromo.discount < 100) {
        promoDiscount = subtotal * (appliedPromo.discount / 100)
      } else {
        promoDiscount = appliedPromo.discount
      }
    }

    return {
      baseCost,
      distance: Math.round(distance),
      distanceCost,
      insuranceCost,
      fragileCost,
      dangerousCost,
      coolingCost,
      packagingCost,
      codCost,
      expressCost,
      promoDiscount,
      total: calculatedCost,
      isFromApi: !!apiCost
    }
  }, [items, serviceType, formData, appliedPromo, activeServiceOptions, distance, calculatedCost, totalWeight, totalValue, apiCost])

  return calculatedCost
}

// Hook for calculating total weight
export function useTotalWeight(items: Item[]) {
  return useMemo(() => {
    return items.reduce((sum, item) => sum + (item.weight * item.quantity), 0)
  }, [items])
}

// Hook for calculating total items
export function useTotalItems(items: Item[]) {
  return useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0)
  }, [items])
}

// Phone validation - simplified for Indonesian numbers
export function validatePhoneNumber(phone: string): boolean {
  if (!phone) return false
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '')
  // Check if it's a valid Indonesian phone number (10-13 digits)
  return cleaned.length >= 10 && cleaned.length <= 13
}

// Create new item
export function createNewItem(): Item {
  return {
    id: Date.now().toString(),
    name: '',
    quantity: 1,
    weight: 0,
    category: 'other',
    isFragile: false,
    isDangerous: false,
    isPerishable: false,
    requiresCooling: false,
    value: 0,
  }
}

// Format currency
export function formatCurrency(amount: number): string {
  return `Rp ${amount.toLocaleString('id-ID')}`
}

// Hook for fetching delivery services from API
export function useDeliveryServices() {
  const [services, setServices] = useState<ServiceOption[]>(DEFAULT_SERVICE_OPTIONS)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchServices = useCallback(async (signal?: AbortSignal) => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/api/customer/services', {
        signal,
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        const data = await response.json()
        
        if (data.services && Array.isArray(data.services)) {
          // Transform API services to ServiceOption format
          const transformedServices: ServiceOption[] = data.services.map((service: any) => ({
            id: service.id,
            name: service.name,
            description: service.description || '',
            price: 10000, // Default price - should be calculated based on origin/destination
            icon: null,
            features: [],
            estimatedDays: service.estimatedDays || '2-3',
            maxWeight: 20,
            insuranceIncluded: false,
            trackingType: (service.trackingType === 'basic' || service.trackingType === 'premium' || service.trackingType === 'realtime') 
              ? service.trackingType as const 
              : 'basic' as const
          }))
          setServices(transformedServices)
        }
      } else {
        // Fall back to default services
        console.warn('Failed to fetch services, using defaults')
      }
    } catch (err) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message)
        console.error('Error fetching services:', err)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  return { services, loading, error, fetchServices }
}

// Hook for uploading package photos
export function usePhotoUpload() {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const uploadPhoto = useCallback(async (file: File): Promise<string | null> => {
    try {
      setUploading(true)
      setError(null)

      const formData = new FormData()
      formData.append('photo', file)

      const response = await fetch('/api/customer/deliveries/photos', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to upload photo')
      }

      const data = await response.json()
      return data.photoUrl || null
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
        console.error('Error uploading photo:', err)
      }
      return null
    } finally {
      setUploading(false)
    }
  }, [])

  const deletePhoto = useCallback(async (photoUrl: string): Promise<boolean> => {
    try {
      const encodedUrl = encodeURIComponent(photoUrl)
      const response = await fetch(`/api/customer/deliveries/photos?url=${encodedUrl}`, {
        method: 'DELETE'
      })

      return response.ok
    } catch (err) {
      console.error('Error deleting photo:', err)
      return false
    }
  }, [])

  return { uploading, error, uploadPhoto, deletePhoto }
}

// Hook for saving new address
export function useSaveAddress() {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const saveAddress = useCallback(async (addressData: {
    label: string
    name: string
    phone: string
    address: string
    city?: string
    province?: string
    postalCode?: string
    latitude?: number
    longitude?: number
    isDefault?: boolean
  }): Promise<SavedAddress | null> => {
    try {
      setSaving(true)
      setError(null)

      const response = await fetch('/api/customer/addresses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addressData)
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to save address')
      }

      const data = await response.json()
      return data.address || null
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message)
        console.error('Error saving address:', err)
      }
      return null
    } finally {
      setSaving(false)
    }
  }, [])

  return { saving, error, saveAddress }
}
