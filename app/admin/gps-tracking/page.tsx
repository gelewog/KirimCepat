'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'
import dynamic from 'next/dynamic'

// Dynamic import for Leaflet (avoid SSR issues - leaflet requires window)
const Map = dynamic(() => import('@/components/ui/Map'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-2xl">
      <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-200 border-t-indigo-600"></div>
    </div>
  )
})

interface CourierLocation {
  courierId: number
  courierName: string
  courierAvatar?: string
  isOnline: boolean
  isActive: boolean
  currentJob?: {
    id: number
    trackingCode: string
    destination: string
  }
  location: {
    latitude: number
    longitude: number
    accuracy: number | null
    speed: number | null
    heading: number | null
    battery: number | null
    timestamp: string
  } | null
  lastLocation?: {
    latitude: number
    longitude: number
    timestamp: string
  }
  stats?: {
    totalDeliveriesToday: number
    completedToday: number
    distanceToday: number
  }
}

export default function GPSTrackingPage() {
  const [locations, setLocations] = useState<CourierLocation[]>([])
  const [filteredLocations, setFilteredLocations] = useState<CourierLocation[]>([])
  const [loading, setLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const [search, setSearch] = useState('')
  const [filterOnline, setFilterOnline] = useState(true)
  const [filterBattery, setFilterBattery] = useState(false)
  const [selectedCourier, setSelectedCourier] = useState<CourierLocation | null>(null)
  const [showDetail, setShowDetail] = useState(false)

  useEffect(() => {
    fetchLocations()
    
    // Poll every 10 seconds for real-time updates
    const interval = setInterval(fetchLocations, 10000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    filterLocations()
  }, [locations, search, filterOnline, filterBattery])

  const fetchLocations = async () => {
    try {
      const response = await fetch('/api/courier/location?includeStats=true&includeJobs=true')
      const data = await response.json()
      setLocations(data.locations || [])
      setLastUpdate(new Date())
    } catch (error) {
      console.error('Error fetching locations:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterLocations = () => {
    let filtered = [...locations]

    // Search filter
    if (search) {
      filtered = filtered.filter(c => 
        c.courierName.toLowerCase().includes(search.toLowerCase()) ||
        c.courierId.toString().includes(search)
      )
    }

    // Online filter
    if (filterOnline) {
      filtered = filtered.filter(c => c.isOnline)
    }

    // Battery filter
    if (filterBattery) {
      filtered = filtered.filter(c => c.location?.battery && c.location.battery < 20)
    }

    setFilteredLocations(filtered)
  }

  const getBatteryIcon = (level: number | null) => {
    if (level === null) return '🔋'
    if (level >= 80) return '⚡'
    if (level >= 50) return '🔋'
    return '🪫'
  }

  const getSpeedIcon = (speed: number | null) => {
    if (speed === null) return '🚶'
    if (speed < 10) return '🚶'
    if (speed < 30) return '🏍️'
    return '🚚'
  }

  // Get markers for map
  const mapMarkers = filteredLocations
    .filter(c => c.location)
    .map(courier => ({
      position: [courier.location!.latitude, courier.location!.longitude] as [number, number],
      title: courier.courierName,
      type: 'courier' as const,
      info: courier.isActive ? `Mengantar: ${courier.currentJob?.trackingCode || '-'}` : 'Tersedia'
    }))

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 
            border-indigo-200 border-t-indigo-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 bg-indigo-600 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="h-screen flex flex-col p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
            to-purple-600 bg-clip-text text-transparent">
            GPS Tracking Kurir
          </h1>
          <p className="text-gray-500 mt-1">
            Pantau posisi kurir secara real-time
          </p>
        </div>

        <div className="flex items-center space-x-4">
          {/* Last Update */}
          {lastUpdate && (
            <div className="text-sm text-gray-500">
              Update: {format(lastUpdate, 'HH:mm:ss')}
              <span className="ml-2 text-green-600">● Live</span>
            </div>
          )}

          {/* Refresh Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={fetchLocations}
            className="flex items-center space-x-2 px-4 py-2 
              bg-gradient-to-r from-indigo-600 to-purple-600 
              text-white rounded-xl transition-all shadow-lg 
              hover:shadow-xl"
          >
            <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" 
                strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </motion.button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-0">
        {/* Left Panel - Courier List */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg 
          overflow-hidden flex flex-col">
          {/* Filters */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="space-y-3">
              {/* Search */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari kurir..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 
                    dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 
                    text-gray-900 dark:text-white focus:ring-2 
                    focus:ring-indigo-500"
                />
                <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" 
                  fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" 
                    strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>

              {/* Filter Toggles */}
              <div className="flex space-x-2">
                <button
                  onClick={() => setFilterOnline(!filterOnline)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium 
                    transition-colors
                    ${filterOnline 
                      ? 'bg-green-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  🟢 Online
                </button>
                <button
                  onClick={() => setFilterBattery(!filterBattery)}
                  className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium 
                    transition-colors
                    ${filterBattery 
                      ? 'bg-red-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                >
                  🔋 Low
                </button>
              </div>

              {/* Stats */}
              <div className="text-sm text-gray-500">
                <span className="font-medium text-indigo-600">
                  {filteredLocations.length}
                </span> kurir aktif
                {filteredLocations.length !== locations.length && (
                  <span className="ml-1">
                    (dari {locations.length} total)
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Courier List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            <AnimatePresence>
              {filteredLocations.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Tidak ada kurir
                </div>
              ) : (
                filteredLocations.map((courier, index) => (
                  <motion.div
                    key={courier.courierId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ delay: index * 0.05 }}
                    className={`bg-gray-50 dark:bg-gray-700/50 rounded-xl 
                      p-4 cursor-pointer hover:shadow-md transition-all
                      ${selectedCourier?.courierId === courier.courierId 
                        ? 'ring-2 ring-indigo-500' : ''}`}
                    onClick={() => {
                      setSelectedCourier(courier)
                      setShowDetail(true)
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-3">
                        {courier.courierAvatar ? (
                          <img
                            src={courier.courierAvatar}
                            alt={courier.courierName}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <img
                            src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(courier.courierName)}&backgroundColor=6366f1,8b5cf6,a855f7`}
                            alt={courier.courierName}
                            className="w-10 h-10 rounded-full"
                          />
                        )}
                        <div>
                          <h3 className="font-medium text-gray-900 
                            dark:text-white">
                            {courier.courierName}
                          </h3>
                          <p className="text-xs text-gray-500">
                            ID: #{courier.courierId}
                          </p>
                        </div>
                      </div>
                      <span className={`w-2 h-2 rounded-full 
                        ${courier.isOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
                    </div>

                    {courier.location && (
                      <div className="space-y-2 mt-3">
                        {/* Status Icons */}
                        <div className="flex items-center space-x-2 text-xs">
                          <span className="flex items-center">
                            {getBatteryIcon(courier.location.battery)}
                            <span className={`ml-1 ${
                              courier.location.battery && courier.location.battery < 20 
                                ? 'text-red-600' : ''
                            }`}>
                              {courier.location.battery || '?'}%
                            </span>
                          </span>
                          <span className="flex items-center">
                            {getSpeedIcon(courier.location.speed)}
                            <span className="ml-1">
                              {courier.location.speed?.toFixed(0) || 0} km/h
                            </span>
                          </span>
                        </div>

                        {/* Current Job */}
                        {courier.currentJob && (
                          <div className="bg-indigo-50 dark:bg-indigo-900/20 
                            rounded-lg p-2 text-xs">
                            <p className="text-indigo-600 dark:text-indigo-400 
                              font-medium">
                              #{courier.currentJob.trackingCode}
                            </p>
                            <p className="text-gray-500 truncate">
                              {courier.currentJob.destination}
                            </p>
                          </div>
                        )}

                        {/* Last Update */}
                        <p className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(courier.location.timestamp), 
                            { addSuffix: true, locale: id })}
                        </p>
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Right Panel - Map */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-800 
          rounded-2xl shadow-lg overflow-hidden relative" style={{ height: '600px', zIndex: 0 }}>
          {/* Map using Leaflet (FREE!) */}
          <div className="relative z-0" style={{ height: '100%' }}>
            <Map
              markers={mapMarkers}
              height="100%"
            />
          </div>

          {/* Map Controls Info */}
          <div className="absolute top-4 left-4 bg-white/90 
            backdrop-blur-sm rounded-lg shadow-lg p-3 text-sm z-10">
            <p className="font-medium text-gray-900">
              {filteredLocations.length} Kurir Aktif
            </p>
            <p className="text-xs text-gray-500">
              Klik marker untuk detail
            </p>
          </div>

          {/* Legend */}
          <div className="absolute bottom-4 left-4 bg-white/90 
            backdrop-blur-sm rounded-lg shadow-lg p-3 text-xs z-10">
            <div className="space-y-1">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-indigo-500 rounded-full mr-2"></div>
                <span>Kurir</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                <span>Tujuan</span>
              </div>
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                <span>Asal</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Courier Detail Modal */}
      <AnimatePresence>
        {showDetail && selectedCourier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm 
              flex items-center justify-center z-[100] p-4"
            onClick={() => setShowDetail(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-900 rounded-2xl 
                shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto z-[101]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    {selectedCourier.courierAvatar ? (
                      <img
                        src={selectedCourier.courierAvatar}
                        alt={selectedCourier.courierName}
                        className="w-16 h-16 rounded-2xl object-cover"
                      />
                    ) : (
                      <img
                        src={`https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(selectedCourier.courierName)}&backgroundColor=6366f1,8b5cf6,a855f7`}
                        alt={selectedCourier.courierName}
                        className="w-16 h-16 rounded-2xl"
                      />
                    )}
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900 
                        dark:text-white">
                        {selectedCourier.courierName}
                      </h2>
                      <p className="text-gray-500">
                        ID: #{selectedCourier.courierId}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className={`px-3 py-1 rounded-lg text-xs font-medium
                          ${selectedCourier.isOnline 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'}`}>
                          {selectedCourier.isOnline ? 'Online' : 'Offline'}
                        </span>
                        {selectedCourier.isActive && (
                          <span className="px-3 py-1 bg-yellow-100 
                            text-yellow-800 rounded-lg text-xs font-medium">
                            Sedang Bertugas
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowDetail(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg 
                      transition-colors"
                  >
                    <svg className="w-5 h-5 text-gray-500" fill="none" 
                      stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Current Location */}
                {selectedCourier.location && (
                  <div className="bg-gray-50 dark:bg-gray-800/50 
                    rounded-xl p-4 mb-4">
                    <h3 className="font-medium text-gray-900 mb-3">
                      Lokasi Saat Ini
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-gray-500">Latitude</p>
                        <p className="text-sm font-mono">
                          {selectedCourier.location.latitude.toFixed(6)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Longitude</p>
                        <p className="text-sm font-mono">
                          {selectedCourier.location.longitude.toFixed(6)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Akurasi</p>
                        <p className="text-sm">
                          {selectedCourier.location.accuracy?.toFixed(1) || '-'} m
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Kecepatan</p>
                        <p className="text-sm">
                          {selectedCourier.location.speed?.toFixed(1) || 0} km/h
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Baterai</p>
                        <p className={`text-sm ${
                          selectedCourier.location.battery && 
                          selectedCourier.location.battery < 20 
                            ? 'text-red-600' : ''
                        }`}>
                          {selectedCourier.location.battery || '-'}%
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Last Update</p>
                        <p className="text-sm">
                          {format(new Date(selectedCourier.location.timestamp), 
                            'HH:mm:ss')}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Current Job */}
                {selectedCourier.currentJob && (
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 
                    rounded-xl p-4 mb-4">
                    <h3 className="font-medium text-indigo-900 
                      dark:text-indigo-200 mb-2">
                      Tugas Saat Ini
                    </h3>
                    <div className="space-y-2">
                      <p className="text-sm">
                        <span className="font-medium">Tracking:</span>{' '}
                        #{selectedCourier.currentJob.trackingCode}
                      </p>
                      <p className="text-sm">
                        <span className="font-medium">Tujuan:</span>{' '}
                        {selectedCourier.currentJob.destination}
                      </p>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      if (selectedCourier.location) {
                        const url = `https://www.openstreetmap.org/?mlat=${selectedCourier.location.latitude}&mlon=${selectedCourier.location.longitude}#map=15/${selectedCourier.location.latitude}/${selectedCourier.location.longitude}`
                        window.open(url, '_blank')
                      }
                    }}
                    className="flex-1 px-4 py-2 bg-indigo-600 text-white 
                      rounded-lg hover:bg-indigo-700 transition-colors 
                      flex items-center justify-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Buka di OSM</span>
                  </button>
                  <button
                    onClick={() => {
                      if (selectedCourier.location) {
                        const url = `https://www.google.com/maps?q=${selectedCourier.location.latitude},${selectedCourier.location.longitude}`
                        window.open(url, '_blank')
                      }
                    }}
                    className="flex-1 px-4 py-2 bg-green-600 text-white 
                      rounded-lg hover:bg-green-700 transition-colors 
                      flex items-center justify-center space-x-2"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    </svg>
                    <span>Google Maps</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
