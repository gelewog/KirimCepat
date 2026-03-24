'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  MapPin,
  ChevronLeft,
  Search,
  Navigation,
  Phone,
  Clock,
  Building2,
  Warehouse,
  AlertCircle,
  RefreshCw,
  X,
  MapPinned,
  ExternalLink,
  ChevronRight,
  Shield,
  Clock3
} from 'lucide-react'

interface ServiceLocation {
  id: number
  name: string
  type: string
  address: string
  city: string
  province: string
  postalCode: string | null
  latitude: number | null
  longitude: number | null
  phone: string | null
  operatingHours: string | null
  isActive: boolean
}

interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}

const locationTypes = [
  { id: 'all', label: 'Semua', icon: MapPin },
  { id: 'DROP_POINT', label: 'Drop Point', icon: MapPin },
  { id: 'WAREHOUSE', label: 'Gudang', icon: Warehouse },
  { id: 'OFFICE', label: 'Kantor', icon: Building2 }
]

// Fungsi untuk parse jam operasional
const parseOperatingHours = (hoursJson: string | null): string => {
  if (!hoursJson) return 'Hubungi untuk info'
  
  try {
    const hours = JSON.parse(hoursJson)
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
    const dayNames: Record<string, string> = {
      monday: 'Senin', tuesday: 'Selasa', wednesday: 'Rabu',
      thursday: 'Kamis', friday: 'Jumat', saturday: 'Sabtu', sunday: 'Minggu'
    }
    
    const openDays = days.filter(d => hours[d]).map(d => dayNames[d])
    if (openDays.length > 0) {
      return `Buka: ${openDays.join(', ')}`
    }
    
    return 'Hubungi untuk info'
  } catch {
    return hoursJson || 'Hubungi untuk info'
  }
}

// Fungsi sanitasi input
const sanitizeInput = (input: string): string => {
  return input.replace(/[<>]/g, '')
}

export default function LocationsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  
  const [locations, setLocations] = useState<ServiceLocation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [activeType, setActiveType] = useState('all')
  const [selectedCity, setSelectedCity] = useState<string | null>(null)
  
  // Pagination state
  const [pagination, setPagination] = useState<PaginationInfo>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0
  })
  
  // Detail modal state
  const [selectedLocation, setSelectedLocation] = useState<ServiceLocation | null>(null)
  
  // Map view state
  const [showMap, setShowMap] = useState(false)

  // Redirect jika belum login
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const fetchLocations = useCallback(async () => {
    setLoading(true)
    setError(null)
    
    try {
      const params = new URLSearchParams()
      if (activeType !== 'all') params.append('type', activeType)
      if (selectedCity) params.append('city', selectedCity)
      params.append('page', pagination.page.toString())
      params.append('limit', pagination.limit.toString())
      
      const response = await fetch(`/api/customer/locations?${params}`)
      
      if (!response.ok) {
        throw new Error(`Gagal memuat lokasi (${response.status})`)
      }
      
      const data = await response.json()
      
      if (!Array.isArray(data.locations)) {
        throw new Error('Format data tidak valid')
      }
      
      setLocations(data.locations)
      if (data.pagination) {
        setPagination(data.pagination)
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan'
      setError(message)
      console.error('Error fetching locations:', err)
    } finally {
      setLoading(false)
    }
  }, [activeType, selectedCity, pagination.page, pagination.limit])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchLocations()
    }
  }, [fetchLocations, status])

  // Debounced search
  const debouncedSearch = useMemo(() => {
    let timeout: NodeJS.Timeout
    return (value: string) => {
      clearTimeout(timeout)
      timeout = setTimeout(() => setSearchQuery(sanitizeInput(value)), 300)
    }
  }, [])

  const cities = [...new Set(locations.map(l => l.city).filter(Boolean))]

  const filteredLocations = locations.filter(loc => {
    const matchesType = activeType === 'all' || loc.type === activeType
    const matchesCity = !selectedCity || loc.city === selectedCity
    const matchesSearch = !searchQuery || 
      loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.city?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesType && matchesCity && matchesSearch && loc.isActive
  })

  const getLocationIcon = (type: string) => {
    switch (type) {
      case 'WAREHOUSE': return <Warehouse className="w-5 h-5" />
      case 'OFFICE': return <Building2 className="w-5 h-5" />
      default: return <MapPin className="w-5 h-5" />
    }
  }

  const getLocationColor = (type: string) => {
    switch (type) {
      case 'WAREHOUSE': return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
      case 'OFFICE': return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
      default: return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
    }
  }

  const openInMaps = (location: ServiceLocation) => {
    if (location.latitude && location.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${location.latitude},${location.longitude}`
      window.open(url, '_blank')
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setPagination(prev => ({ ...prev, page: newPage }))
    }
  }

  // Loading state untuk initial load
  if (status === 'loading' || (loading && locations.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Lokasi Layanan</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowMap(!showMap)}
              className={`p-2 rounded-xl transition-colors ${
                showMap 
                  ? 'bg-blue-500 text-white' 
                  : 'hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300'
              }`}
              title="Tampilkan peta"
            >
              <MapPinned className="w-5 h-5" />
            </button>
            <button
              onClick={fetchLocations}
              disabled={loading}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Map View */}
      <AnimatePresence>
        {showMap && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 250, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="w-full h-[250px] bg-gray-200 relative">
              {locations.length > 0 && locations[0].latitude && locations[0].longitude ? (
                <iframe
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  src={`https://www.google.com/maps/embed/v1/place?key=AIzaSyBFw0Qbyq9zTFTd-tUY6dZWTgaQzuU17R8&q=${locations.map(l => `${l.latitude},${l.longitude}`).join('|')}&zoom=10`}
                  title="Lokasi Layanan"
                />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <MapPinned className="w-8 h-8 mr-2" />
                  <span>Peta tidak tersedia</span>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Banner */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mx-4 mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-600 dark:text-red-400 flex-1">{error}</p>
              <button
                onClick={fetchLocations}
                className="text-sm text-red-600 dark:text-red-400 underline hover:no-underline"
              >
                Coba lagi
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            onChange={(e) => debouncedSearch(e.target.value)}
            placeholder="Cari lokasi..."
            className="w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm"
          />
        </div>
      </div>

      {/* Type Filter */}
      <div className="px-4 mb-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {locationTypes.map((type) => (
            <button
              key={type.id}
              onClick={() => setActiveType(type.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeType === type.id
                  ? 'bg-blue-500 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
              }`}
            >
              <type.icon className="w-4 h-4" />
              {type.label}
            </button>
          ))}
        </div>
      </div>

      {/* City Filter */}
      {cities.length > 0 && (
        <div className="px-4 mb-4">
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button
              onClick={() => setSelectedCity(null)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                !selectedCity
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
              }`}
            >
              Semua Kota
            </button>
            {cities.map((city) => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  selectedCity === city
                    ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Location List */}
      <div className="px-4 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : filteredLocations.length > 0 ? (
          <>
            {filteredLocations.map((location, index) => (
              <motion.div
                key={location.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedLocation(location)}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${getLocationColor(location.type)}`}>
                    {getLocationIcon(location.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {location.name}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {location.address}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      {location.city}, {location.province}
                    </p>

                    <div className="flex items-center gap-4 mt-3">
                      {location.phone && (
                        <a
                          href={`tel:${location.phone}`}
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1 text-sm text-blue-500"
                        >
                          <Phone className="w-4 h-4" />
                          {location.phone}
                        </a>
                      )}
                      {location.operatingHours && (
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Clock className="w-4 h-4" />
                          <span>Buka hari ini</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {location.latitude && location.longitude && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          openInMaps(location)
                        }}
                        className="p-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
                        title="Buka di Google Maps"
                      >
                        <Navigation className="w-5 h-5" />
                      </button>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setSelectedLocation(location)
                      }}
                      className="p-2 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                      title="Lihat detail"
                    >
                      <ExternalLink className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between py-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Halaman {pagination.page} dari {pagination.totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Tidak ada lokasi ditemukan</p>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedLocation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setSelectedLocation(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="relative">
                <div className={`h-24 ${getLocationColor(selectedLocation.type)} flex items-center justify-center rounded-t-2xl`}>
                  {getLocationIcon(selectedLocation.type)}
                </div>
                <button
                  onClick={() => setSelectedLocation(null)}
                  className="absolute top-4 right-4 p-2 bg-white/20 backdrop-blur rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                      {selectedLocation.name}
                    </h2>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium mt-2 ${
                      selectedLocation.type === 'WAREHOUSE' 
                        ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                        : selectedLocation.type === 'OFFICE'
                        ? 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
                        : 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      {selectedLocation.type === 'DROP_POINT' ? 'Drop Point' : 
                       selectedLocation.type === 'WAREHOUSE' ? 'Gudang' : 'Kantor'}
                    </span>
                  </div>
                </div>

                {/* Info Items */}
                <div className="space-y-4">
                  {/* Alamat */}
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Alamat</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {selectedLocation.address}
                      </p>
                      <p className="text-sm text-gray-500">
                        {selectedLocation.city}, {selectedLocation.province} {selectedLocation.postalCode}
                      </p>
                    </div>
                  </div>

                  {/* Telepon */}
                  {selectedLocation.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-gray-900 dark:text-white">Telepon</p>
                        <a 
                          href={`tel:${selectedLocation.phone}`}
                          className="text-sm text-blue-500 hover:underline"
                        >
                          {selectedLocation.phone}
                        </a>
                      </div>
                    </div>
                  )}

                  {/* Jam Operasional */}
                  <div className="flex items-start gap-3">
                    <Clock3 className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Jam Operasional</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {parseOperatingHours(selectedLocation.operatingHours)}
                      </p>
                    </div>
                  </div>

                  {/* Fasilitas */}
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">Fasilitas</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {selectedLocation.type === 'DROP_POINT' && (
                          <>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Terima Paket</span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Kirim Paket</span>
                          </>
                        )}
                        {selectedLocation.type === 'WAREHOUSE' && (
                          <>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Penyimpanan</span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Sortir Paket</span>
                          </>
                        )}
                        {selectedLocation.type === 'OFFICE' && (
                          <>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Layanan Customer</span>
                            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs">Administrasi</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 mt-6">
                  {selectedLocation.latitude && selectedLocation.longitude && (
                    <button
                      onClick={() => openInMaps(selectedLocation)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
                    >
                      <Navigation className="w-5 h-5" />
                      Buka di Maps
                    </button>
                  )}
                  {selectedLocation.phone && (
                    <button
                      onClick={() => window.open(`tel:${selectedLocation.phone}`)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition-colors"
                    >
                      <Phone className="w-5 h-5" />
                      Hubungi
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
