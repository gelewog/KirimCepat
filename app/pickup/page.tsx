'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Calendar, 
  Clock, 
  MapPin, 
  Package, 
  Phone, 
  Mail, 
  CheckCircle, 
  Truck,
  User,
  Home,
  Building,
  AlertCircle,
  Info,
  Navigation,
  Weight,
  Ruler,
  Box,
  CreditCard,
  Wallet,
  DollarSign,
  Shield,
  ChevronRight,
  ChevronLeft,
  Save,
  Edit,
  Trash2,
  Plus,
  Minus,
  X,
  Search,
  Filter,
  Map,
  Navigation2,
  Compass,
  Loader,
  RefreshCw,
  Camera,
  Upload,
  FileText,
  FileImage,
  FileCheck,
  FileWarning,
  Bell,
  BellRing,
  BellOff,
  Settings,
  Sliders,
  ToggleLeft,
  ToggleRight,
  CheckSquare,
  Square,
  Radio,
  Circle,
  HelpCircle,
  MessageCircle,
  Headphones,
  ThumbsUp,
  Star,
  Award,
  TrendingUp,
  Users,
  Globe,
  Zap,
  ShieldCheck,
  ShieldX,
  Clock as ClockIcon,
  Calendar as CalendarIcon,
  Map as MapIcon,
  Package as PackageIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
  User as UserIcon,
  Building as BuildingIcon,
  Home as HomeIcon,
  Weight as WeightIcon,
  Ruler as RulerIcon,
  CreditCard as CreditCardIcon,
  Wallet as WalletIcon,
  Truck as TruckIcon,
  CheckCircle as CheckCircleIcon,
  AlertTriangle,
  XCircle
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import Image from 'next/image'

export default function PickupPage() {
  // Form State
  const [currentStep, setCurrentStep] = useState(1)
  const [pickupDate, setPickupDate] = useState('')
  const [pickupTime, setPickupTime] = useState('')
  const [address, setAddress] = useState('')
  const [addressDetail, setAddressDetail] = useState('')
  const [latitude, setLatitude] = useState('')
  const [longitude, setLongitude] = useState('')
  const [phone, setPhone] = useState('')
  const [alternatePhone, setAlternatePhone] = useState('')
  const [email, setEmail] = useState('')
  const [recipientName, setRecipientName] = useState('')
  const [packageCount, setPackageCount] = useState('1')
  const [packageWeight, setPackageWeight] = useState('')
  const [packageDimension, setPackageDimension] = useState('')
  const [packageType, setPackageType] = useState('document')
  const [packageValue, setPackageValue] = useState('')
  const [notes, setNotes] = useState('')
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [paymentMethod, setPaymentMethod] = useState('wallet')
  const [promoCode, setPromoCode] = useState('')
  const [insurance, setInsurance] = useState(false)
  
  // UI State
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [savedAddresses, setSavedAddresses] = useState<any[]>([])
  const [showSavedAddresses, setShowSavedAddresses] = useState(false)
  const [useCurrentLocation, setUseCurrentLocation] = useState(false)
  const [locationLoading, setLocationLoading] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState<any>(null)
  const [estimatedCost, setEstimatedCost] = useState(0)
  const [showPromoApplied, setShowPromoApplied] = useState(false)
  const [promoDiscount, setPromoDiscount] = useState(0)

  const timeSlots = [
    { id: '09:00-12:00', name: 'Pagi (09:00 - 12:00)', available: true, price: 0 },
    { id: '12:00-15:00', name: 'Siang (12:00 - 15:00)', available: true, price: 0 },
    { id: '15:00-18:00', name: 'Sore (15:00 - 18:00)', available: true, price: 0 },
    { id: '18:00-21:00', name: 'Malam (18:00 - 21:00)', available: false, price: 15000 }
  ]

  const packageTypes = [
    { id: 'document', name: 'Dokumen', icon: FileText, weight: '< 1 kg', dimension: 'Max A4' },
    { id: 'small', name: 'Paket Kecil', icon: Box, weight: '1-5 kg', dimension: '30x30x30 cm' },
    { id: 'medium', name: 'Paket Sedang', icon: Package, weight: '5-10 kg', dimension: '50x50x50 cm' },
    { id: 'large', name: 'Paket Besar', icon: Truck, weight: '10-20 kg', dimension: '100x100x100 cm' },
    { id: 'fragile', name: 'Barang Pecah Belah', icon: AlertTriangle, weight: 'Custom', dimension: 'Custom' },
    { id: 'food', name: 'Makanan', icon: Package, weight: 'Custom', dimension: 'Custom' }
  ]

  const additionalServices = [
    { id: 'insurance', name: 'Asuransi', price: '0.5% dari nilai', icon: Shield, description: 'Perlindungan maksimal' },
    { id: 'packaging', name: 'Packaging Khusus', price: 'Rp 10.000', icon: Package, description: 'Kemasan premium' },
    { id: 'priority', name: 'Prioritas', price: 'Rp 15.000', icon: Zap, description: 'Handling lebih cepat' },
    { id: 'sms', name: 'SMS Notifikasi', price: 'Rp 500', icon: Bell, description: 'Update via SMS' },
    { id: 'photo', name: 'Foto Paket', price: 'Rp 2.000', icon: Camera, description: 'Dokumentasi saat pickup' },
    { id: 'signature', name: 'Tanda Tangan Digital', price: 'Rp 1.000', icon: FileCheck, description: 'Bukti penerimaan digital' }
  ]

  const paymentMethods = [
    { id: 'wallet', name: 'Saldo Kirim Cepat', icon: Wallet, balance: 'Rp 250.000', discount: 'Gratis biaya admin' },
    { id: 'credit_card', name: 'Kartu Kredit', icon: CreditCard, promo: 'Diskon 5%', discount: 'Maks Rp 20.000' },
    { id: 'bank_transfer', name: 'Transfer Bank', icon: Building, fee: 'Rp 2.500', discount: 'Tanpa biaya admin' },
    { id: 'ewallet', name: 'E-Wallet', icon: Phone, fee: 'Rp 1.000', discount: 'Cashback 2%' },
    { id: 'cod', name: 'COD (Bayar di Tempat)', icon: DollarSign, fee: '2.5%', discount: 'Minimal Rp 50.000' }
  ]

  const savedAddressesList = [
    { id: 1, name: 'Rumah', address: 'Jl. Sudirman No. 123, Jakarta', lat: '-6.2088', lng: '106.8456', default: true },
    { id: 2, name: 'Kantor', address: 'Jl. MH Thamrin No. 45, Jakarta', lat: '-6.1865', lng: '106.8225', default: false },
    { id: 3, name: 'Apartemen', address: 'Jl. Gatot Subroto No. 78, Jakarta', lat: '-6.2247', lng: '106.8022', default: false }
  ]

  useEffect(() => {
    setSavedAddresses(savedAddressesList)
  }, [])

  useEffect(() => {
    // Calculate estimated cost based on inputs
    let cost = 15000 // base cost
    
    if (packageWeight) {
      cost += parseInt(packageWeight) * 2000
    }
    
    if (insurance) {
      cost += parseInt(packageValue || '0') * 0.005
    }
    
    if (selectedServices.includes('priority')) {
      cost += 15000
    }
    
    if (selectedServices.includes('packaging')) {
      cost += 10000
    }
    
    setEstimatedCost(cost)
  }, [packageWeight, packageValue, insurance, selectedServices])

  const getCurrentLocation = () => {
    setLocationLoading(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude.toString())
          setLongitude(position.coords.longitude.toString())
          setAddress('Menggunakan lokasi saat ini')
          setLocationLoading(false)
          setUseCurrentLocation(true)
        },
        (error) => {
          setError('Gagal mendapatkan lokasi: ' + error.message)
          setLocationLoading(false)
        }
      )
    } else {
      setError('Browser tidak mendukung geolokasi')
      setLocationLoading(false)
    }
  }

  const handleAddressSelect = (address: any) => {
    setSelectedAddress(address)
    setAddress(address.address)
    setLatitude(address.lat)
    setLongitude(address.lng)
    setShowSavedAddresses(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Validate form
    if (currentStep === 1) {
      if (!pickupDate || !pickupTime || !address || !phone) {
        setError('Harap isi semua field yang wajib')
        setLoading(false)
        return
      }
      setCurrentStep(2)
      setLoading(false)
    } else if (currentStep === 2) {
      if (!packageCount || !packageType) {
        setError('Harap isi informasi paket')
        setLoading(false)
        return
      }
      setCurrentStep(3)
      setLoading(false)
    } else if (currentStep === 3) {
      if (!paymentMethod) {
        setError('Harap pilih metode pembayaran')
        setLoading(false)
        return
      }
      
      // Simulate API call
      setTimeout(() => {
        setSubmitted(true)
        setLoading(false)
      }, 1500)
    }
  }

  const applyPromo = () => {
    if (promoCode.toLowerCase() === 'welcome20') {
      setPromoDiscount(20000)
      setShowPromoApplied(true)
    } else {
      setError('Kode promo tidak valid')
    }
  }

  const getMinDate = () => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  }

  const getMaxDate = () => {
    const maxDate = new Date()
    maxDate.setDate(maxDate.getDate() + 14)
    return maxDate.toISOString().split('T')[0]
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-green-500/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <Header />

        <div className="relative z-10 max-w-2xl mx-auto px-6 pt-24 pb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>

          <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-8 text-center">
            {/* Success Animation */}
            <div className="relative mb-8">
              <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto animate-pulse">
                <div className="w-20 h-20 bg-green-500/30 rounded-full flex items-center justify-center">
                  <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-400 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-10 h-10 text-white" />
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-32 h-32 border-4 border-green-500/30 rounded-full animate-ping" />
              </div>
            </div>

            <h2 className="text-3xl font-bold text-white mb-2">Pick-up Berhasil Dijadwalkan!</h2>
            <p className="text-slate-400 mb-6">
              Tim kurir akan segera menghubungi Anda untuk konfirmasi
            </p>

            {/* Booking Details */}
            <div className="bg-white/5 rounded-xl p-6 text-left mb-6">
              <h3 className="text-white font-semibold mb-4">Detail Pick-up</h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-xs text-slate-400">Tanggal & Waktu</p>
                    <p className="text-white text-sm">{pickupDate} • {timeSlots.find(t => t.id === pickupTime)?.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-xs text-slate-400">Alamat Pick-up</p>
                    <p className="text-white text-sm">{address} {addressDetail}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Package className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-xs text-slate-400">Jumlah Paket</p>
                    <p className="text-white text-sm">{packageCount} paket • {packageType}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <DollarSign className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-xs text-slate-400">Estimasi Biaya</p>
                    <p className="text-white text-sm font-semibold">Rp {estimatedCost.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Booking ID */}
              <div className="mt-4 pt-4 border-t border-white/10">
                <p className="text-xs text-slate-400">ID Pick-up</p>
                <p className="text-lg font-mono text-white">PKP-{Math.random().toString(36).substring(2, 10).toUpperCase()}</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/"
                className="px-6 py-3 bg-white/5 border border-white/20 text-white rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <Home className="w-4 h-4" />
                Kembali ke Beranda
              </Link>
              <Link
                href="/tracking"
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Truck className="w-4 h-4" />
                Lacak Paket
              </Link>
              <button
                onClick={() => window.print()}
                className="px-6 py-3 bg-white/5 border border-white/20 text-white rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4" />
                Cetak Detail
              </button>
            </div>

            {/* Share Options */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <p className="text-xs text-slate-400 mb-3">Bagikan detail pick-up</p>
              <div className="flex justify-center gap-2">
                {['WhatsApp', 'Email', 'SMS'].map((item) => (
                  <button key={item} className="px-3 py-2 bg-white/5 rounded-lg text-xs text-white hover:bg-white/10 transition-colors">
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-blue-600/5 to-cyan-600/5 rounded-full blur-3xl" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <Header />

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button & Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-slate-300 hover:text-white transition-all border border-white/10"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Kembali ke Beranda
          </Link>
          
          <nav className="flex items-center gap-2 text-sm">
            <Link href="/" className="text-slate-400 hover:text-white transition-colors">Beranda</Link>
            <ChevronRight className="w-4 h-4 text-slate-600" />
            <span className="text-white">Jadwal Pick-up</span>
          </nav>
        </div>

        {/* Hero Section */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-400 p-8 lg:p-12">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                <Truck className="w-4 h-4" />
                Pick-up Gratis • 24/7
              </div>
              
              <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">
                Jadwal{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-blue-100">
                  Pick-up
                </span>
              </h1>
              
              <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                Jadwalkan pengambilan paket di lokasi Anda dengan mudah. 
                Kurir kami akan segera datang sesuai jadwal yang Anda pilih.
              </p>

              <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Gratis pick-up</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Konfirmasi instan</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Lacak kurir</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Layanan Pick-up
                </h3>
                <div className="space-y-3">
                  {[
                    'Bebas biaya pick-up untuk semua area',
                    'Konfirmasi maksimal 30 menit',
                    'Kurir tiba sesuai jadwal atau garansi',
                    'Tracking real-time kurir',
                    'Notifikasi status via WhatsApp'
                  ].map((item, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-300 mt-0.5 flex-shrink-0" />
                      <span className="text-white text-sm">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center flex-1">
                <div className="relative">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    currentStep >= step
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                      : 'bg-white/5 text-slate-400'
                  }`}>
                    {currentStep > step ? <CheckCircle className="w-5 h-5" /> : step}
                  </div>
                </div>
                {step < 3 && (
                  <div className={`flex-1 h-1 mx-2 rounded ${
                    currentStep > step ? 'bg-gradient-to-r from-blue-500 to-cyan-400' : 'bg-white/10'
                  }`} />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 px-2">
            <span className="text-xs text-slate-400">Informasi Pick-up</span>
            <span className="text-xs text-slate-400">Detail Paket</span>
            <span className="text-xs text-slate-400">Pembayaran</span>
          </div>
        </div>

        {/* Main Form */}
        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Form Fields */}
          <div className="lg:col-span-2 space-y-6">
            {/* Step 1: Pickup Information */}
            {currentStep === 1 && (
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                  <Truck className="w-5 h-5 text-blue-400" />
                  Informasi Pick-up
                </h2>
                
                <div className="space-y-4">
                  {/* Saved Addresses */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-slate-400">Alamat Tersimpan</label>
                      <button
                        type="button"
                        onClick={() => setShowSavedAddresses(!showSavedAddresses)}
                        className="text-xs text-blue-400 hover:text-blue-300"
                      >
                        {showSavedAddresses ? 'Sembunyikan' : 'Lihat Semua'}
                      </button>
                    </div>
                    
                    {showSavedAddresses && (
                      <div className="grid grid-cols-2 gap-2 mb-4">
                        {savedAddresses.map((addr) => (
                          <button
                            key={addr.id}
                            type="button"
                            onClick={() => handleAddressSelect(addr)}
                            className={`p-3 rounded-xl border text-left transition-all ${
                              selectedAddress?.id === addr.id
                                ? 'border-blue-400 bg-blue-400/10'
                                : 'border-white/10 bg-white/5 hover:border-white/20'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              {addr.name === 'Rumah' ? (
                                <Home className="w-4 h-4 text-blue-400" />
                              ) : addr.name === 'Kantor' ? (
                                <Building className="w-4 h-4 text-blue-400" />
                              ) : (
                                <MapPin className="w-4 h-4 text-blue-400" />
                              )}
                              <span className="text-white text-sm font-medium">{addr.name}</span>
                            </div>
                            <p className="text-xs text-slate-400 truncate">{addr.address}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Use Current Location */}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={getCurrentLocation}
                      disabled={locationLoading}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white hover:bg-white/10 transition-colors disabled:opacity-50"
                    >
                      {locationLoading ? (
                        <Loader className="w-5 h-5 animate-spin" />
                      ) : (
                        <Navigation className="w-5 h-5 text-blue-400" />
                      )}
                      <span>Gunakan Lokasi Saat Ini</span>
                    </button>
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">
                      Alamat Lengkap <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 w-5 h-5 text-slate-400" />
                      <textarea
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Jl. example No. 123, RT/RW, Kelurahan, Kecamatan, Kota, Provinsi"
                        required
                        rows={3}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400/50"
                      />
                    </div>
                  </div>

                  {/* Address Detail */}
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Detail Alamat (Opsional)</label>
                    <input
                      type="text"
                      value={addressDetail}
                      onChange={(e) => setAddressDetail(e.target.value)}
                      placeholder="Blok, nomor rumah, patokan, dll"
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400/50"
                    />
                  </div>

                  {/* Date & Time Grid */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Tanggal Pick-up <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="date"
                          value={pickupDate}
                          onChange={(e) => setPickupDate(e.target.value)}
                          min={getMinDate()}
                          max={getMaxDate()}
                          required
                          className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Waktu Pick-up <span className="text-red-400">*</span>
                      </label>
                      <select
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        required
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-blue-400/50"
                      >
                        <option value="" className="bg-slate-800">Pilih waktu</option>
                        {timeSlots.map((slot) => (
                          <option 
                            key={slot.id} 
                            value={slot.id} 
                            disabled={!slot.available}
                            className="bg-slate-800"
                          >
                            {slot.name} {slot.price > 0 ? `(+Rp ${slot.price.toLocaleString()})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Nomor Telepon <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="08123456789"
                          required
                          className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400/50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm text-slate-400 mb-2">Nomor Alternatif</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="tel"
                          value={alternatePhone}
                          onChange={(e) => setAlternatePhone(e.target.value)}
                          placeholder="Opsional"
                          className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400/50"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="email@example.com"
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400/50"
                      />
                    </div>
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Catatan untuk Kurir (Opsional)</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: Pintu gerbang sebelah kiri, bel masuk, dll"
                      rows={2}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400/50"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Package Details */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                  <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-purple-400" />
                    Detail Paket
                  </h2>
                  
                  <div className="space-y-4">
                    {/* Package Type */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Tipe Paket <span className="text-red-400">*</span>
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {packageTypes.map((type) => {
                          const Icon = type.icon
                          return (
                            <button
                              key={type.id}
                              type="button"
                              onClick={() => setPackageType(type.id)}
                              className={`p-3 rounded-xl border text-center transition-all ${
                                packageType === type.id
                                  ? 'border-purple-400 bg-purple-400/10'
                                  : 'border-white/10 bg-white/5 hover:border-white/20'
                              }`}
                            >
                              <Icon className={`w-5 h-5 mx-auto mb-1 ${
                                packageType === type.id ? 'text-purple-400' : 'text-slate-400'
                              }`} />
                              <span className={`text-xs ${
                                packageType === type.id ? 'text-white' : 'text-slate-400'
                              }`}>
                                {type.name}
                              </span>
                              <p className="text-[10px] text-slate-500 mt-1">{type.weight}</p>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Package Count */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Jumlah Paket <span className="text-red-400">*</span>
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPackageCount(Math.max(1, parseInt(packageCount) - 1).toString())}
                          className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                        >
                          <Minus className="w-4 h-4 text-slate-400" />
                        </button>
                        <input
                          type="number"
                          value={packageCount}
                          onChange={(e) => setPackageCount(e.target.value)}
                          min="1"
                          required
                          className="flex-1 text-center px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-purple-400/50"
                        />
                        <button
                          type="button"
                          onClick={() => setPackageCount((parseInt(packageCount) + 1).toString())}
                          className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center hover:bg-white/10 transition-colors"
                        >
                          <Plus className="w-4 h-4 text-slate-400" />
                        </button>
                      </div>
                    </div>

                    {/* Weight & Dimensions */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">
                          Total Berat (kg) <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                          <Weight className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                          <input
                            type="number"
                            value={packageWeight}
                            onChange={(e) => setPackageWeight(e.target.value)}
                            placeholder="Contoh: 5"
                            required
                            min="0.1"
                            step="0.1"
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-400/50"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Dimensi (PxLxT cm)</label>
                        <div className="relative">
                          <Ruler className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                          <input
                            type="text"
                            value={packageDimension}
                            onChange={(e) => setPackageDimension(e.target.value)}
                            placeholder="30x30x30"
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-400/50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Package Value */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Nilai Paket (Opsional)
                      </label>
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                        <input
                          type="number"
                          value={packageValue}
                          onChange={(e) => setPackageValue(e.target.value)}
                          placeholder="Contoh: 500000"
                          className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-purple-400/50"
                        />
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        Untuk keperluan asuransi jika diperlukan
                      </p>
                    </div>

                    {/* Additional Services */}
                    <div>
                      <label className="block text-sm text-slate-400 mb-2">
                        Layanan Tambahan
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {additionalServices.map((service) => {
                          const Icon = service.icon
                          return (
                            <label
                              key={service.id}
                              className={`flex items-start gap-2 p-3 rounded-xl border cursor-pointer transition-all ${
                                selectedServices.includes(service.id)
                                  ? 'border-blue-400 bg-blue-400/10'
                                  : 'border-white/10 bg-white/5 hover:border-white/20'
                              }`}
                            >
                              <input
                                type="checkbox"
                                className="hidden"
                                checked={selectedServices.includes(service.id)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedServices([...selectedServices, service.id])
                                  } else {
                                    setSelectedServices(selectedServices.filter(s => s !== service.id))
                                  }
                                }}
                              />
                              <Icon className={`w-4 h-4 mt-0.5 ${
                                selectedServices.includes(service.id) ? 'text-blue-400' : 'text-slate-400'
                              }`} />
                              <div>
                                <p className="text-xs text-white">{service.name}</p>
                                <p className="text-[10px] text-slate-500">{service.price}</p>
                              </div>
                            </label>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Package Photo Upload */}
                <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                  <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                    <Camera className="w-5 h-5 text-blue-400" />
                    Foto Paket (Opsional)
                  </h3>
                  <div className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center">
                    <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm text-white mb-1">Upload foto paket</p>
                    <p className="text-xs text-slate-500 mb-3">PNG, JPG maks 5MB</p>
                    <button type="button" className="px-4 py-2 bg-white/5 rounded-lg text-xs text-white hover:bg-white/10 transition-colors">
                      Pilih File
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Payment */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                  <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-green-400" />
                    Metode Pembayaran
                  </h2>
                  
                  <div className="space-y-3">
                    {paymentMethods.map((method) => {
                      const Icon = method.icon
                      return (
                        <label
                          key={method.id}
                          className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-all ${
                            paymentMethod === method.id
                              ? 'border-green-400 bg-green-400/10'
                              : 'border-white/10 bg-white/5 hover:border-white/20'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payment"
                            className="hidden"
                            checked={paymentMethod === method.id}
                            onChange={() => setPaymentMethod(method.id)}
                          />
                          <Icon className={`w-5 h-5 ${
                            paymentMethod === method.id ? 'text-green-400' : 'text-slate-400'
                          }`} />
                          <div className="flex-1">
                            <p className="text-sm text-white">{method.name}</p>
                            <div className="flex flex-wrap gap-2 mt-1">
                              {method.balance && (
                                <span className="text-xs text-green-400">{method.balance}</span>
                              )}
                              {method.fee && (
                                <span className="text-xs text-yellow-400">{method.fee}</span>
                              )}
                              {method.promo && (
                                <span className="text-xs text-blue-400">{method.promo}</span>
                              )}
                              {method.discount && (
                                <span className="text-xs text-purple-400">{method.discount}</span>
                              )}
                            </div>
                          </div>
                          {paymentMethod === method.id && (
                            <CheckCircle className="w-5 h-5 text-green-400" />
                          )}
                        </label>
                      )
                    })}
                  </div>

                  {/* Promo Code */}
                  <div className="mt-6 pt-6 border-t border-white/10">
                    <label className="block text-sm text-slate-400 mb-2">
                      Kode Promo
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Masukkan kode promo"
                        className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-400/50"
                      />
                      <button
                        type="button"
                        onClick={applyPromo}
                        className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-400 text-white rounded-xl hover:shadow-lg transition-all"
                      >
                        Apply
                      </button>
                    </div>
                    {showPromoApplied && (
                      <div className="mt-2 flex items-center gap-2 text-xs text-green-400">
                        <CheckCircle className="w-4 h-4" />
                        Promo berhasil diterapkan! Diskon Rp 20.000
                      </div>
                    )}
                  </div>
                </div>

                {/* Insurance Toggle */}
                <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Shield className="w-5 h-5 text-blue-400" />
                      <div>
                        <h3 className="text-white font-medium">Asuransi Pengiriman</h3>
                        <p className="text-xs text-slate-400">Lindungi paket Anda dengan asuransi</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInsurance(!insurance)}
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        insurance ? 'bg-blue-500' : 'bg-white/20'
                      }`}
                    >
                      <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                        insurance ? 'translate-x-6' : ''
                      }`} />
                    </button>
                  </div>
                  {insurance && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <p className="text-sm text-slate-400">
                        Premi: <span className="text-white font-semibold">Rp {(parseInt(packageValue || '0') * 0.005).toLocaleString()}</span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Perlindungan hingga Rp {packageValue ? parseInt(packageValue).toLocaleString() : '0'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                <p className="text-sm text-red-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  {error}
                </p>
              </div>
            )}
          </div>

          {/* Right Column - Summary */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6 sticky top-24">
              <h3 className="text-white font-semibold mb-4">Ringkasan</h3>
              
              <div className="space-y-3 mb-4">
                {pickupDate && (
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-300">{pickupDate}</span>
                  </div>
                )}
                {pickupTime && (
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-300">{timeSlots.find(t => t.id === pickupTime)?.name}</span>
                  </div>
                )}
                {address && (
                  <div className="flex items-start gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                    <span className="text-slate-300">{address}</span>
                  </div>
                )}
                {packageCount && (
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="w-4 h-4 text-slate-400" />
                    <span className="text-slate-300">{packageCount} paket</span>
                  </div>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="border-t border-white/10 pt-4">
                <div className="space-y-2 mb-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Biaya Dasar</span>
                    <span className="text-white">Rp 15.000</span>
                  </div>
                  {packageWeight && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Berat ({packageWeight} kg)</span>
                      <span className="text-white">Rp {(parseInt(packageWeight) * 2000).toLocaleString()}</span>
                    </div>
                  )}
                  {selectedServices.includes('priority') && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Prioritas</span>
                      <span className="text-white">Rp 15.000</span>
                    </div>
                  )}
                  {selectedServices.includes('packaging') && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Packaging Khusus</span>
                      <span className="text-white">Rp 10.000</span>
                    </div>
                  )}
                  {insurance && (
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-400">Asuransi</span>
                      <span className="text-white">Rp {(parseInt(packageValue || '0') * 0.005).toLocaleString()}</span>
                    </div>
                  )}
                  {promoDiscount > 0 && (
                    <div className="flex justify-between text-sm text-green-400">
                      <span>Diskon Promo</span>
                      <span>- Rp {promoDiscount.toLocaleString()}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/10 pt-3">
                  <div className="flex justify-between font-semibold">
                    <span className="text-white">Total</span>
                    <span className="text-xl text-white">
                      Rp {(estimatedCost - promoDiscount).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    Sudah termasuk pajak
                  </p>
                </div>
              </div>

              {/* Navigation Buttons */}
              <div className="mt-6 space-y-3">
                {currentStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setCurrentStep(currentStep - 1)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Sebelumnya
                  </button>
                )}
                
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-4 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Memproses...
                    </>
                  ) : currentStep === 3 ? (
                    'Konfirmasi & Bayar'
                  ) : (
                    'Lanjutkan'
                  )}
                </button>
              </div>

              {/* Security Badge */}
              <div className="mt-4 pt-4 border-t border-white/10 text-center">
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
                  <Shield className="w-4 h-4" />
                  <span>Data Anda aman dan terenkripsi</span>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Terms Agreement */}
        <p className="text-center text-slate-500 text-sm mt-6">
          Dengan menjadwalkan pick-up, Anda setuju dengan{' '}
          <Link href="/terms" className="text-blue-400 hover:underline">Syarat & Ketentuan</Link>
          {' '}dan{' '}
          <Link href="/privacy" className="text-blue-400 hover:underline">Kebijakan Privasi</Link>
        </p>
      </div>

      <Footer />
    </div>
  )
}