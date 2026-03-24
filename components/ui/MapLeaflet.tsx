'use client'

import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'

// Import Leaflet CSS
import 'leaflet/dist/leaflet.css'

interface MapLeafletProps {
  center?: [number, number]
  zoom?: number
  markers?: Array<{
    position: [number, number]
    title: string
    type?: 'courier' | 'destination' | 'origin'
    info?: string
  }>
  height?: string
  onMarkerClick?: (marker: { position: [number, number]; title: string }) => void
}

export default function MapLeaflet({
  center = [-6.1754, 106.8275], // Jakarta
  zoom = 13,
  markers = [],
  height = '400px',
  onMarkerClick
}: MapLeafletProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.Marker[]>([])

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    // Create map
    try {
      mapInstanceRef.current = L.map(mapRef.current, {
        zoomControl: true,
        attributionControl: true
      }).setView(center, zoom)

      // Add OpenStreetMap tile layer (FREE!)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current)

      // Add zoom control to top-left
      L.control.zoom({
        position: 'topleft'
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
  }, [])

  // Update markers
  useEffect(() => {
    if (!mapInstanceRef.current) return

    // Remove old markers
    markersRef.current.forEach(marker => marker.remove())
    markersRef.current = []

    // Add new markers
    markers.forEach((markerData, index) => {
      // Skip invalid markers outside Indonesia
      if (
        markerData.position[0] < -11 || markerData.position[0] > 7 ||
        markerData.position[1] < 95 || markerData.position[1] > 115
      ) {
        console.warn('Marker outside Indonesia bounds:', markerData)
        return
      }

      const icon = L.divIcon({
        className: 'custom-marker',
        html: `
          <div style="
            width: 36px;
            height: 36px;
            border-radius: 50%;
            background: ${markerData.type === 'courier' ? '#6366f1' : markerData.type === 'destination' ? '#10b981' : '#f59e0b'};
            border: 3px solid white;
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 14px;
          ">
            ${index + 1}
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      })

      const marker = L.marker(markerData.position, { icon })
        .addTo(mapInstanceRef.current!)
        .bindPopup(`
          <div style="min-width: 150px; padding: 5px;">
            <strong>${markerData.title}</strong>
            ${markerData.info ? `<p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">${markerData.info}</p>` : ''}
          </div>
        `)

      if (onMarkerClick) {
        marker.on('click', () => {
          onMarkerClick({ position: markerData.position, title: markerData.title })
        })
      }

      markersRef.current.push(marker)
    })

    // Fit bounds if there are markers (only valid Indonesia markers)
    const validMarkersForBounds = markers.filter(m => 
      m.position[0] >= -11 && m.position[0] <= 7 &&
      m.position[1] >= 95 && m.position[1] <= 115
    )
    if (validMarkersForBounds.length > 0) {
      const bounds = L.latLngBounds(validMarkersForBounds.map(m => m.position))
      mapInstanceRef.current.fitBounds(bounds, { padding: [50, 50] })
    }
  }, [markers, onMarkerClick])

  // Update center
  useEffect(() => {
    if (mapInstanceRef.current && center) {
      mapInstanceRef.current.setView(center, zoom)
    }
  }, [center, zoom])

  return (
    <div 
      ref={mapRef} 
      style={{ height, width: '100%', borderRadius: '12px', zIndex: 0 }}
      className="leaflet-container"
    />
  )
}
