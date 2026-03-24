'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface MapProps {
  latitude?: number
  longitude?: number
  height?: string
  className?: string
  markers?: Array<{
    position: [number, number]
    title: string
    type?: 'courier' | 'destination' | 'origin'
    info?: string
  }>
  onMarkerClick?: (marker: { position: [number, number]; title: string }) => void
}

export default function Map({ 
  latitude = -6.1754, 
  longitude = 106.8275, 
  height = '300px',
  className = '',
  markers = [],
  onMarkerClick
}: MapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    try {
      mapInstanceRef.current = L.map(mapRef.current).setView([latitude, longitude], 14)

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current)

    } catch (error) {
      console.error('Error creating map:', error)
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [latitude, longitude])

  // Update markers
  useEffect(() => {
    if (!mapInstanceRef.current) return

    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    // Filter valid markers (must have valid lat/lng in Indonesia range)
    const validMarkers = markers.filter(m => 
      m.position[0] >= -11 && m.position[0] <= 7 &&  // Latitude: Indonesia (-11 to 7)
      m.position[1] >= 95 && m.position[1] <= 115   // Longitude: Indonesia (95 to 115)
    )

    if (validMarkers.length === 0) {
      // No valid markers - just show default Jakarta view
      mapInstanceRef.current.setView([-6.1754, 106.8275], 12)
      return
    }

    validMarkers.forEach((markerData, index) => {
      const icon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width: 30px;
            height: 30px;
            border-radius: 50%;
            background: ${markerData.type === 'courier' ? '#6366f1' : markerData.type === 'destination' ? '#10b981' : '#f59e0b'};
            border: 2px solid white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 12px;
          ">
            ${index + 1}
          </div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      })

      const marker = L.marker(markerData.position, { icon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(`
          <div style="min-width: 120px; padding: 3px;">
            <strong>${markerData.title}</strong>
            ${markerData.info ? `<p style="margin: 3px 0 0 0; font-size: 11px; color: #666;">${markerData.info}</p>` : ''}
          </div>
        `)

      if (onMarkerClick) {
        marker.on('click', () => {
          onMarkerClick({ position: markerData.position, title: markerData.title })
        })
      }

      markersRef.current.push(marker)
    })

    if (validMarkers.length > 0 && validMarkers.length <= 50) {
      const bounds = L.latLngBounds(validMarkers.map(m => m.position))
      mapInstanceRef.current.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 })
    }
  }, [markers, onMarkerClick])

  return (
    <div 
      ref={mapRef} 
      className={`rounded-lg ${className}`}
      style={{ height, width: '100%' }}
    />
  )
}
