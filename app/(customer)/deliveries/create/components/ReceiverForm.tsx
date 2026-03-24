'use client'

import { useState } from 'react'
import { User, Phone, MapPin, Navigation, Map } from 'lucide-react'
import { DeliveryFormData } from './types'
import { MapPicker } from './MapPicker'

interface ReceiverFormProps {
  formData: Partial<DeliveryFormData>
  validationErrors: Record<string, string>
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void
  onSelectSavedAddress: () => void
}

export function ReceiverForm({ 
  formData, 
  validationErrors, 
  onChange, 
  onSelectSavedAddress 
}: ReceiverFormProps) {
  const [gettingLocation, setGettingLocation] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [showMapPicker, setShowMapPicker] = useState(false)

  // Handle map picker selection
  const handleMapPickerSelect = (lat: number, lng: number) => {
    const event = {
      target: {
        name: 'receiverLatitude',
        value: lat.toString()
      }
    } as any
    onChange(event)
    
    const event2 = {
      target: {
        name: 'receiverLongitude',
        value: lng.toString()
      }
    } as any
    onChange(event2)
    
    // Reverse geocode the selected location
    fetchAddressFromCoordinates(lat, lng)
  }

  // Reverse geocoding
  const fetchAddressFromCoordinates = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
        { headers: { 'User-Agent': 'KirimCepat/1.0' } }
      )
      const data = await response.json()
      
      if (data.address) {
        const address = [
          data.address.road,
          data.address.neighbourhood,
          data.address.suburb,
          data.address.village,
          data.address.hamlet
        ].filter(Boolean).join(', ')

        const addrEvent = {
          target: {
            name: 'destinationAddress',
            value: address || data.display_name.split(',').slice(0, 3).join(',')
          }
        } as any
        onChange(addrEvent)

        const city = data.address.city || data.address.county || data.address.municipality || ''
        if (city) {
          const cityEvent = { target: { name: 'receiverCity', value: city } } as any
          onChange(cityEvent)
        }

        const province = data.address.state || ''
        if (province) {
          const provinceEvent = { target: { name: 'receiverProvince', value: province } } as any
          onChange(provinceEvent)
        }

        const postalCode = data.address.postcode || ''
        if (postalCode) {
          const postalEvent = { target: { name: 'receiverPostalCode', value: postalCode } } as any
          onChange(postalEvent)
        }
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error)
    }
  }

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation tidak didukung oleh browser')
      return
    }

    setGettingLocation(true)
    setLocationError(null)

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        
        // Update form data with coordinates
        const mockEvent = {
          target: {
            name: 'receiverLatitude',
            value: latitude.toString()
          }
        } as any
        onChange(mockEvent)
        
        const mockEvent2 = {
          target: {
            name: 'receiverLongitude',
            value: longitude.toString()
          }
        } as any
        onChange(mockEvent2)

        // Fetch address from coordinates
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { 'User-Agent': 'KirimCepat/1.0' } }
          )
          const data = await response.json()
          
          if (data.address) {
            const address = [
              data.address.road,
              data.address.neighbourhood,
              data.address.suburb,
              data.address.village,
              data.address.hamlet
            ].filter(Boolean).join(', ')

            // Update destination address
            const addrEvent = {
              target: {
                name: 'destinationAddress',
                value: address || data.display_name.split(',').slice(0, 3).join(',')
              }
            } as any
            onChange(addrEvent)

            // Update city
            const city = data.address.city || data.address.county || data.address.municipality || ''
            if (city) {
              const cityEvent = {
                target: { name: 'receiverCity', value: city }
              } as any
              onChange(cityEvent)
            }

            // Update province
            const province = data.address.state || ''
            if (province) {
              const provinceEvent = {
                target: { name: 'receiverProvince', value: province }
              } as any
              onChange(provinceEvent)
            }

            // Update postal code
            const postalCode = data.address.postcode || ''
            if (postalCode) {
              const postalEvent = {
                target: { name: 'receiverPostalCode', value: postalCode }
              } as any
              onChange(postalEvent)
            }
          }
        } catch (error) {
          console.error('Reverse geocoding error:', error)
        }

        setGettingLocation(false)
      },
      (error) => {
        setGettingLocation(false)
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError('Izin lokasi ditolak')
            break
          case error.POSITION_UNAVAILABLE:
            setLocationError('Lokasi tidak tersedia')
            break
          case error.TIMEOUT:
            setLocationError('Permintaan lokasi timeout')
            break
          default:
            setLocationError('Gagal mendapatkan lokasi')
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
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

      {/* Receiver Form */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center text-green-600">2</span>
          Identitas Penerima
        </h3>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Nama Penerima *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                name="receiverName"
                value={formData.receiverName}
                onChange={onChange}
                required
                className="w-full pl-9 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Nama lengkap penerima"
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
                  name="receiverPhone"
                  value={formData.receiverPhone}
                  onChange={onChange}
                  required
                  className={`w-full pl-9 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 ${
                    validationErrors.receiverPhone ? 'border-red-500' : ''
                  }`}
                  placeholder="08123456789"
                />
              </div>
              {validationErrors.receiverPhone && (
                <p className="text-xs text-red-500 mt-1">{validationErrors.receiverPhone}</p>
              )}
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Email (opsional)</label>
              <input
                type="email"
                name="receiverEmail"
                value={formData.receiverEmail}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="email@penerima.com"
              />
            </div>
          </div>

          {/* Address */}
          <div>
            <label className="block text-xs text-gray-500 mb-1">Alamat Tujuan *</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <textarea
                name="destinationAddress"
                value={formData.destinationAddress}
                onChange={onChange}
                required
                rows={3}
                className="w-full pl-9 pr-20 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Alamat lengkap tujuan..."
              />
              <button
                type="button"
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                className={`absolute right-14 top-2 p-2 rounded-lg transition-colors ${
                  gettingLocation 
                    ? 'bg-blue-100 text-blue-600' 
                    : formData.receiverLatitude 
                      ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                title={gettingLocation ? 'Mendapatkan lokasi...' : formData.receiverLatitude ? 'Lokasi ditemukan' : 'Dapatkan lokasi saat ini'}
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
                  formData.receiverLatitude 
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
            {formData.receiverLatitude && formData.receiverLongitude && !isNaN(parseFloat(formData.receiverLatitude)) && !isNaN(parseFloat(formData.receiverLongitude)) && (
              <a 
                href={`https://www.google.com/maps?q=${formData.receiverLatitude},${formData.receiverLongitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-green-600 mt-1 hover:underline"
              >
                ✓ Lokasi: {parseFloat(formData.receiverLatitude).toFixed(6)}, {parseFloat(formData.receiverLongitude).toFixed(6)}
              </a>
            )}
          </div>

          {/* City & Province */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Kota *</label>
              <input
                type="text"
                name="receiverCity"
                value={formData.receiverCity}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Jakarta Selatan"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Provinsi *</label>
              <input
                type="text"
                name="receiverProvince"
                value={formData.receiverProvince}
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
                name="receiverPostalCode"
                value={formData.receiverPostalCode}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="12190"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Catatan (opsional)</label>
              <input
                type="text"
                name="receiverNote"
                value={formData.receiverNote}
                onChange={onChange}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm focus:ring-2 focus:ring-blue-500"
                placeholder="Patokan / lantai"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Info */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4">
        <div className="flex items-start gap-2">
          <svg className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <div>
            <p className="text-xs text-yellow-700 dark:text-yellow-300">
              Pastikan nomor HP penerima aktif. Kurir akan menghubungi sebelum pengiriman.
            </p>
          </div>
        </div>
      </div>

      {/* Map Picker Modal */}
      <MapPicker
        isOpen={showMapPicker}
        onClose={() => setShowMapPicker(false)}
        onSelect={handleMapPickerSelect}
        initialLatitude={formData.receiverLatitude}
        initialLongitude={formData.receiverLongitude}
        title="Pilih Lokasi Penerima"
      />
    </div>
  )
}

export default ReceiverForm
