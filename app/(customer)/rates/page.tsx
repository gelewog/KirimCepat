'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  Package,
  Truck,
  Zap,
  Clock,
  MapPin,
  ChevronLeft,
  ArrowRight,
  Info,
  Calculator,
  AlertCircle,
  RefreshCw,
  Loader2,
  Navigation
} from 'lucide-react'

interface RateResult {
  id: number
  originCity: string
  destinationCity: string
  serviceType: string
  basePrice: number
  pricePerKg: number
  pricePerKm: number
  estimatedDays: number
  distance?: number
}

interface ApiResponse {
  rates: RateResult[]
  origin: string
  destination: string
  weight: number
  originCoords?: { lat: number; lng: number }
  destinationCoords?: { lat: number; lng: number }
  distance?: number
  message?: string
  error?: string
}

interface GeoLocation {
  lat: number
  lon: number
  display_name: string
}

const serviceTypes = [
  { id: 'ECONOMY', name: 'Economy', description: '3-4 hari kerja', icon: Package, color: 'from-gray-500 to-gray-400' },
  { id: 'REGULER', name: 'Reguler', description: '2-3 hari kerja', icon: Truck, color: 'from-blue-500 to-blue-400' },
  { id: 'EXPRESS', name: 'Express', description: '1 hari kerja', icon: Zap, color: 'from-orange-500 to-orange-400' },
  { id: 'SAME_DAY', name: 'Same Day', description: 'Hari yang sama', icon: Clock, color: 'from-red-500 to-red-400' }
]

// Simple debounce hook
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

// Haversine formula to calculate distance between two coordinates
function calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180)
}

// Geocoding function using OpenStreetMap Nominatim API
async function geocodeAddress(address: string): Promise<GeoLocation | null> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`,
      {
        headers: {
          'User-Agent': 'KirimCepat/1.0'
        }
      }
    )
    
    if (!response.ok) return null
    
    const data = await response.json()
    
    if (data && data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon),
        display_name: data[0].display_name
      }
    }
    
    return null
  } catch (error) {
    console.error('Geocoding error:', error)
    return null
  }
}

// Calculate delivery cost based on distance and weight
function calculateDeliveryCost(
  basePrice: number, 
  pricePerKg: number, 
  pricePerKm: number,
  weight: number, 
  distance: number
): number {
  // Cost = basePrice + (pricePerKg * weight) + (pricePerKm * distance)
  return basePrice + (pricePerKg * weight) + (pricePerKm * distance)
}

export default function RatesPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [geocoding, setGeocoding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [rates, setRates] = useState<RateResult[]>([])
  const [formData, setFormData] = useState({
    originCity: '',
    destinationCity: '',
    weight: '1',
    serviceType: ''
  })
  const [calculatedRate, setCalculatedRate] = useState<RateResult | null>(null)
  const [apiMessage, setApiMessage] = useState<string | null>(null)
  const [distance, setDistance] = useState<number | null>(null)
  const [originCoords, setOriginCoords] = useState<{lat: number, lng: number} | null>(null)
  const [destinationCoords, setDestinationCoords] = useState<{lat: number, lng: number} | null>(null)

  // Debounce form data changes - 500ms delay
  const debouncedOrigin = useDebounce(formData.originCity, 500)
  const debouncedDestination = useDebounce(formData.destinationCity, 500)
  const debouncedWeight = useDebounce(formData.weight, 300)

  // Validate input - only allow letters, spaces, and dashes
  const validateCityName = (name: string): boolean => {
    const pattern = /^[a-zA-Z\s\-]+$/
    return pattern.test(name) || name === ''
  }

  // Validate weight
  const validateWeight = (weight: string): boolean => {
    const num = parseFloat(weight)
    return !isNaN(num) && num >= 0.1
  }

  // Handle input changes with validation
  const handleOriginChange = (value: string) => {
    if (value === '' || validateCityName(value)) {
      setFormData(prev => ({ ...prev, originCity: value }))
      setError(null)
      setOriginCoords(null) // Reset coordinates when input changes
    }
  }

  const handleDestinationChange = (value: string) => {
    if (value === '' || validateCityName(value)) {
      setFormData(prev => ({ ...prev, destinationCity: value }))
      setError(null)
      setDestinationCoords(null) // Reset coordinates when input changes
    }
  }

  const handleWeightChange = (value: string) => {
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setFormData(prev => ({ ...prev, weight: value }))
      setError(null)
    }
  }

  // Geocode addresses and calculate distance
  const geocodeAndCalculateDistance = useCallback(async () => {
    const origin = debouncedOrigin.trim()
    const destination = debouncedDestination.trim()
    
    if (!origin || !destination) {
      return null
    }

    setGeocoding(true)
    
    try {
      // Geocode both addresses in parallel
      const [originGeo, destGeo] = await Promise.all([
        geocodeAddress(origin),
        geocodeAddress(destination)
      ])

      setGeocoding(false)

      if (originGeo && destGeo) {
        // Calculate distance using Haversine formula
        const dist = calculateHaversineDistance(
          originGeo.lat,
          originGeo.lon,
          destGeo.lat,
          destGeo.lon
        )
        
        setOriginCoords({ lat: originGeo.lat, lng: originGeo.lon })
        setDestinationCoords({ lat: destGeo.lat, lng: destGeo.lon })
        setDistance(dist)
        
        return {
          distance: dist,
          originCoords: { lat: originGeo.lat, lng: originGeo.lon },
          destinationCoords: { lat: destGeo.lat, lng: destGeo.lon }
        }
      } else {
        // If geocoding fails, return null - API will use fallback rates
        return null
      }
    } catch (error) {
      setGeocoding(false)
      return null
    }
  }, [debouncedOrigin, debouncedDestination])

  // Fetch available rates with distance calculation
  const fetchRates = useCallback(async () => {
    const origin = debouncedOrigin.trim()
    const destination = debouncedDestination.trim()
    const weight = parseFloat(debouncedWeight) || 1

    // Skip if either is empty
    if (!origin || !destination) {
      setRates([])
      setApiMessage(null)
      setDistance(null)
      return
    }

    // Check if origin and destination are the same
    if (origin.toLowerCase() === destination.toLowerCase()) {
      setRates([])
      setError('Kota asal dan tujuan tidak boleh sama')
      setApiMessage(null)
      setDistance(null)
      return
    }

    // Check if weight is valid
    if (!validateWeight(debouncedWeight)) {
      setRates([])
      setError('Berat paket minimal 0.1 kg')
      return
    }
    
    setLoading(true)
    setError(null)
    
    try {
      // First try to geocode and calculate distance
      const geoData = await geocodeAndCalculateDistance()
      
      const params = new URLSearchParams({
        origin: origin,
        destination: destination,
        weight: weight.toString()
      })

      // Add coordinates and distance if available
      if (geoData) {
        params.append('originLat', geoData.originCoords.lat.toString())
        params.append('originLng', geoData.originCoords.lng.toString())
        params.append('destLat', geoData.destinationCoords.lat.toString())
        params.append('destLng', geoData.destinationCoords.lng.toString())
        params.append('distance', geoData.distance.toString())
      }
      
      const response = await fetch(`/api/customer/rates?${params}`)
      
      if (!response.ok) {
        throw new Error('Gagal mengambil data tarif')
      }
      
      const data: ApiResponse = await response.json()
      
      if (data.error) {
        setError(data.error)
        setRates([])
      } else {
        setRates(data.rates || [])
        setApiMessage(data.message || null)
        
        // Update distance from API if available
        if (data.distance) {
          setDistance(data.distance)
        }
        
        // Clear error if we have rates
        if (data.rates && data.rates.length > 0) {
          setError(null)
        }
      }
    } catch (err) {
      console.error('Error fetching rates:', err)
      setError('Terjadi kesalahan. Silakan coba lagi.')
      setRates([])
    } finally {
      setLoading(false)
    }
  }, [debouncedOrigin, debouncedDestination, debouncedWeight, geocodeAndCalculateDistance])

  // Trigger fetch when debounced values change
  useEffect(() => {
    fetchRates()
  }, [fetchRates])

  // Calculate price with distance
  const calculatePrice = (rate: RateResult) => {
    const weight = parseFloat(formData.weight) || 1
    const dist = distance || rate.distance || 0
    
    // Use pricePerKm if available, otherwise fallback to old calculation
    if (rate.pricePerKm && rate.pricePerKm > 0) {
      return calculateDeliveryCost(rate.basePrice, rate.pricePerKg, rate.pricePerKm, weight, dist)
    }
    
    // Fallback to old calculation
    return rate.basePrice + (rate.pricePerKg * weight)
  }

  // Calculate price breakdown
  const getPriceBreakdown = (rate: RateResult) => {
    const weight = parseFloat(formData.weight) || 1
    const dist = distance || rate.distance || 0
    const basePrice = rate.basePrice
    const weightPrice = rate.pricePerKg * weight
    const distancePrice = (rate.pricePerKm || 0) * dist
    const total = calculatePrice(rate)
    return { basePrice, weightPrice, distancePrice, total }
  }

  // Handle service type selection
  const handleServiceSelect = (rate: RateResult) => {
    setFormData({ ...formData, serviceType: rate.serviceType })
    setCalculatedRate(rate)
  }

  // Clear selection when rates change
  useEffect(() => {
    if (rates.length === 0) {
      setCalculatedRate(null)
      setFormData(prev => ({ ...prev, serviceType: '' }))
    }
  }, [rates])

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            aria-label="Kembali"
          >
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Cek Tarif</h1>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Calculator Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm"
        >
          <div className="flex items-center gap-2 mb-4">
            <Calculator className="w-5 h-5 text-blue-500" />
            <h2 className="font-semibold text-gray-900 dark:text-white">Kalkulator Tarif</h2>
          </div>

          <div className="space-y-4">
            {/* Origin City */}
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Kota Asal
              </label>
              <input
                type="text"
                value={formData.originCity}
                onChange={(e) => handleOriginChange(e.target.value)}
                placeholder="Jakarta"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                aria-label="Kota Asal"
              />
              {originCoords && (
                <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                  <Navigation className="w-3 h-3" />
                  Koordinat ditemukan
                </p>
              )}
            </div>

            {/* Destination City */}
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Kota Tujuan
              </label>
              <input
                type="text"
                value={formData.destinationCity}
                onChange={(e) => handleDestinationChange(e.target.value)}
                placeholder="Bandung"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                aria-label="Kota Tujuan"
              />
              {destinationCoords && (
                <p className="text-xs text-green-500 mt-1 flex items-center gap-1">
                  <Navigation className="w-3 h-3" />
                  Koordinat ditemukan
                </p>
              )}
            </div>

            {/* Weight */}
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
                Berat Paket (kg)
              </label>
              <input
                type="number"
                min="0.1"
                step="0.1"
                value={formData.weight}
                onChange={(e) => handleWeightChange(e.target.value)}
                placeholder="1"
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                aria-label="Berat Paket"
              />
            </div>

            {/* Distance Display */}
            {(distance !== null || geocoding) && (
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  {geocoding ? (
                    <span className="text-sm text-blue-600 dark:text-blue-400">
                      Menghitung jarak...
                    </span>
                  ) : distance !== null ? (
                    <span className="text-sm text-blue-600 dark:text-blue-400">
                      Jarak: <strong>{distance.toFixed(1)} km</strong>
                    </span>
                  ) : null}
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Loading State */}
        {(loading || geocoding) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm"
          >
            <div className="flex flex-col items-center justify-center">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
              <p className="text-sm text-gray-500">
                {geocoding ? 'Menghitung jarak...' : 'Mencari tarif...'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Error State */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm text-red-700 dark:text-red-300 font-medium">
                  {error}
                </p>
                <button
                  onClick={() => fetchRates()}
                  className="mt-2 flex items-center gap-1 text-xs text-red-600 dark:text-red-400 hover:underline"
                >
                  <RefreshCw className="w-3 h-3" />
                  Coba Lagi
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Service Type Selection */}
        {rates.length > 0 && !loading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-3"
          >
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">
              PILIH LAYANAN
            </h3>
            
            {rates.map((rate) => {
              const service = serviceTypes.find(s => s.id === rate.serviceType)
              const Icon = service?.icon || Package
              const price = calculatePrice(rate)
              const breakdown = getPriceBreakdown(rate)
              const isSelected = formData.serviceType === rate.serviceType
              
              return (
                <button
                  key={rate.id}
                  onClick={() => handleServiceSelect(rate)}
                  className={`w-full p-4 bg-white dark:bg-gray-800 rounded-xl text-left transition-all ${
                    isSelected
                      ? 'ring-2 ring-blue-500 shadow-md border border-blue-500'
                      : 'hover:shadow-md border border-transparent'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${service?.color || 'from-gray-500 to-gray-400'} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                          {service?.name || rate.serviceType}
                          {isSelected && (
                            <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                              Dipilih
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-gray-500">
                          Estimasi {rate.estimatedDays} hari • {service?.description}
                        </p>
                        {distance !== null && (
                          <p className="text-xs text-blue-500 mt-0.5">
                            {distance.toFixed(1)} km
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-blue-600">
                        Rp {price.toLocaleString('id-ID')}
                      </p>
                      <p className="text-xs text-gray-500">
                        {formData.weight} kg
                      </p>
                    </div>
                  </div>
                  
                  {/* Price Breakdown - shown when selected */}
                  {isSelected && (
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                      <p className="text-xs text-gray-500 mb-1">Detail harga:</p>
                      <div className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-gray-600 dark:text-gray-400">
                            Base price: Rp {breakdown.basePrice.toLocaleString('id-ID')}
                          </span>
                          <span className="text-gray-600 dark:text-gray-400">
                            + Rp {breakdown.weightPrice.toLocaleString('id-ID')} ({formData.weight}kg)
                          </span>
                        </div>
                        {breakdown.distancePrice > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-600 dark:text-gray-400">
                              Jarak: {distance?.toFixed(1)} km
                            </span>
                            <span className="text-gray-600 dark:text-gray-400">
                              + Rp {breakdown.distancePrice.toLocaleString('id-ID')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </button>
              )
            })}
          </motion.div>
        )}

        {/* No Results / Empty State */}
        {formData.originCity && formData.destinationCity && !loading && rates.length === 0 && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <MapPin className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500">
              {apiMessage || 'Tarif belum tersedia untuk route ini'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Coba kota lain atau hubungi customer service
            </p>
            <button
              onClick={() => {
                setFormData({ ...formData, originCity: '', destinationCity: '' })
                setRates([])
                setDistance(null)
              }}
              className="mt-4 text-sm text-blue-500 hover:underline flex items-center justify-center gap-1"
            >
              <RefreshCw className="w-4 h-4" />
              Coba Route Lain
            </button>
          </motion.div>
        )}

        {/* Info Card */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
          <div className="flex items-start gap-2">
            <Info className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
                Info Tarif
              </p>
              <ul className="text-xs text-blue-600 dark:text-blue-400 mt-1 space-y-1">
                <li>• Harga sudah termasuk asuransi dasar</li>
                <li>• Harga dihitung berdasarkan jarak dan berat</li>
                <li>• Hubungi kami untuk pengiriman besar</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Action Button */}
        {calculatedRate && (
          <Link
            href={`/deliveries/create?service=${calculatedRate.serviceType}&origin=${encodeURIComponent(calculatedRate.originCity)}&destination=${encodeURIComponent(calculatedRate.destinationCity)}&distance=${distance || ''}`}
            className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium flex items-center justify-center gap-2"
          >
            Buat Pengiriman
            <ArrowRight className="w-4 h-4" />
          </Link>
        )}

        {/* Service Info */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">LAYANAN KAMI</h3>
          
          <div className="space-y-3">
            {serviceTypes.map((service) => {
              const Icon = service.icon
              return (
                <div key={service.id} className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${service.color} flex items-center justify-center`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{service.name}</p>
                    <p className="text-xs text-gray-500">{service.description}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
