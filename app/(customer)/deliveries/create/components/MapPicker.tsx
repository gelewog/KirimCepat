'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { X, MapPin, Check } from 'lucide-react'

// Fix for default marker icon in Leaflet with Next.js
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

interface MapPickerProps {
  isOpen: boolean
  onClose: () => void
  onSelect: (lat: number, lng: number) => void
  initialLatitude?: string | number | null
  initialLongitude?: string | number | null
  title?: string
}

function MapEvents({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) {
  const map = useMapEvents({
    // Update coordinates during drag
    drag: () => {
      const center = map.getCenter()
      onLocationSelect(center.lat, center.lng)
    },
    // Also update on moveend for when user just clicks
    moveend: () => {
      const center = map.getCenter()
      onLocationSelect(center.lat, center.lng)
    }
  })
  return null
}

export function MapPicker({ 
  isOpen, 
  onClose, 
  onSelect, 
  initialLatitude, 
  initialLongitude,
  title = 'Pilih Lokasi'
}: MapPickerProps) {
  const [selectedLat, setSelectedLat] = useState<number>(-6.200000)
  const [selectedLng, setSelectedLng] = useState<number>(106.816666)
  const [markerPosition, setMarkerPosition] = useState<[number, number]>([-6.200000, 106.816666])
  const mapRef = useRef<L.Map | null>(null)
  const markerRef = useRef<L.Marker | null>(null)

  // Reset and set initial coordinates when modal opens
  useEffect(() => {
    if (isOpen) {
      // Parse initial coordinates
      const lat = initialLatitude ? parseFloat(String(initialLatitude)) : null
      const lng = initialLongitude ? parseFloat(String(initialLongitude)) : null
      
      if (lat && lng && !isNaN(lat) && !isNaN(lng)) {
        setSelectedLat(lat)
        setSelectedLng(lng)
        setMarkerPosition([lat, lng])
      } else {
        // Default to Jakarta if no initial coordinates
        setSelectedLat(-6.200000)
        setSelectedLng(106.816666)
        setMarkerPosition([-6.200000, 106.816666])
      }
    }
  }, [isOpen, initialLatitude, initialLongitude])

  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    setSelectedLat(lat)
    setSelectedLng(lng)
    setMarkerPosition([lat, lng])
    
    // Also update marker position if marker exists
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng])
    }
  }, [])

  const handleConfirm = () => {
    onSelect(selectedLat, selectedLng)
    onClose()
  }

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div 
        className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl mx-4 overflow-hidden"
        style={{ maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700 flex-shrink-0">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue-500" />
            {title}
          </h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Map */}
        <div className="h-[400px] w-full relative flex-shrink-0">
          <MapContainer
            center={markerPosition}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
            dragging={true}
            scrollWheelZoom={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker 
              ref={markerRef}
              position={markerPosition} 
              icon={icon}
              draggable={true}
              autoPan={true}
              eventHandlers={{
                drag: (e) => {
                  const marker = e.target
                  const position = marker.getLatLng()
                  setSelectedLat(position.lat)
                  setSelectedLng(position.lng)
                },
                dragend: (e) => {
                  const marker = e.target
                  const position = marker.getLatLng()
                  setSelectedLat(position.lat)
                  setSelectedLng(position.lng)
                  setMarkerPosition([position.lat, position.lng])
                }
              }}
            />
            <MapEvents onLocationSelect={handleLocationSelect} />
          </MapContainer>
        </div>

        {/* Footer */}
        <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex-shrink-0">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <span className="font-medium">Koordinat:</span>{' '}
              <span className="font-mono">
                {selectedLat.toFixed(6)}, {selectedLng.toFixed(6)}
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleConfirm}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg transition-colors flex items-center gap-2"
              >
                <Check className="w-4 h-4" />
                Pilih Lokasi
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MapPicker
