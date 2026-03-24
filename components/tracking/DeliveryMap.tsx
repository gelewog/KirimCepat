'use client'

import { useState, useEffect, useRef } from 'react'
import { MapPin, ArrowRight, Loader2, Sun, Moon, Satellite } from 'lucide-react'

interface DeliveryMapProps {
  currentLocation: {
    lat: number
    lng: number
    address: string
    lastUpdate: string
  }
  route?: {
    start: string
    end: string
    distance: number
    estimatedTime: number
  }
  senderLocation?: {
    lat: number
    lng: number
  }
}

interface RouteData {
  geometry: [number, number][]
  distance: number
  duration: number
  isFallback?: boolean
  engine?: string
}

type MapTheme = 'light' | 'dark' | 'satellite'

export default function DeliveryMap({ 
  currentLocation, 
  route,
  senderLocation 
}: DeliveryMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const initializedRef = useRef(false)
  const routeFetchedRef = useRef(false)
  const [theme, setTheme] = useState<MapTheme>('light')
  const [routeData, setRouteData] = useState<RouteData | null>(null)
  const [loadingRoute, setLoadingRoute] = useState(false)
  const [routeError, setRouteError] = useState<string | null>(null)
  const [isClient, setIsClient] = useState(false)

  // Only render on client
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Initialize map
  useEffect(() => {
    if (!isClient || !mapContainerRef.current || !currentLocation) return

    const initMap = async () => {
      if (initializedRef.current) return
      
      try {
        const L = await import('leaflet')
        
        // Create map
        mapRef.current = L.map(mapContainerRef.current, {
          center: [currentLocation.lat, currentLocation.lng],
          zoom: 13,
          zoomControl: true
        })

        // Add default tile layer
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap',
          maxZoom: 19
        }).addTo(mapRef.current)

        initializedRef.current = true
        
        // Fetch route after map is initialized
        setTimeout(() => {
          fetchRoute()
        }, 500)
        
      } catch (error) {
        console.error('Error initializing map:', error)
      }
    }

    initMap()

    return () => {
      // Don't cleanup on unmount - keep map
    }
  }, [isClient])

  // Update markers when location changes
  useEffect(() => {
    if (!mapRef.current || !initializedRef.current || !currentLocation) return

    const updateMarkers = async () => {
      const L = await import('leaflet')
      
      const senderLat = senderLocation?.lat ?? -6.2088
      const senderLng = senderLocation?.lng ?? 106.8456
      
      // Clear old markers
      mapRef.current.eachLayer((layer: any) => {
        if (layer instanceof L.Marker) {
          mapRef.current.removeLayer(layer)
        }
      })

      // Sender marker
      L.marker([senderLat, senderLng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: '<div style="background:#22c55e;width:32px;height:32px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:16px;">📦</div>',
          iconSize: [32, 32],
          iconAnchor: [16, 32]
        })
      }).addTo(mapRef.current)
      .bindPopup(`<b>📦 Pengirim</b><br>${route?.start || 'Jakarta'}`)

      // Receiver marker
      L.marker([currentLocation.lat, currentLocation.lng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: '<div style="background:#ef4444;width:32px;height:32px;border-radius:50%;border:3px solid white;display:flex;align-items:center;justify-content:center;font-size:16px;">📍</div>',
          iconSize: [32, 32],
          iconAnchor: [16, 32]
        })
      }).addTo(mapRef.current)
      .bindPopup(`<b>📍 Penerima</b><br>${currentLocation.address}`)
    }

    updateMarkers()
  }, [currentLocation?.lat, currentLocation?.lng, senderLocation?.lat, senderLocation?.lng, route])

  // Update theme
  useEffect(() => {
    if (!mapRef.current || !initializedRef.current) return

    const updateTheme = async () => {
      const L = await import('leaflet')
      
      mapRef.current.eachLayer((layer: any) => {
        if (layer instanceof L.TileLayer) {
          mapRef.current.removeLayer(layer)
        }
      })

      let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
      
      if (theme === 'dark') {
        tileUrl = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      } else if (theme === 'satellite') {
        tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
      }

      L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(mapRef.current)
    }

    updateTheme()
  }, [theme])

  const fetchRoute = async () => {
    if (!mapRef.current || !currentLocation) return
    if (routeFetchedRef.current) return // Prevent duplicate fetches
    
    routeFetchedRef.current = true
    setLoadingRoute(true)
    setRouteError(null)

    const startLat = senderLocation?.lat ?? -6.2088
    const startLng = senderLocation?.lng ?? 106.8456
    
    console.log('Fetching route from:', startLat, startLng, 'to:', currentLocation.lat, currentLocation.lng)
    
    try {
      const url = `/api/deliveries/route?start_lat=${startLat}&start_lng=${startLng}&end_lat=${currentLocation.lat}&end_lng=${currentLocation.lng}`
      
      console.log('Route API URL:', url)
      
      const response = await fetch(url)
      const data = await response.json()

      console.log('Route API response:', data)

      if (data.success && data.route) {
        setRouteData(data.route)
        await addRouteToMap(data.route.geometry, data.route.isFallback)
        
        if (data.route.isFallback) {
          console.warn('Using fallback straight-line route')
        } else {
          console.log('Route calculated using:', data.route.engine)
        }
      } else {
        setRouteError(data.error || 'Rute tidak tersedia')
        console.error('Route error:', data.error)
        await addRouteToMap([[startLat, startLng], [currentLocation.lat, currentLocation.lng]], true)
      }
    } catch (error) {
      console.error('Route fetch error:', error)
      setRouteError('Gagal memuat rute')
      await addRouteToMap([[startLat, startLng], [currentLocation.lat, currentLocation.lng]], true)
    } finally {
      setLoadingRoute(false)
    }
  }

  const addRouteToMap = async (geometry: [number, number][], isFallback: boolean = false) => {
    if (!mapRef.current) return

    const L = await import('leaflet')

    // Remove old route
    mapRef.current.eachLayer((layer: any) => {
      if (layer instanceof L.Polyline) {
        mapRef.current.removeLayer(layer)
      }
    })

    // Add new route - selalu biru (#3b82f6)
    const routeLine = L.polyline(geometry, {
      color: '#3b82f6',
      weight: isFallback ? 3 : 5,
      opacity: isFallback ? 0.5 : 1,
      lineCap: 'round',
      lineJoin: 'round',
      dashArray: isFallback ? '10, 10' : undefined
    }).addTo(mapRef.current)
    
    console.log('Polyline added with', geometry.length, 'points, isFallback:', isFallback)
    console.log('First point:', geometry[0])
    console.log('Last point:', geometry[geometry.length - 1])

    // Fit bounds to show the entire route
    setTimeout(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize()
        const bounds = L.latLngBounds(geometry)
        mapRef.current.fitBounds(bounds, { padding: [30, 30] })
      }
    }, 100)
  }

  // Loading state
  if (!isClient) {
    return (
      <div className="relative h-96 bg-gray-100 rounded-xl flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-gray-400 animate-spin" />
      </div>
    )
  }

  if (!currentLocation) {
    return (
      <div className="relative h-96 bg-gray-100 rounded-xl flex items-center justify-center">
        <div className="text-center">
          <MapPin className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-sm text-gray-500">Lokasi belum tersedia</p>
        </div>
      </div>
    )
  }

  const displayDistance = routeData?.distance 
    ? (routeData.distance / 1000).toFixed(1)
    : route?.distance || 0
    
  const displayDuration = routeData?.duration 
    ? Math.round(routeData.duration / 60)
    : route?.estimatedTime || 0

  return (
    <div className="relative h-96 bg-gray-100 rounded-xl overflow-hidden">
      {/* Map Container */}
      <div ref={mapContainerRef} className="w-full h-full absolute inset-0" />

      {/* Theme Selector */}
      <div className="absolute top-2 right-2 bg-white rounded-lg p-1 z-[1000] shadow flex gap-1">
        <button onClick={() => setTheme('light')} className={`p-1.5 rounded ${theme === 'light' ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'}`}>
          <Sun className="w-4 h-4" />
        </button>
        <button onClick={() => setTheme('dark')} className={`p-1.5 rounded ${theme === 'dark' ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'}`}>
          <Moon className="w-4 h-4" />
        </button>
        <button onClick={() => setTheme('satellite')} className={`p-1.5 rounded ${theme === 'satellite' ? 'bg-blue-500 text-white' : 'hover:bg-gray-100'}`}>
          <Satellite className="w-4 h-4" />
        </button>
      </div>

      {/* Route Info */}
      <div className="absolute bottom-3 left-3 right-3 bg-white rounded-lg p-2.5 z-[1000] shadow">
        {loadingRoute ? (
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
            <span className="text-xs text-gray-500">Menghitung rute...</span>
          </div>
        ) : routeError ? (
          <div className="text-xs text-red-500">{routeError}</div>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1">
                <span className="text-green-500">📦</span>
                <span className="text-gray-700">{route?.start || 'Pengirim'}</span>
              </div>
              <ArrowRight className="w-3 h-3 text-gray-400" />
              <div className="flex items-center gap-1">
                <span className="text-red-500">📍</span>
                <span className="text-gray-700">{route?.end || 'Penerima'}</span>
              </div>
            </div>
            <div className="flex items-center justify-between mt-1 text-xs text-gray-500">
              <span>{displayDistance} km</span>
              <span>≈ {displayDuration} menit</span>
              {routeData?.isFallback && (
                <span className="text-amber-500 text-xs" title="Rute langsung (tidak mengikuti jalan)">⚠️</span>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
