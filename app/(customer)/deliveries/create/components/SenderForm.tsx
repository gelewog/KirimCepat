'use client'

import { useState } from 'react'
import { User, Phone, MapPin, Navigation, Map } from 'lucide-react'
import { DeliveryFormData } from './types'
import { MapPicker } from './MapPicker'

interface SenderFormProps {
  formData: Partial<DeliveryFormData>
  validationErrors: Record<string, string>
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void
  onSelectSavedAddress: () => void
}

export function SenderForm({ 
  formData, 
  validationErrors, 
  onChange, 
  onSelectSavedAddress 
}: SenderFormProps) {
  const [gettingLocation, setGettingLocation] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [showMapPicker, setShowMapPicker] = useState(false)

  // Handle map picker selection
  const handleMapPickerSelect = (lat: number, lng: number) => {
    const event = {
      target: {
        name: 'senderLatitude',
        value: lat.toString()
      }
    } as any
    onChange(event)
    
    const event2 = {
      target: {
        name: 'senderLongitude',
        value: lng.toString()
      }
    } as any
    onChange(event2)
    
    // Reverse geocode the selected location
    fetchAddressFromCoordinates(lat, lng)
  }

  // Get current location using browser Geolocation API
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation tidak didukung oleh browser Anda')
      return
    }

    setGettingLocation(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Update form data with coordinates
        const { latitude, longitude } = position.coords
        // Dispatch a custom event or call parent to update formData
        // For now, we'll use a workaround with the onChange
        const event = {
          target: {
            name: 'senderLatitude',
            value: latitude.toString()
          }
        } as any
        onChange(event)
        const event2 = {
          target: {
            name: 'senderLongitude',
            value: longitude.toString()
          }
        } as any
        onChange(event2)
        
        // Try to get address from coordinates (reverse geocoding)
        fetchAddressFromCoordinates(latitude, longitude)
        setGettingLocation(false)
      },
      (error) => {
        setLocationError('Gagal mendapatkan lokasi: ' + error.message)
        setGettingLocation(false)
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  // Reverse geocoding using Nominatim (free)
  const fetchAddressFromCoordinates = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`,
        { headers: { 'User-Agent': 'KirimCepat/1.0' } }
      )
      const data = await response.json()
      
      if (data.address) {
        const address = [
          data.address.road || data.address.neighbourhood || '',
          data.address.suburb || '',
          data.address.city || data.address.town || data.address.county || ''
        ].filter(Boolean).join(', ')

        // Update address field
        const addrEvent = {
          target: {
            name: 'senderAddress',
            value: address || `${lat}, ${lng}`
          }
        } as any
        onChange(addrEvent)

        // Update city
        if (data.address.city || data.address.town) {
          const cityEvent = {
            target: {
              name: 'senderCity',
              value: data.address.city || data.address.town
            }
          } as any
          onChange(cityEvent)
        }

        // Update province
        if (data.address.state) {
          const provEvent = {
            target: {
              name: 'senderProvince',
              value: data.address.state
            }
          } as any
          onChange(provEvent)
        }

        // Update postal code
        if (data.address.postcode) {
          const postalEvent = {
            target: {
              name: 'senderPostalCode',
              value: data.address.postcode
            }
          } as any
          onChange(postalEvent)
        }
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error)
      // Still update with coordinates even if reverse geocoding fails
      const coordEvent = {
        target: {
          name: 'senderAddress',
          value: `Koordinat: ${lat}, ${lng}`
        }
      } as any
      onChange(coordEvent)
    }
  }
  return (
    <div className="space-y-6">
      {/* Saved Addresses Button */}
      <button
        onClick={onSelectSavedAddress}
        className="w-full p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl flex items-center justify-between"
      >
        <div className="flex items-center gap-3">
          <MapPin className="w-5 h-5 text-blue-500" />
          <span className="text-sm text-blue-600 dark:text-blue-400">
            Pilih dari alamat tersimpan
          </span>
        </div>
        <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Sender Form */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600">1</span>
          Identitas Pengirim
        </h3>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Nama Lengkap *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="senderName"
                value={formData.senderName}
                onChange={onChange}
                required
                className="w-full pl-9 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Nama lengkap Anda"
              />
            </div>
          </div>

          {/* Phone & Email */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">No. HP *</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="tel"
                  name="senderPhone"
                  value={formData.senderPhone}
                  onChange={onChange}
                  required
                  className={`w-full pl-9 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 ${
                    validationErrors.senderPhone ? 'border-red-500' : ''
                  }`}
                  placeholder="08123456789"
                />
              </div>
              {validationErrors.senderPhone && (
                <p className="text-xs text-red-500 mt-1">{validationErrors.senderPhone}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Email</label>
              <input
                type="email"
                name="senderEmail"
                value={formData.senderEmail}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="email@example.com"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Alamat Penjemputan *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea
                name="senderAddress"
                value={formData.senderAddress}
                onChange={onChange}
                required
                rows={3}
                className="w-full pl-9 pr-20 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Alamat lengkap untuk penjemputan..."
              />
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                className={`absolute right-14 top-2 p-2 rounded-lg transition-colors ${
                  gettingLocation 
                    ? 'bg-blue-100 text-blue-600' 
                    : formData.senderLatitude 
                      ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={gettingLocation ? 'Mendapatkan lokasi...' : formData.senderLatitude ? 'Lokasi ditemukan' : 'Dapatkan lokasi saat ini'}
              >
                {gettingLocation ? (
                  <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Navigation className="w-4 h-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setShowMapPicker(true)}
                className={`absolute right-2 top-2 p-2 rounded-lg transition-colors ${
                  formData.senderLatitude 
                    ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                    : 'bg-purple-100 text-purple-600 hover:bg-purple-200'
                }`}
                title="Pilih lokasi dari peta"
              >
                <Map className="w-4 h-4" />
              </button>
            </div>
            {locationError && (
              <p className="text-xs text-red-500 mt-1">{locationError}</p>
            )}
            {formData.senderLatitude && formData.senderLongitude && !isNaN(parseFloat(formData.senderLatitude)) && !isNaN(parseFloat(formData.senderLongitude)) && (
              <a 
                href={`https://www.google.com/maps?q=${formData.senderLatitude},${formData.senderLongitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-green-600 mt-1 hover:underline"
              >
                ✓ Lokasi: {parseFloat(formData.senderLatitude).toFixed(6)}, {parseFloat(formData.senderLongitude).toFixed(6)}
              </a>
            )}
          </div>

          {/* City & Province */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Kota *</label>
              <input
                type="text"
                name="senderCity"
                value={formData.senderCity}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Jakarta Selatan"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Provinsi *</label>
              <input
                type="text"
                name="senderProvince"
                value={formData.senderProvince}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="DKI Jakarta"
              />
            </div>
          </div>

          {/* Postal Code & Note */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Kode Pos</label>
              <input
                type="text"
                name="senderPostalCode"
                value={formData.senderPostalCode}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="12190"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Catatan (opsional)</label>
              <input
                type="text"
                name="senderNote"
                value={formData.senderNote}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Patokan / lantai"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Tips */}
      <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4">
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-xs text-green-700 dark:text-green-300">
              Pastikan nomor HP aktif untuk dihubungi kurir. 
              Alamat yang lengkap membantu kurir menemukan lokasi Anda.
            </p>
          </div>
        </div>
      </div>

      {/* Map Picker Modal */}
      <MapPicker
        isOpen={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onSelect={handleMapPickerSelect}
        initialLatitude={formData.senderLatitude}
        initialLongitude={formData.senderLongitude}
        title="Pilih Lokasi Pengirim"
      />
    </div>
  )
}

export default SenderForm
