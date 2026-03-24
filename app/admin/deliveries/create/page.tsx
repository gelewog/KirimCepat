'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css"

interface Item {
  id: string
  name: string
  quantity: number
  weight: number
  description?: string
  isFragile: boolean
  value?: number
}

interface ServiceOption {
  id: string
  name: string
  description: string
  price: number
  icon: string
}

interface LocationSuggestion {
  id: string
  address: string
  city: string
  province: string
  postalCode: string
}

export default function CreateDeliveryPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [calculatedCost, setCalculatedCost] = useState<number | null>(null)
  const [showConfirmation, setShowConfirmation] = useState(false)
  
  // Form Data State
  const [formData, setFormData] = useState({
    // Sender Info
    senderName: '',
    senderPhone: '',
    senderEmail: '',
    senderAddress: '',
    senderCity: '',
    senderProvince: '',
    senderPostalCode: '',
    
    // Receiver Info
    receiverName: '',
    receiverPhone: '',
    receiverEmail: '',
    receiverAddress: '',
    receiverCity: '',
    receiverProvince: '',
    receiverPostalCode: '',
    
    // Delivery Details
    items: [] as Item[],
    serviceType: '',
    isInsurance: false,
    isFragile: false,
    notes: '',
    estimatedDeliveryAt: null as Date | null,
    
    // Payment
    paymentMethod: 'cash',
  })

  // Suggestions state
  const [senderSuggestions, setSenderSuggestions] = useState<LocationSuggestion[]>([])
  const [receiverSuggestions, setReceiverSuggestions] = useState<LocationSuggestion[]>([])
  const [showSenderSuggestions, setShowSenderSuggestions] = useState(false)
  const [showReceiverSuggestions, setShowReceiverSuggestions] = useState(false)

  // Service options
  const serviceOptions: ServiceOption[] = [
    { 
      id: 'reguler', 
      name: 'Reguler', 
      description: 'Pengiriman standar 2-3 hari', 
      price: 10000,
      icon: '📦'
    },
    { 
      id: 'cepat', 
      name: 'Cepat', 
      description: 'Pengiriman cepat 1 hari', 
      price: 20000,
      icon: '⚡'
    },
    { 
      id: 'same-day', 
      name: 'Same Day', 
      description: 'Sampai di hari yang sama', 
      price: 35000,
      icon: '🚚'
    },
    { 
      id: 'express', 
      name: 'Express', 
      description: 'Pengiriman kilat 3-4 jam', 
      price: 50000,
      icon: '🏍️'
    },
  ]

  // Calculate cost whenever relevant fields change
  useEffect(() => {
    const totalWeight = formData.items.reduce((sum, item) => sum + (item.weight * item.quantity), 0)
    const servicePrice = serviceOptions.find(s => s.id === formData.serviceType)?.price || 0
    const insuranceCost = formData.isInsurance ? totalWeight * 1000 : 0
    const fragileCost = formData.isFragile ? 5000 : 0
    
    const total = (servicePrice * totalWeight) + insuranceCost + fragileCost
    setCalculatedCost(total)
  }, [formData.items, formData.serviceType, formData.isInsurance, formData.isFragile])

  // Handle location search
  const searchLocation = async (query: string, type: 'sender' | 'receiver') => {
    if (query.length < 3) return
    
    try {
      const response = await fetch(`/api/locations/search?q=${query}`)
      if (!response.ok) {
        // API doesn't exist, silently fail
        return
      }
      const data = await response.json()
      
      if (type === 'sender') {
        setSenderSuggestions(data)
      } else {
        setReceiverSuggestions(data)
      }
    } catch (error) {
      // Silently handle error
    }
  }

  // Add new item to list
  const addItem = () => {
    const newItem: Item = {
      id: Date.now().toString(),
      name: '',
      quantity: 1,
      weight: 0,
      description: '',
      isFragile: false,
    }
    setFormData({
      ...formData,
      items: [...formData.items, newItem]
    })
  }

  // Update item
  const updateItem = (id: string, field: keyof Item, value: any) => {
    setFormData({
      ...formData,
      items: formData.items.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    })
  }

  // Remove item
  const removeItem = (id: string) => {
    setFormData({
      ...formData,
      items: formData.items.filter(item => item.id !== id)
    })
  }

  const handleSubmit = async () => {
    setLoading(true)
    setShowConfirmation(false)

    try {
      const response = await fetch('/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          weight: formData.items.reduce((sum, item) => sum + (item.weight * item.quantity), 0),
          totalCost: calculatedCost,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        router.push(`/admin/deliveries/${data.id}`)
      } else {
        alert(data.error || 'Gagal membuat pengiriman')
      }
    } catch (error) {
      console.error('Error creating delivery:', error)
      alert('Terjadi kesalahan')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const nextStep = () => {
    setCurrentStep(prev => Math.min(prev + 1, 4))
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return formData.senderName && formData.senderPhone
      case 2:
        return formData.receiverName && formData.receiverPhone && formData.receiverAddress
      case 3:
        return formData.items.length > 0 && formData.serviceType
      default:
        return true
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 p-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => router.push('/admin/deliveries')}
            className="text-indigo-600 hover:text-indigo-700 text-sm 
              flex items-center space-x-1 mb-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Kembali ke Daftar</span>
          </button>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
            to-purple-600 bg-clip-text text-transparent">
            Buat Pengiriman Baru
          </h1>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center space-x-2">
          {[1, 2, 3, 4].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center 
                justify-center text-sm font-medium transition-all
                ${currentStep >= step 
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg' 
                  : 'bg-gray-200 text-gray-600'}`}>
                {step}
              </div>
              {step < 4 && (
                <div className={`w-12 h-1 mx-1 rounded transition-all
                  ${currentStep > step ? 'bg-indigo-600' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Main Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form Column */}
        <div className="lg:col-span-2">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6"
          >
            {/* Step 1: Sender Information */}
            {currentStep === 1 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                    flex items-center justify-center mr-2">📤</span>
                  Informasi Pengirim
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      name="senderName"
                      value={formData.senderName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Masukkan nama pengirim"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Nomor HP *
                    </label>
                    <input
                      type="tel"
                      name="senderPhone"
                      value={formData.senderPhone}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="08123456789"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      name="senderEmail"
                      value={formData.senderEmail}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="email@example.com"
                    />
                  </div>

                  <div className="md:col-span-2 relative">
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Alamat Pengambilan
                    </label>
                    <input
                      type="text"
                      name="senderAddress"
                      value={formData.senderAddress}
                      onChange={(e) => {
                        handleChange(e)
                        searchLocation(e.target.value, 'sender')
                      }}
                      onFocus={() => setShowSenderSuggestions(true)}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Cari alamat..."
                    />
                    
                    {/* Suggestions dropdown */}
                    {showSenderSuggestions && senderSuggestions.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 
                        bg-white dark:bg-gray-800 border border-gray-300 
                        rounded-xl shadow-lg max-h-60 overflow-auto">
                        {senderSuggestions.map((suggestion) => (
                          <div
                            key={suggestion.id}
                            className="px-4 py-2 hover:bg-gray-100 
                              dark:hover:bg-gray-700 cursor-pointer"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                senderAddress: suggestion.address,
                                senderCity: suggestion.city,
                                senderProvince: suggestion.province,
                                senderPostalCode: suggestion.postalCode,
                              })
                              setShowSenderSuggestions(false)
                            }}
                          >
                            <p className="text-sm">{suggestion.address}</p>
                            <p className="text-xs text-gray-500">
                              {suggestion.city}, {suggestion.province} {suggestion.postalCode}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Receiver Information */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                    flex items-center justify-center mr-2">📥</span>
                  Informasi Penerima
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Nama Penerima *
                    </label>
                    <input
                      type="text"
                      name="receiverName"
                      value={formData.receiverName}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Nama penerima"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Nomor HP Penerima *
                    </label>
                    <input
                      type="tel"
                      name="receiverPhone"
                      value={formData.receiverPhone}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="08123456789"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Email Penerima
                    </label>
                    <input
                      type="email"
                      name="receiverEmail"
                      value={formData.receiverEmail}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="email@example.com"
                    />
                  </div>

                  <div className="md:col-span-2 relative">
                    <label className="block text-sm font-medium 
                      text-gray-700 dark:text-gray-300 mb-2">
                      Alamat Tujuan *
                    </label>
                    <textarea
                      name="receiverAddress"
                      value={formData.receiverAddress}
                      onChange={(e) => {
                        handleChange(e)
                        searchLocation(e.target.value, 'receiver')
                      }}
                      onFocus={() => setShowReceiverSuggestions(true)}
                      required
                      rows={3}
                      className="w-full px-4 py-3 border border-gray-300 
                        dark:border-gray-600 rounded-xl bg-white 
                        dark:bg-gray-800 focus:ring-2 focus:ring-indigo-500"
                      placeholder="Alamat lengkap penerima..."
                    />

                    {/* Suggestions dropdown */}
                    {showReceiverSuggestions && receiverSuggestions.length > 0 && (
                      <div className="absolute z-10 w-full mt-1 
                        bg-white dark:bg-gray-800 border border-gray-300 
                        rounded-xl shadow-lg max-h-60 overflow-auto">
                        {receiverSuggestions.map((suggestion) => (
                          <div
                            key={suggestion.id}
                            className="px-4 py-2 hover:bg-gray-100 
                              dark:hover:bg-gray-700 cursor-pointer"
                            onClick={() => {
                              setFormData({
                                ...formData,
                                receiverAddress: suggestion.address,
                                receiverCity: suggestion.city,
                                receiverProvince: suggestion.province,
                                receiverPostalCode: suggestion.postalCode,
                              })
                              setShowReceiverSuggestions(false)
                            }}
                          >
                            <p className="text-sm">{suggestion.address}</p>
                            <p className="text-xs text-gray-500">
                              {suggestion.city}, {suggestion.province} {suggestion.postalCode}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Items & Service */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                    flex items-center justify-center mr-2">📦</span>
                  Detail Barang & Layanan
                </h2>

                {/* Items List */}
                <div className="space-y-4">
                  {formData.items.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-gray-50 dark:bg-gray-700/50 
                        rounded-xl p-4 relative"
                    >
                      <button
                        onClick={() => removeItem(item.id)}
                        className="absolute top-2 right-2 p-1 
                          text-gray-400 hover:text-red-600 
                          transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" 
                            strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Nama Barang
                          </label>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 
                              rounded-lg bg-white dark:bg-gray-800"
                            placeholder="Nama barang"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Jumlah
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 
                              rounded-lg bg-white dark:bg-gray-800"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Berat (kg)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={item.weight}
                            onChange={(e) => updateItem(item.id, 'weight', parseFloat(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 
                              rounded-lg bg-white dark:bg-gray-800"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-gray-500 mb-1">
                            Nilai (opsional)
                          </label>
                          <input
                            type="number"
                            value={item.value || ''}
                            onChange={(e) => updateItem(item.id, 'value', parseInt(e.target.value))}
                            className="w-full px-3 py-2 border border-gray-300 
                              rounded-lg bg-white dark:bg-gray-800"
                            placeholder="Rp"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-xs text-gray-500 mb-1">
                            Deskripsi (opsional)
                          </label>
                          <input
                            type="text"
                            value={item.description || ''}
                            onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 
                              rounded-lg bg-white dark:bg-gray-800"
                            placeholder="Deskripsi tambahan"
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  <button
                    type="button"
                    onClick={addItem}
                    className="w-full py-3 border-2 border-dashed 
                      border-gray-300 rounded-xl text-gray-500 
                      hover:border-indigo-500 hover:text-indigo-500 
                      transition-colors flex items-center justify-center 
                      space-x-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" 
                        strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>Tambah Barang</span>
                  </button>
                </div>

                {/* Service Type */}
                <div>
                  <label className="block text-sm font-medium 
                    text-gray-700 dark:text-gray-300 mb-3">
                    Pilih Layanan *
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {serviceOptions.map((service) => (
                      <label
                        key={service.id}
                        className={`flex items-start p-4 border-2 
                          rounded-xl cursor-pointer transition-all
                          ${formData.serviceType === service.id
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-gray-200 hover:border-indigo-200'
                          }`}
                      >
                        <input
                          type="radio"
                          name="serviceType"
                          value={service.id}
                          checked={formData.serviceType === service.id}
                          onChange={handleChange}
                          className="sr-only"
                        />
                        <div className="flex-1">
                          <div className="flex items-center">
                            <span className="text-2xl mr-2">{service.icon}</span>
                            <div>
                              <p className="font-medium text-gray-900">
                                {service.name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {service.description}
                              </p>
                            </div>
                          </div>
                          <p className="text-sm font-semibold text-indigo-600 mt-2">
                            Rp {service.price.toLocaleString('id-ID')}/kg
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Additional Options */}
                <div className="space-y-3">
                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.isInsurance}
                      onChange={(e) => setFormData({
                        ...formData,
                        isInsurance: e.target.checked
                      })}
                      className="w-4 h-4 text-indigo-600 rounded 
                        border-gray-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-gray-700">
                      Asuransi (Rp 1.000/kg)
                    </span>
                  </label>

                  <label className="flex items-center space-x-3">
                    <input
                      type="checkbox"
                      checked={formData.isFragile}
                      onChange={(e) => setFormData({
                        ...formData,
                        isFragile: e.target.checked
                      })}
                      className="w-4 h-4 text-indigo-600 rounded 
                        border-gray-300 focus:ring-indigo-500"
                    />
                    <span className="text-sm text-gray-700">
                      Barang Rapuh (+Rp 5.000)
                    </span>
                  </label>
                </div>

                {/* Estimated Delivery */}
                <div>
                  <label className="block text-sm font-medium 
                    text-gray-700 dark:text-gray-300 mb-2">
                    Estimasi Waktu Pengantaran
                  </label>
                  <DatePicker
                    selected={formData.estimatedDeliveryAt}
                    onChange={(date) => setFormData({
                      ...formData,
                      estimatedDeliveryAt: date
                    })}
                    showTimeSelect
                    dateFormat="dd/MM/yyyy HH:mm"
                    minDate={new Date()}
                    className="w-full px-4 py-3 border border-gray-300 
                      rounded-xl bg-white dark:bg-gray-800"
                    placeholderText="Pilih tanggal dan waktu"
                  />
                </div>

                {/* Notes */}
                <div>
                  <label className="block text-sm font-medium 
                    text-gray-700 dark:text-gray-300 mb-2">
                    Catatan Pengiriman
                  </label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    className="w-full px-4 py-3 border border-gray-300 
                      rounded-xl bg-white dark:bg-gray-800"
                    placeholder="Instruksi khusus untuk kurir..."
                  />
                </div>
              </div>
            )}

            {/* Step 4: Payment & Confirmation */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <h2 className="text-lg font-semibold text-gray-800 
                  dark:text-white flex items-center">
                  <span className="w-8 h-8 bg-indigo-100 rounded-lg 
                    flex items-center justify-center mr-2">💰</span>
                  Pembayaran & Konfirmasi
                </h2>

                {/* Payment Method */}
                <div>
                  <label className="block text-sm font-medium 
                    text-gray-700 dark:text-gray-300 mb-3">
                    Metode Pembayaran
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`flex items-center p-4 border-2 rounded-xl 
                        cursor-pointer transition-all
                        ${formData.paymentMethod === 'cash'
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200'
                        }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="cash"
                        checked={formData.paymentMethod === 'cash'}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <span className="text-2xl mr-3">💵</span>
                      <div>
                        <p className="font-medium">Cash</p>
                        <p className="text-xs text-gray-500">
                          Bayar saat pengantaran
                        </p>
                      </div>
                    </label>

                    <label
                      className={`flex items-center p-4 border-2 rounded-xl 
                        cursor-pointer transition-all
                        ${formData.paymentMethod === 'transfer'
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200'
                        }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="transfer"
                        checked={formData.paymentMethod === 'transfer'}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <span className="text-2xl mr-3">🏦</span>
                      <div>
                        <p className="font-medium">Transfer</p>
                        <p className="text-xs text-gray-500">
                          Transfer sebelum pengiriman
                        </p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-gray-50 dark:bg-gray-700/50 
                  rounded-xl p-6 space-y-3">
                  <h3 className="font-medium text-gray-900 mb-3">
                    Ringkasan Pengiriman
                  </h3>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Barang</span>
                    <span className="font-medium">{formData.items.length} item</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Total Berat</span>
                    <span className="font-medium">
                      {formData.items.reduce((sum, item) => 
                        sum + (item.weight * item.quantity), 0
                      ).toFixed(2)} kg
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Layanan</span>
                    <span className="font-medium">
                      {serviceOptions.find(s => s.id === formData.serviceType)?.name || '-'}
                    </span>
                  </div>

                  {formData.isInsurance && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Asuransi</span>
                      <span className="font-medium">✓</span>
                    </div>
                  )}

                  {formData.isFragile && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Barang Rapuh</span>
                      <span className="font-medium">✓</span>
                    </div>
                  )}

                  <div className="border-t border-gray-300 pt-3 mt-3">
                    <div className="flex justify-between font-bold">
                      <span>Total Biaya</span>
                      <span className="text-indigo-600">
                        Rp {calculatedCost?.toLocaleString('id-ID') || 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Confirmation Checkbox */}
                <label className="flex items-start space-x-3">
                  <input
                    type="checkbox"
                    checked={showConfirmation}
                    onChange={(e) => setShowConfirmation(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded mt-1"
                  />
                  <span className="text-sm text-gray-600">
                    Saya menyatakan bahwa data yang diisi adalah benar dan 
                    setuju dengan syarat & ketentuan yang berlaku.
                  </span>
                </label>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-6 pt-6 
              border-t border-gray-200 dark:border-gray-700">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={prevStep}
                  className="px-6 py-2 border border-gray-300 
                    rounded-lg text-gray-700 hover:bg-gray-50 
                    transition-colors"
                >
                  Sebelumnya
                </button>
              ) : (
                <div />
              )}

              {currentStep < 4 ? (
                <button
                  type="button"
                  onClick={nextStep}
                  disabled={!isStepValid()}
                  className="px-6 py-2 bg-gradient-to-r from-indigo-600 
                    to-purple-600 text-white rounded-lg 
                    hover:from-indigo-700 hover:to-purple-700 
                    transition-all disabled:opacity-50"
                >
                  Selanjutnya
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  disabled={!showConfirmation || loading}
                  className="px-6 py-2 bg-gradient-to-r from-green-600 
                    to-emerald-600 text-white rounded-lg 
                    hover:from-green-700 hover:to-emerald-700 
                    transition-all disabled:opacity-50 flex items-center 
                    space-x-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin h-5 w-5" 
                        viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" 
                          r="10" stroke="currentColor" strokeWidth="4" 
                          fill="none" />
                        <path className="opacity-75" fill="currentColor" 
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <span>Buat Pengiriman</span>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Cost Preview Sidebar */}
        <div className="lg:col-span-1">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 sticky top-6"
          >
            <h3 className="text-lg font-semibold text-gray-800 
              dark:text-white mb-4">
              Preview Biaya
            </h3>

            {calculatedCost ? (
              <div className="space-y-3">
                <div className="text-center">
                  <p className="text-3xl font-bold text-indigo-600">
                    Rp {calculatedCost.toLocaleString('id-ID')}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Total estimasi biaya
                  </p>
                </div>

                <div className="border-t border-gray-200 pt-3 mt-3">
                  <h4 className="text-sm font-medium mb-2">Rincian:</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Layanan</span>
                      <span>
                        {serviceOptions.find(s => s.id === formData.serviceType)?.price 
                          ? `Rp ${(serviceOptions.find(s => s.id === formData.serviceType)?.price || 0).toLocaleString('id-ID')}/kg`
                          : '-'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Berat</span>
                      <span>
                        {formData.items.reduce((sum, item) => 
                          sum + (item.weight * item.quantity), 0
                        ).toFixed(2)} kg
                      </span>
                    </div>
                    {formData.isInsurance && (
                      <div className="flex justify-between text-green-600">
                        <span>Asuransi</span>
                        <span>+ Rp 1.000/kg</span>
                      </div>
                    )}
                    {formData.isFragile && (
                      <div className="flex justify-between text-green-600">
                        <span>Rapuh</span>
                        <span>+ Rp 5.000</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">
                Lengkapi data untuk melihat estimasi biaya
              </p>
            )}

            {/* Quick Info */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="bg-blue-50 dark:bg-blue-900/20 
                rounded-lg p-3">
                <p className="text-xs text-blue-800 dark:text-blue-200">
                  ℹ️ Pengiriman akan dibuat dengan status Menunggu. 
                  Anda dapat menugaskan kurir setelah pengiriman dibuat.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}