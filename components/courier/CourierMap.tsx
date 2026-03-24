'use client'

import { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import { MapPin, Loader2, Navigation } from 'lucide-react'

interface CourierMapProps {
  currentLocation: {
    lat: number
    lng: number
    address: string
    lastUpdate: string
    heading?: number | null
    speed?: number | null
  }
  senderLocation?: {
    lat: number
    lng: number
    address?: string
  }
  receiverLocation?: {
    lat: number
    lng: number
    address?: string
  }
  route?: {
    start: string
    end: string
    distance: number
    estimatedTime: number
  }
  layer?: 'default' | 'satellite' | 'terrain'
  showTraffic?: boolean
  showWaypoints?: boolean
  onRouteCalculated?: (info: { distance: number; duration: number; polyline?: string }) => void
  selectedRouteGeometry?: [number, number][] | null
  routeColor?: string
  highlightedInstruction?: {
    lat: number
    lng: number
    instruction: string
    name: string
    distance: number
  } | null
}

interface RouteData {
  geometry: [number, number][]
  distance: number
  duration: number
  isFallback?: boolean
  engine?: string
}

interface LocationDetails {
  road?: string
  suburb?: string
  city_district?: string
  city?: string
  county?: string
  state?: string
  country?: string
  display_name?: string
}

type CongestionLevel = 'low' | 'moderate' | 'heavy'

function getTrafficColor(congestion: CongestionLevel): string {
  switch (congestion) {
    case 'low': return '#22c55e'
    case 'moderate': return '#eab308'
    case 'heavy': return '#ef4444'
    default: return '#3b82f6'
  }
}

export interface CourierMapRef {
  centerToLocation: () => void
  centerToCoordinate: (lat: number, lng: number) => void
  centerToRoute: () => void
  setBearing: (bearing: number) => void
  setFollowMode: (enabled: boolean) => void
}

const CourierMap = forwardRef<CourierMapRef, CourierMapProps>(function CourierMap({
  currentLocation,
  route,
  senderLocation,
  receiverLocation,
  layer = 'default',
  showTraffic = false,
  showWaypoints = true,
  onRouteCalculated,
  selectedRouteGeometry,
  routeColor = '#3b82f6',
  highlightedInstruction
}, ref) {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<any>(null)
  const markersLayerRef = useRef<any>(null)
  const routeLayerRef = useRef<any>(null)
  const trafficLayerRef = useRef<any>(null)
  const courierMarkerRef = useRef<any>(null)
  const highlightMarkerRef = useRef<any>(null)
  const waypointLayerRef = useRef<any>(null)
  const isInitializedRef = useRef(false)
  const routeFetchedRef = useRef(false)
  const waypointCacheRef = useRef<Map<string, LocationDetails>>(new Map())
  const showWaypointsRef = useRef(showWaypoints)
  
  const [routeData, setRouteData] = useState<RouteData | null>(null)
  const [loadingRoute, setLoadingRoute] = useState(false)
  const [routeError, setRouteError] = useState<string | null>(null)
  const [isClient, setIsClient] = useState(false)
  const [trafficData, setTrafficData] = useState<{ congestion: CongestionLevel } | null>(null)
  const [followMode, setFollowMode] = useState(false)
  const [rotateMap, setRotateMap] = useState(false)
  const [currentBearing, setCurrentBearing] = useState(0)

  // Keep ref in sync with prop
  useEffect(() => {
    showWaypointsRef.current = showWaypoints
  }, [showWaypoints])

  useEffect(() => {
    setIsClient(true)
  }, [])

  // Function to reverse geocode coordinates to get location details
  const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<LocationDetails | null> => {
    const cacheKey = `${lat.toFixed(4)},${lng.toFixed(4)}`
    
    // Check cache first
    if (waypointCacheRef.current.has(cacheKey)) {
      return waypointCacheRef.current.get(cacheKey) || null
    }
    
    try {
      // Using Nominatim OpenStreetMap API
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
        { headers: { 'Accept-Language': 'id' } }
      )
      
      if (!response.ok) return null
      
      const data = await response.json()
      
      const details: LocationDetails = {
        road: data.address?.road || data.address?.street || data.address?.pedestrian,
        suburb: data.address?.suburb,
        city_district: data.address?.city_district || data.address?.district,
        city: data.address?.city || data.address?.town || data.address?.village,
        county: data.address?.county,
        state: data.address?.state,
        country: data.address?.country,
        display_name: data.display_name
      }
      
      // Cache the result
      waypointCacheRef.current.set(cacheKey, details)
      
      return details
    } catch (error) {
      console.error('Reverse geocode error:', error)
      return null
    }
  }, [])

  // Function to add waypoint markers along the route
  const addWaypointMarkers = useCallback(async (geometry: [number, number][]) => {
    if (!mapInstanceRef.current || geometry.length < 2) return

    const L = await import('leaflet')

    // Clear existing waypoint markers
    if (waypointLayerRef.current) {
      waypointLayerRef.current.clearLayers()
    } else {
      waypointLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current)
    }

    // If showWaypoints is false, just clear and return
    if (!showWaypointsRef.current) return

    // Add markers at regular intervals along the route
    const interval = Math.max(1, Math.floor(geometry.length / 8)) // Add ~8 markers along the route
    const waypoints: Array<{ lat: number; lng: number; index: number }> = []
    
    for (let i = interval; i < geometry.length - interval; i += interval) {
      const [lat, lng] = geometry[i]
      waypoints.push({ lat, lng, index: i })
    }

    // Add markers for each waypoint
    for (const waypoint of waypoints) {
      const { lat, lng, index } = waypoint
      
      // Create waypoint marker with hover effects
      const markerHtml = `
        <div class="waypoint-marker" style="
          width: 14px;
          height: 14px;
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          border: 2px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(139, 92, 246, 0.5);
          cursor: pointer;
          transition: all 0.2s ease;
        " onmouseover="this.style.transform='scale(1.3)';this.style.boxShadow='0 4px 12px rgba(139, 92, 246, 0.7)'" 
           onmouseout="this.style.transform='scale(1)';this.style.boxShadow='0 2px 8px rgba(139, 92, 246, 0.5)'">
        </div>
      `
      
      const marker = L.marker([lat, lng], {
        icon: L.divIcon({
          className: 'custom-waypoint-marker',
          html: markerHtml,
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        })
      }).addTo(waypointLayerRef.current)

      // Add click/hover popup with location details
      marker.on('click', async () => {
        const details = await reverseGeocode(lat, lng)
        
        const popupContent = details ? `
          <div style="padding: 12px; min-width: 220px; max-width: 300px;">
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
              <div style="width: 24px; height: 24px; background: linear-gradient(135deg, #8b5cf6, #7c3aed); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <span style="font-weight: 600; font-size: 14px; color: #1f2937;">Titik Rute #${index}</span>
            </div>
            <div style="font-size: 12px; color: #6b7280; line-height: 1.6;">
              ${details.road ? `<div style="margin-bottom: 4px;"><strong>Jalan:</strong> ${details.road}</div>` : ''}
              ${details.suburb ? `<div style="margin-bottom: 4px;"><strong>Kelurahan:</strong> ${details.suburb}</div>` : ''}
              ${details.city_district ? `<div style="margin-bottom: 4px;"><strong>Kecamatan:</strong> ${details.city_district}</div>` : ''}
              ${details.city ? `<div style="margin-bottom: 4px;"><strong>Kota:</strong> ${details.city}</div>` : ''}
              ${details.county ? `<div style="margin-bottom: 4px;"><strong>Kabupaten:</strong> ${details.county}</div>` : ''}
              ${details.state ? `<div style="margin-bottom: 4px;"><strong>Provinsi:</strong> ${details.state}</div>` : ''}
              <div style="margin-top: 8px; padding-top: 8px; border-top: 1px solid #e5e7eb; font-size: 11px; color: #9ca3af;">
                Koordinat: ${lat.toFixed(5)}, ${lng.toFixed(5)}
              </div>
            </div>
          </div>
        ` : `
          <div style="padding: 12px; text-align: center;">
            <div style="font-size: 12px; color: #6b7280;">Memuat detail lokasi...</div>
          </div>
        `
        
        marker.bindPopup(popupContent, {
          offset: [0, -10],
          closeButton: true,
          className: 'waypoint-popup'
        }).openPopup()
      })
    }
  }, [reverseGeocode])

  const addRouteToMap = useCallback(async (geometry: [number, number][], isFallback: boolean = false) => {
    if (!mapInstanceRef.current) return

    const L = await import('leaflet')

    if (routeLayerRef.current) {
      mapInstanceRef.current.removeLayer(routeLayerRef.current)
    }

    if (!isFallback) {
      L.polyline(geometry, {
        color: '#3b82f6',
        weight: 8,
        opacity: 0.2,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(mapInstanceRef.current)
    }

    routeLayerRef.current = L.polyline(geometry, {
      color: isFallback ? '#f59e0b' : '#3b82f6',
      weight: isFallback ? 3 : 5,
      opacity: isFallback ? 0.5 : 1,
      lineCap: 'round',
      lineJoin: 'round',
      dashArray: isFallback ? '10, 10' : undefined
    }).addTo(mapInstanceRef.current)

    // Add waypoint markers along the route
    await addWaypointMarkers(geometry)

    setTimeout(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize()
        const bounds = L.latLngBounds(geometry)
        mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] })
      }
    }, 100)
  }, [addWaypointMarkers])

  const fetchRoute = useCallback(async () => {
    if (!mapInstanceRef.current || !currentLocation) return
    if (routeFetchedRef.current) return
    
    routeFetchedRef.current = true
    setLoadingRoute(true)
    setRouteError(null)

    const startLat = senderLocation?.lat ?? -6.2088
    const startLng = senderLocation?.lng ?? 106.8456
    
    try {
      const url = `/api/deliveries/route?start_lat=${startLat}&start_lng=${startLng}&end_lat=${currentLocation.lat}&end_lng=${currentLocation.lng}`
      
      const response = await fetch(url)
      const data = await response.json()

      if (data.success && data.route) {
        setRouteData(data.route)
        await addRouteToMap(data.route.geometry, data.route.isFallback)
        
        if (onRouteCalculated) {
          onRouteCalculated({
            distance: data.route.distance,
            duration: data.route.duration,
            polyline: JSON.stringify(data.route.geometry)
          })
        }
      } else {
        setRouteError(data.error || 'Rute tidak tersedia')
        await addRouteToMap([[startLat, startLng], [currentLocation.lat, currentLocation.lng]], true)
      }
    } catch (error) {
      console.error('Route fetch error:', error)
      setRouteError('Gagal memuat rute')
      await addRouteToMap([[startLat, startLng], [currentLocation.lat, currentLocation.lng]], true)
    } finally {
      setLoadingRoute(false)
    }
  }, [currentLocation, senderLocation, onRouteCalculated, addRouteToMap])

  const updateTileLayer = useCallback(async (layerType: string) => {
    if (!mapInstanceRef.current) return
    
    const L = await import('leaflet')
    
    mapInstanceRef.current.eachLayer((layerItem: any) => {
      if (layerItem instanceof L.TileLayer) {
        mapInstanceRef.current?.removeLayer(layerItem)
      }
    })

    let tileUrl = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
    let attribution = '&copy; OpenStreetMap'
    
    switch (layerType) {
      case 'satellite':
        tileUrl = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
        attribution = '&copy; Esri'
        break
      case 'terrain':
        tileUrl = 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png'
        attribution = '&copy; OpenTopoMap'
        break
    }

    L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 19
    }).addTo(mapInstanceRef.current)
  }, [])

  // Initialize map - only once
  useEffect(() => {
    if (!isClient || !mapContainerRef.current || isInitializedRef.current) return

    const initMap = async () => {
      try {
        const L = await import('leaflet')
        
        if (isInitializedRef.current) return
        isInitializedRef.current = true
        
        mapInstanceRef.current = L.map(mapContainerRef.current, {
          center: [currentLocation.lat, currentLocation.lng],
          zoom: 13,
          zoomControl: false
        })

        L.control.zoom({
          position: 'bottomright'
        }).addTo(mapInstanceRef.current)

        await updateTileLayer(layer || 'default')
        
        setTimeout(() => {
          fetchRoute()
        }, 500)
        
      } catch (error) {
        console.error('Error initializing map:', error)
      }
    }

    initMap()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
        isInitializedRef.current = false
        routeFetchedRef.current = false
      }
    }
  }, [isClient])

  // Update markers when location changes
  useEffect(() => {
    if (!mapInstanceRef.current || !currentLocation) return

    const updateMarkers = async () => {
      const L = await import('leaflet')
      
      const senderLat = senderLocation?.lat ?? -6.2088
      const senderLng = senderLocation?.lng ?? 106.8456
      
      if (markersLayerRef.current) {
        markersLayerRef.current.clearLayers()
      } else {
        markersLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current)
      }

      const packageIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>'
      const mapPinIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
      const truckIconSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-2.48-3.1A1 1 0 0 0 18.52 9H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>'

      L.marker([senderLat, senderLng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: `<div style="background: linear-gradient(135deg, #22c55e, #16a34a); width: 40px; height: 40px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(34, 197, 94, 0.4);">${packageIconSvg}</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 40]
        })
      }).addTo(markersLayerRef.current)
      .bindPopup(`<b style="font-size:14px;">Lokasi Pickup</b><br>${route?.start || senderLocation?.address || 'Pengirim'}`)

      // Get destination coordinates from receiverLocation prop or use from route data
      const destLat = receiverLocation?.lat || (routeData?.geometry ? routeData.geometry[routeData.geometry.length - 1]?.[0] : null) || -6.2290
      const destLng = receiverLocation?.lng || (routeData?.geometry ? routeData.geometry[routeData.geometry.length - 1]?.[1] : null) || 106.8670

      L.marker([destLat, destLng], {
        icon: L.divIcon({
          className: 'custom-marker',
          html: `<div style="background: linear-gradient(135deg, #ef4444, #dc2626); width: 40px; height: 40px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);">${mapPinIconSvg}</div>`,
          iconSize: [40, 40],
          iconAnchor: [20, 40]
        })
      }).addTo(markersLayerRef.current)
      .bindPopup(`<b style="font-size:14px;">Lokasi Tujuan</b><br>${route?.end || 'Penerima'}`)

      if (courierMarkerRef.current) {
        // Smooth animation using setLatLng with animation
        courierMarkerRef.current.setLatLng(
          [currentLocation.lat, currentLocation.lng],
          { animate: true, duration: 0.5 }
        )
        courierMarkerRef.current.setPopupContent(`<b style="font-size:14px;">Lokasi Anda</b><n>Terakhir update: ${new Date(currentLocation.lastUpdate).toLocaleTimeString()}`)
        
        // Rotate marker icon based on heading
        const markerElement = courierMarkerRef.current.getElement()
        if (markerElement) {
          const iconDiv = markerElement.querySelector('div') as HTMLElement
          if (iconDiv && currentLocation.heading) {
            iconDiv.style.transform = `rotate(${currentLocation.heading}deg)`
            iconDiv.style.transition = 'transform 0.3s ease-out'
          }
        }
      } else {
        // Create new marker with smooth animation
        courierMarkerRef.current = L.marker([currentLocation.lat, currentLocation.lng], {
          icon: L.divIcon({
            className: 'courier-marker',
            html: `<div style="background: linear-gradient(135deg, #3b82f6, #2563eb); width: 36px; height: 36px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.5); animation: pulse 2s infinite; transform: rotate(${currentLocation.heading || 0}deg); transition: transform 0.3s ease-out;"><style>@keyframes pulse { 0%, 100% { transform: scale(1) rotate(${currentLocation.heading || 0}deg); } 50% { transform: scale(1.1) rotate(${currentLocation.heading || 0}deg); } }</style>${truckIconSvg}</div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18]
          }),
          // Enable smooth movement
          draggable: false,
          autoPan: false,
          keyboard: false
        }).addTo(mapInstanceRef.current)
        .bindPopup(`<b style="font-size:14px;">Lokasi Anda</b><br>Terakhir update: ${new Date(currentLocation.lastUpdate).toLocaleTimeString()}`)
      }
    }

    updateMarkers()
  }, [currentLocation?.lat, currentLocation?.lng, senderLocation?.lat, senderLocation?.lng, route])

  // Update layer when prop changes
  useEffect(() => {
    if (mapInstanceRef.current) {
      updateTileLayer(layer)
    }
  }, [layer, updateTileLayer])

  // Update traffic layer
  useEffect(() => {
    if (!mapInstanceRef.current) return
    
    const updateTraffic = async () => {
      const L = await import('leaflet')
      
      if (trafficLayerRef.current) {
        mapInstanceRef.current?.removeLayer(trafficLayerRef.current)
        trafficLayerRef.current = null
      }
      
      if (showTraffic && routeData?.geometry) {
        const congestionLevels: CongestionLevel[] = ['low', 'moderate', 'heavy']
        const congestion = congestionLevels[Math.floor(Math.random() * 3)]
        
        setTrafficData({ congestion })
        
        trafficLayerRef.current = L.polyline(routeData.geometry, {
          color: getTrafficColor(congestion),
          weight: 10,
          opacity: 0.3,
          lineCap: 'round',
          lineJoin: 'round'
        }).addTo(mapInstanceRef.current)
      }
    }
    
    updateTraffic()
  }, [showTraffic, routeData])

  // Update route when selectedRouteGeometry changes
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedRouteGeometry) return

    const updateSelectedRoute = async () => {
      const L = await import('leaflet')

      if (routeLayerRef.current) {
        mapInstanceRef.current?.removeLayer(routeLayerRef.current)
      }

      // Clear existing waypoint markers
      if (waypointLayerRef.current) {
        waypointLayerRef.current.clearLayers()
      }

      // Add shadow/outline
      L.polyline(selectedRouteGeometry, {
        color: '#3b82f6',
        weight: 8,
        opacity: 0.2,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(mapInstanceRef.current)

      // Add main route line
      routeLayerRef.current = L.polyline(selectedRouteGeometry, {
        color: routeColor,
        weight: 5,
        opacity: 1,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(mapInstanceRef.current)

      // Add waypoint markers along the route
      await addWaypointMarkers(selectedRouteGeometry)

      // Fit bounds to show entire route
      setTimeout(() => {
        if (mapInstanceRef.current) {
          const bounds = L.latLngBounds(selectedRouteGeometry)
          mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] })
        }
      }, 100)
    }

    updateSelectedRoute()
  }, [selectedRouteGeometry, routeColor, addWaypointMarkers])

  // Effect to handle showWaypoints toggle
  useEffect(() => {
    if (!mapInstanceRef.current || !routeData?.geometry) return
    
    // Re-add waypoint markers when showWaypoints changes
    addWaypointMarkers(routeData.geometry)
  }, [showWaypoints, routeData?.geometry, addWaypointMarkers])

  // Auto-Follow Mode: Auto center map when location changes
  useEffect(() => {
    if (!mapInstanceRef.current || !currentLocation || !followMode) return
    
    mapInstanceRef.current.setView(
      [currentLocation.lat, currentLocation.lng],
      mapInstanceRef.current.getZoom(),
      { animate: true, duration: 0.3 }
    )
  }, [currentLocation, followMode])

  // Update highlight marker when highlightedInstruction changes
  useEffect(() => {
    if (!mapInstanceRef.current) return

    const updateHighlightMarker = async () => {
      const L = await import('leaflet')

      // Remove existing highlight marker
      if (highlightMarkerRef.current) {
        mapInstanceRef.current?.removeLayer(highlightMarkerRef.current)
        highlightMarkerRef.current = null
      }

      // Add new highlight marker if instruction exists
      if (highlightedInstruction) {
        const distanceText = highlightedInstruction.distance >= 1000
          ? `${(highlightedInstruction.distance / 1000).toFixed(1)} km`
          : `${Math.round(highlightedInstruction.distance)} m`

        const popupContent = `
          <div style="padding: 12px 16px; min-width: 200px; max-width: 280px;">
            <div style="display: flex; align-items: flex-start; gap: 12px;">
              <div style="width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #2563eb); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              </div>
              <div style="flex: 1; min-width: 0;">
                <p style="font-size: 14px; font-weight: 600; color: #1f2937; margin: 0 0 4px 0; line-height: 1.4;">${highlightedInstruction.instruction}</p>
                ${highlightedInstruction.name ? `<p style="font-size: 12px; color: #6b7280; margin: 0 0 8px 0;">${highlightedInstruction.name}</p>` : ''}
                <p style="font-size: 12px; color: #3b82f6; margin: 0; font-weight: 500;">${distanceText}</p>
              </div>
            </div>
          </div>
        `

        const markerHtml = `
          <div style="background: linear-gradient(135deg, #f59e0b, #d97706); width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(245, 158, 11, 0.6); animation: bounce 1s infinite; z-index: 1000;">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
          <style>@keyframes bounce { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }</style>
        `

        highlightMarkerRef.current = L.marker([highlightedInstruction.lat, highlightedInstruction.lng], {
          icon: L.divIcon({
            className: 'highlight-marker',
            html: markerHtml,
            iconSize: [32, 32],
            iconAnchor: [16, 32]
          })
        }).addTo(mapInstanceRef.current)
        .bindPopup(popupContent, {
          offset: [0, -35],
          closeButton: true,
          autoClose: false,
          closeOnClick: false,
          className: 'instruction-popup'
        })
        .openPopup()

        // Remove marker when popup is closed
        highlightMarkerRef.current.on('popupclose', () => {
          if (highlightMarkerRef.current) {
            mapInstanceRef.current?.removeLayer(highlightMarkerRef.current)
            highlightMarkerRef.current = null
          }
        })
      }
    }

    updateHighlightMarker()
  }, [highlightedInstruction])

  // Expose centerToLocation function via ref
  useImperativeHandle(ref, () => ({
    centerToLocation: () => {
      if (mapInstanceRef.current && currentLocation) {
        mapInstanceRef.current.setView([currentLocation.lat, currentLocation.lng], 16, {
          animate: true,
          duration: 0.5
        })
      }
    },
    centerToCoordinate: (lat: number, lng: number) => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.setView([lat, lng], 17, {
          animate: true,
          duration: 0.5
        })
      }
    },
    centerToRoute: () => {
      if (mapInstanceRef.current && routeData?.geometry && routeData.geometry.length > 0) {
        const L = require('leaflet')
        const bounds = L.latLngBounds(routeData.geometry)
        mapInstanceRef.current.fitBounds(bounds, { 
          padding: [50, 50],
          animate: true,
          duration: 0.5
        })
      }
    },
    setBearing: (bearing: number) => {
      setCurrentBearing(bearing)
      // If rotateMap is enabled, update rotation
      if (rotateMap && mapInstanceRef.current) {
        if (typeof mapInstanceRef.current.setBearing === 'function') {
          mapInstanceRef.current.setBearing(bearing)
        }
      }
    },
    setFollowMode: (enabled: boolean) => {
      setFollowMode(enabled)
    }
  }), [currentLocation, routeData?.geometry, rotateMap])

  if (!isClient) {
    return (
      <div className="w-full h-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 md:w-10 md:h-10 text-blue-500 animate-spin mx-auto mb-2 md:mb-3" />
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400">Memuat peta...</p>
        </div>
      </div>
    )
  }

  if (!currentLocation) {
    return (
      <div className="w-full h-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
        <div className="text-center px-4">
          <MapPin className="w-10 h-10 md:w-12 md:h-12 text-slate-400 mx-auto mb-2 md:mb-3" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Lokasi belum tersedia</p>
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
    <div className="w-full h-full relative">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  )
})

export default CourierMap
