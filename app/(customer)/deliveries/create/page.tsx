'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Check,
  Send,
  Calendar,
  Gift,
  X,
  Copy,
  RefreshCw,
  Share2,
  Navigation,
  Info,
  Bookmark,
  Home,
  Briefcase,
  Package,
  Truck,
  Zap,
  Flame,
  Sun,
  Moon,
  Package as PackageIcon,
  Box,
  FileText,
  Scale,
  User,
  Phone,
  MapPin,
  Settings,
  Plus,
  AlertCircle
} from 'lucide-react'

// Import modular components
import { 
  SenderForm, 
  ReceiverForm, 
  ItemList,
  DeliveryFormData,
  Item,
  ServiceOption,
  SavedAddress,
  Promotion,
  DeliverySchedule,
  INITIAL_FORM_DATA,
  CATEGORIES,
  TIME_SLOTS,
  PACKAGING_TYPES,
  useSavedAddresses,
  usePromotions,
  useDeliveryCost,
  useTotalWeight,
  useTotalItems,
  useDeliveryServices,
  usePhotoUpload,
  useSaveAddress,
  validatePhoneNumber,
  createNewItem,
  DEFAULT_SERVICE_OPTIONS
} from './components'

export default function CreateDeliveryPage() {
  const router = useRouter()
  const { data: session } = useSession()
  
  // State management
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [successData, setSuccessData] = useState<{trackingCode: string, qrCode: string} | null>(null)
  const [showSchedulePicker, setShowSchedulePicker] = useState(false)
  const [showPromoInput, setShowPromoInput] = useState(false)
  const [showSavedAddresses, setShowSavedAddresses] = useState(false)
  const [addressType, setAddressType] = useState<'sender' | 'receiver'>('sender')
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({})
  const [inlineError, setInlineError] = useState<string | null>(null)
  
  // Form Data State
  const [formData, setFormData] = useState<DeliveryFormData>(INITIAL_FORM_DATA)
  
  // Use custom hooks
  const { addresses: savedAddresses, loading: addressesLoading, fetchAddresses } = useSavedAddresses()
  const { promotions, loading: promotionsLoading, fetchPromotions } = usePromotions()
  const { services: apiServices, loading: servicesLoading, fetchServices } = useDeliveryServices()
  const { uploading: photoUploading, uploadPhoto } = usePhotoUpload()
  const { saving: addressSaving, saveAddress } = useSaveAddress()
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null)
  const [packagePhotos, setPackagePhotos] = useState<string[]>([])
  const [showAddAddressForm, setShowAddAddressForm] = useState(false)
  
  // Calculate derived state - use DEFAULT_SERVICE_OPTIONS initially, then update with API data
  const calculatedCost = useDeliveryCost(
    formData.items,
    formData.serviceType,
    formData,
    appliedPromo,
    DEFAULT_SERVICE_OPTIONS,
    apiServices // Add as dependency so cost recalculates when API services load
  )
  const totalWeight = useTotalWeight(formData.items)
  const totalItems = useTotalItems(formData.items)

  // Merge API services with icons - this updates after API data loads
  const serviceOptions = useMemo(() => {
    // If we have API services, merge them with icons
    if (apiServices.length > 0) {
      return apiServices.map(service => ({
        ...service,
        icon: service.id === 'express' ? Zap : 
              service.id === 'same-day' ? Flame :
              service.id === 'cargo' ? Box : Truck,
        features: service.features || ['Tracking dasar'],
        maxWeight: service.maxWeight || 20,
        insuranceIncluded: service.insuranceIncluded || false,
        trackingType: (service.trackingType === 'basic' || service.trackingType === 'premium' || service.trackingType === 'realtime') 
          ? service.trackingType 
          : 'basic' as const
      }))
    }
    // Fall back to local serviceOptions
    return [
      { 
        id: 'economy', 
        name: 'Economy', 
        description: 'Pengiriman hemat 3-4 hari kerja', 
        price: 8000,
        icon: Package,
        features: ['Tracking dasar', 'Max 5kg', 'Tanpa asuransi'],
        estimatedDays: '3-4 hari',
        maxWeight: 5,
        insuranceIncluded: false,
        trackingType: 'basic' as const
      },
      { 
        id: 'reguler', 
        name: 'Reguler', 
        description: 'Pengiriman standar 2-3 hari kerja', 
        price: 10000,
        icon: Truck,
        features: ['Tracking lengkap', 'Max 20kg', 'Asuransi dasar'],
        estimatedDays: '2-3 hari',
        maxWeight: 20,
        insuranceIncluded: true,
        trackingType: 'premium' as const
      },
      { 
        id: 'express', 
        name: 'Express', 
        description: 'Pengiriman cepat 1 hari', 
        price: 20000,
        icon: Zap,
        features: ['Live tracking', 'Max 10kg', 'Asuransi premium'],
        estimatedDays: '1 hari',
        maxWeight: 10,
        insuranceIncluded: true,
        trackingType: 'realtime' as const
      },
      { 
        id: 'same-day', 
        name: 'Same Day', 
        description: 'Sampai di hari yang sama', 
        price: 35000,
        icon: Flame,
        features: ['Live tracking', 'Max 5kg', 'Asuransi premium', 'Prioritas'],
        estimatedDays: 'Hari ini',
        maxWeight: 5,
        insuranceIncluded: true,
        trackingType: 'realtime' as const
      },
    ]
  }, [apiServices])

  // Pre-fill user data from session
  useEffect(() => {
    if (session?.user) {
      setFormData(prev => ({
        ...prev,
        senderName: prev.senderName || session.user.name || '',
        senderEmail: prev.senderEmail || session.user.email || '',
      }))
    }
  }, [session])

  // Load addresses, promotions and services on mount
  useEffect(() => {
    const controller = new AbortController()
    fetchAddresses(controller.signal)
    fetchPromotions(controller.signal)
    fetchServices(controller.signal)
    return () => controller.abort()
  }, [fetchAddresses, fetchPromotions, fetchServices])

  // Photo upload handler
  const handlePhotoUpload = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setInlineError('Hanya file gambar yang diperbolehkan')
        continue
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setInlineError('Ukuran file maksimal 5MB')
        continue
      }
      
      const photoUrl = await uploadPhoto(file)
      if (photoUrl) {
        setPackagePhotos(prev => [...prev, photoUrl])
      }
    }
  }, [uploadPhoto])

  const handleRemovePhoto = useCallback((index: number) => {
    setPackagePhotos(prev => prev.filter((_, i) => i !== index))
  }, [])

  // Save address handler
  const handleSaveAddress = useCallback(async (addressData: {
    label: string
    name: string
    phone: string
    address: string
    city?: string
    province?: string
    postalCode?: string
    isDefault?: boolean
  }) => {
    const newAddress = await saveAddress(addressData)
    if (newAddress) {
      fetchAddresses() // Refresh addresses
      setShowAddAddressForm(false)
      // Select the newly saved address - define inline to avoid circular dependency
      if (addressType === 'sender') {
        setFormData(prev => ({
          ...prev,
          senderName: newAddress.name,
          senderPhone: newAddress.phone,
          senderAddress: newAddress.address,
          senderCity: newAddress.city,
          senderProvince: newAddress.province,
          senderPostalCode: newAddress.postalCode,
        }))
      } else {
        setFormData(prev => ({
          ...prev,
          receiverName: newAddress.name,
          receiverPhone: newAddress.phone,
          destinationAddress: newAddress.address,
          receiverCity: newAddress.city,
          receiverProvince: newAddress.province,
          receiverPostalCode: newAddress.postalCode,
        }))
      }
    }
  }, [saveAddress, fetchAddresses, addressType])
  const addItem = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, createNewItem()]
    }))
  }, [])

  const updateItem = useCallback((id: string, field: keyof Item, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map(item => 
        item.id === id ? { ...item, [field]: value } : item
      )
    }))
  }, [])

  const removeItem = useCallback((id: string) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter(item => item.id !== id)
    }))
  }, [])

  const duplicateItem = useCallback((id: string) => {
    const item = formData.items.find(i => i.id === id)
    if (item) {
      const newItem = { ...item, id: Date.now().toString() }
      setFormData(prev => ({
        ...prev,
        items: [...prev.items, newItem]
      }))
    }
  }, [formData.items])

  // Promo handlers
  const applyPromo = useCallback((code: string) => {
    const promo = promotions.find(p => p.code === code && p.isActive)
    if (promo) {
      if (calculatedCost && calculatedCost >= promo.minPurchase) {
        setAppliedPromo(promo)
        setShowPromoInput(false)
      } else {
        setInlineError(`Minimal pembelian Rp ${promo.minPurchase.toLocaleString()}`)
      }
    } else {
      setInlineError('Kode promo tidak valid')
    }
  }, [promotions, calculatedCost])

  const removePromo = useCallback(() => {
    setAppliedPromo(null)
    setFormData(prev => ({ ...prev, promoCode: '' }))
  }, [])

  // Utility functions for validation
  const sanitizeInput = (input: string): string => {
    // Basic XSS prevention - remove potentially dangerous characters
    return input
      .replace(/[<>]/g, '')
      .replace(/javascript:/gi, '')
      .replace(/on\w+=/gi, '')
      .trim()
  }

  const validateEmail = (email: string): boolean => {
    if (!email) return true // Email is optional
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  // Form handlers
  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    
    // Phone validation for Indonesian format
    if (name === 'senderPhone' || name === 'receiverPhone') {
      const filtered = value.replace(/[^0-9\s\-+]/g, '')
      setFormData(prev => ({
        ...prev,
        [name]: filtered,
      }))
      return
    }
    
    // Sanitize text inputs to prevent XSS
    const sanitizedValue = type === 'checkbox' ? value : sanitizeInput(value)
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : sanitizedValue,
    }))
    
    // Clear validation errors when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({ ...prev, [name]: '' }))
    }
  }, [validationErrors])

  const selectSavedAddress = useCallback((address: SavedAddress, type: 'sender' | 'receiver') => {
    if (type === 'sender') {
      setFormData(prev => ({
        ...prev,
        senderName: address.name,
        senderPhone: address.phone,
        senderAddress: address.address,
        senderCity: address.city,
        senderProvince: address.province,
        senderPostalCode: address.postalCode,
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        receiverName: address.name,
        receiverPhone: address.phone,
        destinationAddress: address.address,
        receiverCity: address.city,
        receiverProvince: address.province,
        receiverPostalCode: address.postalCode,
      }))
    }
    setShowSavedAddresses(false)
  }, [])

  // Navigation
  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 5))
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1))

  // Clear validation errors
  const clearErrors = useCallback(() => {
    setValidationErrors({})
    setInlineError(null)
  }, [])

  // Validate step - returns validation result without modifying state
  const validateStep = useCallback((): { valid: boolean, errors?: Record<string, string>, inlineError?: string } => {
    switch (currentStep) {
      case 1:
        const step1Errors: Record<string, string> = {}
        if (!formData.senderName?.trim()) {
          step1Errors.senderName = 'Nama wajib diisi'
        }
        if (!formData.senderPhone?.trim()) {
          step1Errors.senderPhone = 'Nomor HP wajib diisi'
        }
        if (!formData.senderAddress?.trim()) {
          step1Errors.senderAddress = 'Alamat wajib diisi'
        }
        if (formData.senderPhone && !validatePhoneNumber(formData.senderPhone)) {
          step1Errors.senderPhone = 'Format nomor HP tidak valid (contoh: 08123456789)'
        }
        if (formData.senderEmail && !validateEmail(formData.senderEmail)) {
          step1Errors.senderEmail = 'Format email tidak valid'
        }
        if (Object.keys(step1Errors).length > 0) {
          return { valid: false, errors: step1Errors }
        }
        return { valid: true }
      case 2:
        const step2Errors: Record<string, string> = {}
        if (!formData.receiverName?.trim()) {
          step2Errors.receiverName = 'Nama penerima wajib diisi'
        }
        if (!formData.receiverPhone?.trim()) {
          step2Errors.receiverPhone = 'Nomor HP wajib diisi'
        }
        if (!formData.destinationAddress?.trim()) {
          step2Errors.destinationAddress = 'Alamat tujuan wajib diisi'
        }
        if (formData.receiverPhone && !validatePhoneNumber(formData.receiverPhone)) {
          step2Errors.receiverPhone = 'Format nomor HP tidak valid (contoh: 08123456789)'
        }
        if (formData.receiverEmail && !validateEmail(formData.receiverEmail)) {
          step2Errors.receiverEmail = 'Format email tidak valid'
        }
        if (Object.keys(step2Errors).length > 0) {
          return { valid: false, errors: step2Errors }
        }
        return { valid: true }
      case 3:
        if (formData.items.length === 0) {
          return { valid: false, inlineError: 'Tambahkan minimal 1 barang' }
        }
        const invalidItem = formData.items.find(item => !item.name?.trim())
        if (invalidItem) {
          return { valid: false, inlineError: 'Nama barang wajib diisi untuk semua item' }
        }
        return { valid: true }
      case 4:
        if (!formData.serviceType) {
          return { valid: false, inlineError: 'Pilih layanan pengiriman' }
        }
        return { valid: true }
      case 5:
        if (!agreedToTerms) {
          return { valid: false, inlineError: 'Anda harus menyetujui syarat dan ketentuan' }
        }
        return { valid: true }
      default:
        return { valid: false }
    }
  }, [currentStep, formData, agreedToTerms])

  // Check if step is valid - used for button disabled state (no side effects)
  // For now, allow proceeding if basic fields are filled
  const isStepValid = useCallback((): boolean => {
    switch (currentStep) {
      case 1:
        // Basic validation - just check if main fields have values
        return !!formData.senderName?.trim() && 
               !!formData.senderPhone?.trim() && 
               !!formData.senderAddress?.trim()
      case 2:
        return !!formData.receiverName?.trim() && 
               !!formData.receiverPhone?.trim() && 
               !!formData.destinationAddress?.trim()
      case 3:
        return formData.items.length > 0
      case 4:
        return !!formData.serviceType
      case 5:
        return agreedToTerms
      default:
        return false
    }
  }, [currentStep, formData, agreedToTerms])

  // Handle next step with validation
  const handleNextStep = useCallback(() => {
    clearErrors()
    const result = validateStep()
    if (result.valid) {
      nextStep()
    } else {
      if (result.errors) {
        setValidationErrors(result.errors)
      }
      if (result.inlineError) {
        setInlineError(result.inlineError)
      }
    }
  }, [clearErrors, validateStep])

  // Handle submit with validation
  const handleConfirmSubmit = useCallback(() => {
    clearErrors()
    const result = validateStep()
    if (result.valid) {
      setShowConfirmation(true)
    } else {
      if (result.errors) {
        setValidationErrors(result.errors)
      }
      if (result.inlineError) {
        setInlineError(result.inlineError)
      }
    }
  }, [clearErrors, validateStep])

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Data Pengirim'
      case 2: return 'Data Penerima'
      case 3: return 'Detail Paket'
      case 4: return 'Pilih Layanan'
      case 5: return 'Review & Kirim'
      default: return ''
    }
  }

  // Submit handler
  const handleSubmit = async () => {
    if (isSubmitting) return
    setIsSubmitting(true)
    const controller = new AbortController()

    try {
      const response = await fetch('/api/customer/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          senderName: formData.senderName,
          senderPhone: formData.senderPhone,
          senderEmail: formData.senderEmail,
          senderAddress: formData.senderAddress,
          senderCity: formData.senderCity,
          senderProvince: formData.senderProvince,
          senderPostalCode: formData.senderPostalCode,
          senderNote: formData.senderNote,
          senderLatitude: formData.senderLatitude,
          senderLongitude: formData.senderLongitude,
          receiverName: formData.receiverName,
          receiverPhone: formData.receiverPhone,
          receiverEmail: formData.receiverEmail,
          destinationAddress: formData.destinationAddress,
          destinationCity: formData.receiverCity,
          destinationProvince: formData.receiverProvince,
          receiverPostalCode: formData.receiverPostalCode,
          receiverNote: formData.receiverNote,
          receiverLatitude: formData.receiverLatitude,
          receiverLongitude: formData.receiverLongitude,
          weight: totalWeight || 1,
          itemType: 'PAKET',
          itemDescription: formData.items.map(i => i.name).join(', '),
          serviceType: formData.serviceType,
          isInsurance: formData.isInsurance,
          isFragile: formData.isFragile,
          isDangerous: formData.isDangerous,
          isPerishable: formData.isPerishable,
          requiresCooling: formData.requiresCooling,
          scheduleDate: formData.schedule.date,
          scheduleTimeSlot: formData.schedule.timeSlot,
          scheduleIsExpress: formData.schedule.isExpress,
          promoCode: appliedPromo?.code || formData.promoCode,
          isGift: formData.isGift,
          giftMessage: formData.giftMessage,
          isCOD: formData.isCOD,
          codAmount: formData.codAmount,
          packagingType: formData.packagingType,
          isReturn: formData.isReturn,
          notes: formData.notes,
          totalCost: calculatedCost,
          promoApplied: appliedPromo?.code,
          packagePhotos: packagePhotos,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setSuccessData({ 
          trackingCode: data.trackingCode,
          qrCode: data.qrCode || '/qr-placeholder.png'
        })
      } else {
        setInlineError(data.error || 'Gagal membuat pengiriman')
      }
    } catch (error) {
      if (error instanceof Error && error.name !== 'AbortError') {
        console.error('Error creating delivery:', error)
        setInlineError('Terjadi kesalahan. Silakan coba lagi.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  // Success Page
  if (successData) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen bg-gradient-to-b from-green-50 to-white dark:from-gray-900 dark:to-gray-800 p-4"
      >
        <div className="max-w-lg mx-auto">
          <motion.div
            initial={{ y: 20 }}
            animate={{ y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-xl"
          >
            {/* Success Animation */}
            <div className="relative mb-6">
              <div className="w-24 h-24 mx-auto bg-green-100 rounded-full flex items-center justify-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", damping: 10 }}
                >
                  <Check className="w-12 h-12 text-green-500" />
                </motion.div>
              </div>
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-500 to-cyan-400 px-3 py-1 rounded-full text-xs text-white"
              >
                Berhasil!
              </motion.div>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-2">
              Pengiriman Berhasil!
            </h2>
            <p className="text-gray-500 text-center mb-6">
              Paket Anda telah terdaftar. Kurir akan segera menghubungi Anda.
            </p>

            {/* Tracking Code Card */}
            <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-cyan-400 rounded-2xl p-6 text-white mb-6">
              <p className="text-sm opacity-80 mb-1">Nomor Resi</p>
              <div className="flex items-center justify-between">
                <p className="text-3xl font-bold tracking-wider">{successData.trackingCode}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(successData.trackingCode)}
                  className="p-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors"
                >
                  <Copy className="w-5 h-5" />
                </button>
              </div>
              
              <div className="mt-4 flex justify-center">
                <div className="bg-white p-3 rounded-xl">
                  <img src={successData.qrCode} alt="QR Code" className="w-32 h-32" />
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <button
                onClick={() => router.push(`/tracking?code=${successData.trackingCode}`)}
                className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-center"
              >
                <Navigation className="w-6 h-6 text-blue-500 mx-auto mb-2" />
                <span className="text-xs text-blue-600 dark:text-blue-400">Lacak Paket</span>
              </button>
              <button
                onClick={() => {
                  navigator.share({
                    title: 'Nomor Resi KirimCepat',
                    text: `Lacak paket ${successData.trackingCode} melalui KirimCepat`,
                    url: window.location.origin + `/tracking?code=${successData.trackingCode}`
                  })
                }}
                className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl text-center"
              >
                <Share2 className="w-6 h-6 text-green-500 mx-auto mb-2" />
                <span className="text-xs text-green-600 dark:text-green-400">Bagikan</span>
              </button>
            </div>

            {/* Info */}
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-xl p-4 mb-6">
              <div className="flex items-start gap-2">
                <Info className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 font-medium mb-1">
                    Simpan nomor resi ini
                  </p>
                  <p className="text-xs text-yellow-600 dark:text-yellow-400">
                    Anda akan membutuhkannya untuk melacak pengiriman. Kami juga akan mengirimkan notifikasi melalui SMS dan email.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <button
                onClick={() => {
                  setSuccessData(null)
                  setCurrentStep(1)
                  setFormData({ ...INITIAL_FORM_DATA, senderName: session?.user?.name || '', senderEmail: session?.user?.email || '' })
                  setAppliedPromo(null)
                }}
                className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium hover:shadow-lg transition-all"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Kirim Paket Lagi
              </button>
              
              <button
                onClick={() => router.push('/dashboard')}
                className="w-full py-3 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              >
                Kembali ke Dashboard
              </button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => currentStep > 1 ? prevStep() : router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-gray-900 dark:text-white">
                {getStepTitle()}
              </h1>
              <p className="text-xs text-gray-500">
                Langkah {currentStep} dari 5
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(currentStep / 5) * 100}%` }}
              className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-4 pb-32">
        {/* Inline Error Toast */}
        {inlineError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3"
          >
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-700 dark:text-red-300">{inlineError}</p>
            </div>
            <button
              onClick={() => setInlineError(null)}
              className="text-red-400 hover:text-red-600"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
        
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
          >
            {/* Step 1: Sender Information */}
            {currentStep === 1 && (
              <SenderForm 
                formData={formData}
                validationErrors={validationErrors}
                onChange={handleChange}
                onSelectSavedAddress={() => {
                  setAddressType('sender')
                  setShowSavedAddresses(true)
                }}
              />
            )}

            {/* Step 2: Receiver Information */}
            {currentStep === 2 && (
              <ReceiverForm 
                formData={formData}
                validationErrors={validationErrors}
                onChange={handleChange}
                onSelectSavedAddress={() => {
                  setAddressType('receiver')
                  setShowSavedAddresses(true)
                }}
              />
            )}

            {/* Step 3: Package Details */}
            {currentStep === 3 && (
              <ItemList 
                items={formData.items}
                onAddItem={addItem}
                onUpdateItem={updateItem}
                onRemoveItem={removeItem}
                onDuplicateItem={duplicateItem}
                totalWeight={totalWeight}
                totalItems={totalItems}
              />
            )}

            {/* Step 4: Choose Service */}
            {currentStep === 4 && (
              <ServiceSelection 
                formData={formData}
                setFormData={setFormData}
                onChange={handleChange}
                calculatedCost={calculatedCost}
                appliedPromo={appliedPromo}
                setAppliedPromo={setAppliedPromo}
                showSchedulePicker={showSchedulePicker}
                setShowSchedulePicker={setShowSchedulePicker}
                showPromoInput={showPromoInput}
                setShowPromoInput={setShowPromoInput}
                applyPromo={applyPromo}
                removePromo={removePromo}
                promotions={promotions}
                totalWeight={totalWeight}
                serviceOptions={serviceOptions}
              />
            )}

            {/* Step 5: Review & Confirm */}
            {currentStep === 5 && (
              <ReviewAndConfirm 
                formData={formData}
                calculatedCost={calculatedCost}
                totalWeight={totalWeight}
                totalItems={totalItems}
                appliedPromo={appliedPromo}
                agreedToTerms={agreedToTerms}
                setAgreedToTerms={setAgreedToTerms}
                serviceOptions={serviceOptions}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <BottomNavigation 
        currentStep={currentStep}
        calculatedCost={calculatedCost}
        onNextStep={handleNextStep}
        onConfirm={handleConfirmSubmit}
        isStepValid={isStepValid}
      />

      {/* Schedule Picker Modal */}
      <SchedulePickerModal 
        show={showSchedulePicker}
        onClose={() => setShowSchedulePicker(false)}
        formData={formData}
        setFormData={setFormData}
      />

      {/* Promo Input Modal */}
      <PromoInputModal 
        show={showPromoInput}
        onClose={() => setShowPromoInput(false)}
        formData={formData}
        setFormData={setFormData}
        promotions={promotions}
        applyPromo={applyPromo}
      />

      {/* Saved Addresses Modal */}
      <SavedAddressesModal 
        show={showSavedAddresses}
        onClose={() => setShowSavedAddresses(false)}
        addresses={savedAddresses}
        addressType={addressType}
        onSelectAddress={selectSavedAddress}
        loading={addressesLoading}
      />

      {/* Confirmation Modal */}
      <ConfirmationModal 
        show={showConfirmation}
        onClose={() => setShowConfirmation(false)}
        onConfirm={handleSubmit}
        isSubmitting={isSubmitting}
        formData={formData}
        calculatedCost={calculatedCost}
        totalWeight={totalWeight}
        totalItems={totalItems}
        serviceOptions={serviceOptions}
      />
    </div>
  )
}

// ===== SUB-COMPONENTS =====

function ServiceSelection({ 
  formData, 
  setFormData,
  onChange, 
  calculatedCost,
  appliedPromo,
  setAppliedPromo,
  showSchedulePicker,
  setShowSchedulePicker,
  showPromoInput,
  setShowPromoInput,
  applyPromo,
  removePromo,
  promotions,
  totalWeight,
  serviceOptions
}: {
  formData: DeliveryFormData
  setFormData: React.Dispatch<React.SetStateAction<DeliveryFormData>>
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void
  calculatedCost: number
  appliedPromo: Promotion | null
  setAppliedPromo: React.Dispatch<React.SetStateAction<Promotion | null>>
  showSchedulePicker: boolean
  setShowSchedulePicker: (show: boolean) => void
  showPromoInput: boolean
  setShowPromoInput: (show: boolean) => void
  applyPromo: (code: string) => void
  removePromo: () => void
  promotions: Promotion[]
  totalWeight: number
  serviceOptions: ServiceOption[]
}) {
  return (
    <div className="space-y-6">
      {/* Service Options */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
          <span className="w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center text-orange-600">4</span>
          Pilih Layanan Pengiriman
        </h3>

        <div className="space-y-3">
          {serviceOptions.map((service) => {
            const Icon = service.icon
            const isAvailable = totalWeight <= service.maxWeight
            
            return (
              <label
                key={service.id}
                className={`relative block p-4 border-2 rounded-xl cursor-pointer transition-all
                  ${!isAvailable ? 'opacity-50 cursor-not-allowed' : ''}
                  ${formData.serviceType === service.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 hover:border-blue-200'
                  }`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value={service.id}
                  checked={formData.serviceType === service.id}
                  onChange={onChange}
                  disabled={!isAvailable}
                  className="sr-only"
                />
                
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    formData.serviceType === service.id
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          {service.name}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {service.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-blue-600">
                          Rp {service.price.toLocaleString()}/kg
                        </p>
                        <p className="text-xs text-gray-400">
                          {service.estimatedDays}
                        </p>
                      </div>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {service.features.map((feature, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-[10px] text-gray-600 dark:text-gray-400">
                          {feature}
                        </span>
                      ))}
                    </div>

                    <div className="mt-2 text-xs text-gray-400">
                      Max {service.maxWeight}kg
                    </div>
                  </div>
                </div>

                {formData.serviceType === service.id && (
                  <div className="absolute top-2 right-2">
                    <Check className="w-4 h-4 text-blue-500" />
                  </div>
                )}
              </label>
            )
          })}
        </div>
      </div>

      {/* Additional Options */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">
          Opsi Tambahan
        </h3>

        <div className="space-y-4">
          {/* Schedule */}
          <button
            onClick={() => setShowSchedulePicker(true)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-gray-500" />
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  Jadwal Penjemputan
                </p>
                <p className="text-xs text-gray-500">
                  {formData.schedule.date} • {TIME_SLOTS.find(t => t.id === formData.schedule.timeSlot)?.label}
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Packaging Type */}
          <div>
            <label className="block text-xs text-gray-500 mb-2">Jenis Kemasan</label>
            <div className="grid grid-cols-3 gap-2">
              {PACKAGING_TYPES.map((pkg) => (
                <label
                  key={pkg.id}
                  className={`flex flex-col items-center p-3 border rounded-xl cursor-pointer ${
                    formData.packagingType === pkg.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="packagingType"
                    value={pkg.id}
                    checked={formData.packagingType === pkg.id}
                    onChange={onChange}
                    className="sr-only"
                  />
                  <span className="text-xs font-medium mb-1">{pkg.label}</span>
                  {pkg.price > 0 && (
                    <span className="text-[10px] text-gray-500">+Rp {pkg.price}</span>
                  )}
                </label>
              ))}
            </div>
          </div>

          {/* Additional Checkboxes */}
          <div className="space-y-2">
            <label className="flex items-center gap-3 p-2">
              <input
                type="checkbox"
                name="isCOD"
                checked={formData.isCOD}
                onChange={onChange}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Cash on Delivery (COD)</span>
                <p className="text-xs text-gray-500">Pembayaran di tempat oleh penerima</p>
              </div>
            </label>

            {formData.isCOD && (
              <div className="ml-7">
                <input
                  type="number"
                  name="codAmount"
                  value={formData.codAmount}
                  onChange={onChange}
                  placeholder="Jumlah COD"
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            )}

            <label className="flex items-center gap-3 p-2">
              <input
                type="checkbox"
                name="isGift"
                checked={formData.isGift}
                onChange={onChange}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Hadiah / Gift</span>
                <p className="text-xs text-gray-500">Bungkus kado dan kartu ucapan</p>
              </div>
            </label>

            {formData.isGift && (
              <div className="ml-7">
                <textarea
                  name="giftMessage"
                  value={formData.giftMessage}
                  onChange={onChange}
                  placeholder="Pesan hadiah..."
                  rows={2}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
            )}

            <label className="flex items-center gap-3 p-2">
              <input
                type="checkbox"
                name="isReturn"
                checked={formData.isReturn}
                onChange={onChange}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <div>
                <span className="text-sm text-gray-700 dark:text-gray-300">Pengiriman Balik</span>
                <p className="text-xs text-gray-500">Kirim kembali ke pengirim jika gagal</p>
              </div>
            </label>
          </div>

          {/* Promo Code */}
          <button
            onClick={() => setShowPromoInput(true)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl"
          >
            <div className="flex items-center gap-3">
              <Gift className="w-5 h-5 text-purple-500" />
              <div className="text-left">
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {appliedPromo ? 'Promo Applied' : 'Punya Kode Promo?'}
                </p>
                {appliedPromo ? (
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-green-600">
                      {appliedPromo.code} - Diskon {appliedPromo.discount < 100 ? `${appliedPromo.discount}%` : `Rp ${appliedPromo.discount.toLocaleString()}`}
                    </p>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        removePromo()
                      }}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500">Masukkan kode untuk dapat diskon</p>
                )}
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>

          {/* Notes */}
          <div>
            <label className="block text-xs text-gray-500 mb-2">Catatan untuk Kurir</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={onChange}
              rows={3}
              className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border-0 rounded-xl text-sm"
              placeholder="Instruksi khusus, misalnya: 'Tolong hubungi sebelum datang'"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function ReviewAndConfirm({ 
  formData, 
  calculatedCost,
  totalWeight,
  totalItems,
  appliedPromo,
  agreedToTerms,
  setAgreedToTerms,
  serviceOptions
}: {
  formData: DeliveryFormData
  calculatedCost: number
  totalWeight: number
  totalItems: number
  appliedPromo: Promotion | null
  agreedToTerms: boolean
  setAgreedToTerms: (value: boolean) => void
  serviceOptions: ServiceOption[]
}) {
  return (
    <div className="space-y-6">
      {/* Review Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-4">
          Review Pengiriman
        </h3>

        {/* Sender Summary */}
        <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-blue-100 rounded-lg">
              <User className="w-4 h-4 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Pengirim</span>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300">{formData.senderName}</p>
          <p className="text-xs text-gray-500 mt-1">{formData.senderPhone}</p>
          <p className="text-xs text-gray-500 mt-1">{formData.senderAddress}</p>
        </div>

        {/* Receiver Summary */}
        <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-green-100 rounded-lg">
              <User className="w-4 h-4 text-green-600" />
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Penerima</span>
          </div>
          <p className="text-sm text-gray-700 dark:text-gray-300">{formData.receiverName}</p>
          <p className="text-xs text-gray-500 mt-1">{formData.receiverPhone}</p>
          <p className="text-xs text-gray-500 mt-1">{formData.destinationAddress}</p>
        </div>

        {/* Package Summary */}
        <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-purple-100 rounded-lg">
              <Package className="w-4 h-4 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Detail Paket</span>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-gray-700 dark:text-gray-300">
              {formData.items.length} item • {totalWeight.toFixed(1)} kg
            </p>
            <ul className="text-xs text-gray-500 list-disc list-inside">
              {formData.items.map((item, idx) => (
                <li key={item.id}>
                  {item.name || `Barang ${idx + 1}`} x{item.quantity} ({item.weight}kg)
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Service Summary */}
        <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-1.5 bg-orange-100 rounded-lg">
              <Truck className="w-4 h-4 text-orange-600" />
            </div>
            <span className="text-sm font-medium text-gray-900 dark:text-white">Layanan</span>
          </div>
          <div className="flex justify-between items-center">
            <div>
              <p className="text-sm text-gray-700 dark:text-gray-300">
                {serviceOptions.find(s => s.id === formData.serviceType)?.name}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                {TIME_SLOTS.find(t => t.id === formData.schedule.timeSlot)?.label}
              </p>
            </div>
            <p className="text-sm font-semibold text-blue-600">
              Rp {calculatedCost.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Additional Options Summary */}
        {(formData.isInsurance || formData.isFragile || formData.isDangerous || formData.isCOD || formData.isGift || appliedPromo) && (
          <div className="mb-4 pb-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-2">
              <div className="p-1.5 bg-gray-100 rounded-lg">
                <Settings className="w-4 h-4 text-gray-600" />
              </div>
              <span className="text-sm font-medium text-gray-900 dark:text-white">Opsi Tambahan</span>
            </div>
            <div className="space-y-1">
              {formData.isInsurance && <p className="text-xs text-gray-600">✓ Asuransi</p>}
              {formData.isFragile && <p className="text-xs text-gray-600">✓ Barang Rapuh</p>}
              {formData.isDangerous && <p className="text-xs text-gray-600">✓ Barang Berbahaya</p>}
              {formData.isCOD && <p className="text-xs text-gray-600">✓ COD - Rp {formData.codAmount.toLocaleString()}</p>}
              {formData.isGift && <p className="text-xs text-gray-600">✓ Gift Wrap</p>}
              {appliedPromo && (
                <p className="text-xs text-green-600">
                  ✓ Promo {appliedPromo.code} - Diskon {appliedPromo.discount < 100 ? `${appliedPromo.discount}%` : `Rp ${appliedPromo.discount.toLocaleString()}`}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Total */}
        <div className="flex items-center justify-between pt-2">
          <span className="text-base font-semibold text-gray-900 dark:text-white">Total</span>
          <span className="text-xl font-bold text-blue-600">
            Rp {calculatedCost.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Agreement */}
      <label className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
        <input
          type="checkbox"
          checked={agreedToTerms}
          onChange={(e) => setAgreedToTerms(e.target.checked)}
          className="w-4 h-4 text-blue-600 rounded mt-1"
        />
        <div>
          <p className="text-sm text-blue-700 dark:text-blue-300 font-medium">
            Saya menyatakan bahwa data yang diisi adalah benar
          </p>
          <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
            Dengan melanjutkan, Anda menyetujui syarat dan ketentuan yang berlaku
          </p>
        </div>
      </label>
    </div>
  )
}

function BottomNavigation({ 
  currentStep, 
  calculatedCost, 
  onNextStep, 
  onConfirm, 
  isStepValid 
}: { 
  currentStep: number
  calculatedCost: number
  onNextStep: () => void
  onConfirm: () => void
  isStepValid: () => boolean
}) {
  return (
    <div className="fixed bottom-14 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4 pb-6 z-39">
      <div className="flex items-center gap-3 max-w-lg mx-auto">
        {currentStep < 5 ? (
          <>
            <div className="flex-1">
              <div className="text-xs text-gray-500 mb-1">Estimasi Biaya</div>
              <div className="text-lg font-bold text-blue-600">
                Rp {calculatedCost.toLocaleString()}
              </div>
            </div>
            <button
              onClick={onNextStep}
              disabled={!isStepValid()}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium disabled:opacity-50 flex items-center gap-2"
            >
              {currentStep === 4 ? 'Review' : 'Lanjut'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        ) : (
          <>
            <div className="flex-1">
              <div className="text-xs text-gray-500 mb-1">Total Biaya</div>
              <div className="text-lg font-bold text-blue-600">
                Rp {calculatedCost.toLocaleString()}
              </div>
            </div>
            <button
              onClick={onConfirm}
              disabled={!isStepValid()}
              className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-400 text-white rounded-xl font-medium disabled:opacity-50 flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              Kirim
            </button>
          </>
        )}
      </div>
    </div>
  )
}

// ===== MODAL COMPONENTS =====

function SchedulePickerModal({ 
  show, 
  onClose, 
  formData, 
  setFormData 
}: { 
  show: boolean
  onClose: () => void
  formData: DeliveryFormData
  setFormData: React.Dispatch<React.SetStateAction<DeliveryFormData>>
}) {
  if (!show) return null
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 300 }}
        animate={{ y: 0 }}
        exit={{ y: 300 }}
        transition={{ type: "spring", damping: 25 }}
        className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-3xl p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Pilih Jadwal</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-500 mb-2">Tanggal Penjemputan</label>
          <input
            type="date"
            value={formData.schedule.date}
            onChange={(e) => setFormData({
              ...formData,
              schedule: { ...formData.schedule, date: e.target.value }
            })}
            min={new Date().toISOString().split('T')[0]}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700"
          />
        </div>

        <div className="mb-4">
          <label className="block text-sm text-gray-500 mb-2">Waktu Penjemputan</label>
          <div className="space-y-2">
            {TIME_SLOTS.map((slot) => (
              <label
                key={slot.id}
                className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer ${
                  formData.schedule.timeSlot === slot.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200'
                }`}
              >
                <input
                  type="radio"
                  name="timeSlot"
                  value={slot.id}
                  checked={formData.schedule.timeSlot === slot.id}
                  onChange={(e) => setFormData({
                    ...formData,
                    schedule: { ...formData.schedule, timeSlot: e.target.value as any }
                  })}
                  className="sr-only"
                />
                <Sun className="w-5 h-5 text-gray-500" />
                <span className="flex-1 text-sm">{slot.label}</span>
                {formData.schedule.timeSlot === slot.id && (
                  <Check className="w-4 h-4 text-blue-500" />
                )}
              </label>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-xl mb-4">
          <input
            type="checkbox"
            checked={formData.schedule.isExpress}
            onChange={(e) => setFormData({
              ...formData,
              schedule: { ...formData.schedule, isExpress: e.target.checked }
            })}
            className="w-4 h-4 text-blue-600 rounded"
          />
          <div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Express Pickup (+Rp 10.000)
            </span>
            <p className="text-xs text-gray-500">Kurir akan datang dalam 1 jam</p>
          </div>
        </label>

        <button
          onClick={onClose}
          className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium"
        >
          Simpan Jadwal
        </button>
      </motion.div>
    </motion.div>
  )
}

function PromoInputModal({ 
  show, 
  onClose, 
  formData, 
  setFormData,
  promotions,
  applyPromo
}: { 
  show: boolean
  onClose: () => void
  formData: DeliveryFormData
  setFormData: React.Dispatch<React.SetStateAction<DeliveryFormData>>
  promotions: Promotion[]
  applyPromo: (code: string) => void
}) {
  if (!show) return null
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 300 }}
        animate={{ y: 0 }}
        exit={{ y: 300 }}
        transition={{ type: "spring", damping: 25 }}
        className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-3xl p-6"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Kode Promo</h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="mb-4">
          <input
            type="text"
            value={formData.promoCode}
            onChange={(e) => setFormData({ ...formData, promoCode: e.target.value.toUpperCase() })}
            placeholder="Masukkan kode promo"
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700"
          />
        </div>

        <div className="mb-4">
          <p className="text-sm text-gray-500 mb-2">Promo Tersedia</p>
          <div className="space-y-2">
            {promotions.map((promo) => (
              <div key={promo.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-xl">
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{promo.code}</p>
                  <p className="text-xs text-gray-500">{promo.description}</p>
                  {promo.minPurchase > 0 && (
                    <p className="text-xs text-gray-400 mt-1">Min. Rp {promo.minPurchase.toLocaleString()}</p>
                  )}
                </div>
                <button
                  onClick={() => {
                    setFormData({ ...formData, promoCode: promo.code })
                    applyPromo(promo.code)
                  }}
                  className="px-3 py-1 bg-blue-500 text-white rounded-lg text-xs"
                >
                  Pakai
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={() => applyPromo(formData.promoCode)}
          className="w-full py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium"
        >
          Terapkan
        </button>
      </motion.div>
    </motion.div>
  )
}

function SavedAddressesModal({ 
  show, 
  onClose, 
  addresses, 
  addressType, 
  onSelectAddress,
  loading
}: { 
  show: boolean
  onClose: () => void
  addresses: SavedAddress[]
  addressType: 'sender' | 'receiver'
  onSelectAddress: (address: SavedAddress, type: 'sender' | 'receiver') => void
  loading: boolean
}) {
  if (!show) return null
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 300 }}
        animate={{ y: 0 }}
        exit={{ y: 300 }}
        transition={{ type: "spring", damping: 25 }}
        className="absolute bottom-0 left-0 right-0 bg-white dark:bg-gray-800 rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
            Pilih Alamat {addressType === 'sender' ? 'Pengirim' : 'Penerima'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mx-auto" />
            <p className="text-gray-500 mt-2">Memuat alamat...</p>
          </div>
        ) : addresses.length === 0 ? (
          <div className="text-center py-8">
            <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-500">Belum ada alamat tersimpan</p>
          </div>
        ) : (
          <div className="space-y-3">
            {addresses.map((address) => (
              <button
                key={address.id}
                onClick={() => onSelectAddress(address, addressType)}
                className="w-full p-4 bg-gray-50 dark:bg-gray-700 rounded-xl text-left"
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${
                    address.type === 'home' ? 'bg-blue-100' : 'bg-green-100'
                  }`}>
                    {address.type === 'home' ? (
                      <Home className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Briefcase className="w-4 h-4 text-green-600" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-gray-900 dark:text-white">{address.label}</p>
                      {address.isDefault && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full text-[10px]">
                          Utama
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">{address.name}</p>
                    <p className="text-xs text-gray-500 mt-1">{address.phone}</p>
                    <p className="text-xs text-gray-500 mt-1">{address.address}</p>
                    <p className="text-xs text-gray-500">{address.city}, {address.province} {address.postalCode}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

function ConfirmationModal({ 
  show, 
  onClose, 
  onConfirm, 
  isSubmitting,
  formData,
  calculatedCost,
  totalWeight,
  totalItems,
  serviceOptions
}: { 
  show: boolean
  onClose: () => void
  onConfirm: () => void
  isSubmitting: boolean
  formData: DeliveryFormData
  calculatedCost: number
  totalWeight: number
  totalItems: number
  serviceOptions: ServiceOption[]
}) {
  if (!show) return null
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full"
      >
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Konfirmasi Pengiriman
        </h3>

        <div className="space-y-3 mb-6">
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Barang</span>
            <span className="font-medium">{totalItems} item</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Total Berat</span>
            <span className="font-medium">{totalWeight.toFixed(1)} kg</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Layanan</span>
            <span className="font-medium">
              {serviceOptions.find(s => s.id === formData.serviceType)?.name}
            </span>
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 my-2 pt-2">
            <div className="flex justify-between font-bold">
              <span>Total Biaya</span>
              <span className="text-blue-600">Rp {calculatedCost.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isSubmitting}
            className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Memproses...
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                Konfirmasi
              </>
            )}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
