'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  MapPin, 
  Package, 
  Truck, 
  Scale, 
  Calculator, 
  CheckCircle, 
  Clock, 
  Zap,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  Weight,
  Ruler,
  Box,
  Home,
  Building,
  ShoppingBag,
  Briefcase,
  Users,
  Globe,
  Shield,
  TrendingUp,
  Award,
  ThumbsUp,
  Star,
  Info,
  AlertCircle,
  HelpCircle,
  MessageCircle,
  Headphones,
  Mail,
  Phone,
  Calendar,
  Timer,
  Percent,
  CreditCard,
  Wallet,
  Ban,
  XCircle,
  Loader,
  RefreshCw,
  Search,
  Filter,
  Map as MapIcon,
  Navigation,
  Compass,
  Layers,
  Grid,
  List,
  Download,
  Printer,
  Share2,
  Bookmark,
  Save
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'

export default function CekTarifPage() {
  // Form State
  const [origin, setOrigin] = useState('')
  const [originCity, setOriginCity] = useState('')
  const [destination, setDestination] = useState('')
  const [destCity, setDestCity] = useState('')
  const [weight, setWeight] = useState('1')
  const [length, setLength] = useState('')
  const [width, setWidth] = useState('')
  const [height, setHeight] = useState('')
  const [service, setService] = useState('all')
  const [packageType, setPackageType] = useState('document')
  const [insurance, setInsurance] = useState(false)
  const [packageValue, setPackageValue] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showVolumeWeight, setShowVolumeWeight] = useState(false)
  const [viewMode, setViewMode] = useState('grid') // grid or list
  const [sortBy, setSortBy] = useState('price') // price, time, name
  const [selectedCityOrigin, setSelectedCityOrigin] = useState<any>(null)
  const [selectedCityDest, setSelectedCityDest] = useState<any>(null)
  const [showCitySelector, setShowCitySelector] = useState<'origin' | 'dest' | null>(null)
  const [recentSearches, setRecentSearches] = useState<any[]>([])

  const services = [
    { 
      id: 'same-day', 
      name: 'Same Day', 
      multiplier: 2.5, 
      description: 'Hari yang sama', 
      icon: Zap,
      color: 'from-green-500 to-emerald-400',
      bgColor: 'bg-green-500/20',
      iconColor: 'text-green-400',
      minWeight: 0.5,
      maxWeight: 20,
      cities: ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Makassar'],
      features: ['Pick-up hari ini', 'Sampai hari ini', 'Tracking real-time']
    },
    { 
      id: 'express', 
      name: 'Express', 
      multiplier: 1.8, 
      description: '1-2 hari', 
      icon: Truck,
      color: 'from-blue-500 to-cyan-400',
      bgColor: 'bg-blue-500/20',
      iconColor: 'text-blue-400',
      minWeight: 0.5,
      maxWeight: 30,
      cities: ['Semua kota besar'],
      features: ['Prioritas handling', 'Tracking per 2 jam', 'Garansi waktu']
    },
    { 
      id: 'regular', 
      name: 'Regular', 
      multiplier: 1, 
      description: '2-3 hari', 
      icon: Clock,
      color: 'from-purple-500 to-pink-400',
      bgColor: 'bg-purple-500/20',
      iconColor: 'text-purple-400',
      minWeight: 0.5,
      maxWeight: 50,
      cities: ['Semua kota'],
      features: ['Ekonomis', 'Tracking per 6 jam', 'Asuransi dasar']
    },
    { 
      id: 'economy', 
      name: 'Economy', 
      multiplier: 0.7, 
      description: '3-5 hari', 
      icon: Package,
      color: 'from-yellow-500 to-orange-400',
      bgColor: 'bg-yellow-500/20',
      iconColor: 'text-yellow-400',
      minWeight: 1,
      maxWeight: 100,
      cities: ['Semua kota'],
      features: ['Paling hemat', 'Tracking per 24 jam', 'Untuk barang non-urgent']
    },
    { 
      id: 'cargo', 
      name: 'Cargo', 
      multiplier: 0.5, 
      description: '5-7 hari', 
      icon: Briefcase,
      color: 'from-red-500 to-orange-400',
      bgColor: 'bg-red-500/20',
      iconColor: 'text-red-400',
      minWeight: 10,
      maxWeight: 1000,
      cities: ['Semua kota'],
      features: ['Untuk barang berat', 'Door to door', 'Container tersedia']
    }
  ]

  const packageTypes = [
    { id: 'document', name: 'Dokumen', icon: Box, factor: 1, description: 'Kertas, surat, dokumen' },
    { id: 'small', name: 'Paket Kecil', icon: Package, factor: 1.2, description: 'Barang elektronik, pakaian' },
    { id: 'medium', name: 'Paket Sedang', icon: Box, factor: 1.5, description: 'Sepatu, tas, buku' },
    { id: 'large', name: 'Paket Besar', icon: Briefcase, factor: 2, description: 'Furniture, koper' },
    { id: 'fragile', name: 'Barang Pecah Belah', icon: AlertCircle, factor: 2.5, description: 'Kaca, keramik, elektronik' },
    { id: 'food', name: 'Makanan', icon: Package, factor: 1.3, description: 'Makanan kering & basah' }
  ]

  const cities = [
    { id: 1, name: 'Jakarta', province: 'DKI Jakarta', zone: 1, baseRate: 10000 },
    { id: 2, name: 'Bandung', province: 'Jawa Barat', zone: 1, baseRate: 12000 },
    { id: 3, name: 'Surabaya', province: 'Jawa Timur', zone: 1, baseRate: 12000 },
    { id: 4, name: 'Semarang', province: 'Jawa Tengah', zone: 1, baseRate: 11000 },
    { id: 5, name: 'Yogyakarta', province: 'DI Yogyakarta', zone: 1, baseRate: 11000 },
    { id: 6, name: 'Medan', province: 'Sumatera Utara', zone: 2, baseRate: 18000 },
    { id: 7, name: 'Palembang', province: 'Sumatera Selatan', zone: 2, baseRate: 17000 },
    { id: 8, name: 'Pekanbaru', province: 'Riau', zone: 2, baseRate: 19000 },
    { id: 9, name: 'Banjarmasin', province: 'Kalimantan Selatan', zone: 3, baseRate: 22000 },
    { id: 10, name: 'Balikpapan', province: 'Kalimantan Timur', zone: 3, baseRate: 23000 },
    { id: 11, name: 'Makassar', province: 'Sulawesi Selatan', zone: 3, baseRate: 24000 },
    { id: 12, name: 'Manado', province: 'Sulawesi Utara', zone: 3, baseRate: 25000 },
    { id: 13, name: 'Denpasar', province: 'Bali', zone: 2, baseRate: 16000 },
    { id: 14, name: 'Mataram', province: 'NTB', zone: 3, baseRate: 22000 },
    { id: 15, name: 'Kupang', province: 'NTT', zone: 4, baseRate: 28000 },
    { id: 16, name: 'Jayapura', province: 'Papua', zone: 4, baseRate: 35000 }
  ]

  const baseRates: { [key: string]: number } = {
    'same-day': 25000,
    'express': 15000,
    'regular': 10000,
    'economy': 7000,
    'cargo': 5000
  }

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem('recentSearches')
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  const calculateVolumeWeight = () => {
    if (length && width && height) {
      const l = parseFloat(length)
      const w = parseFloat(width)
      const h = parseFloat(height)
      return (l * w * h) / 6000 // Volume weight formula
    }
    return 0
  }

  const getEffectiveWeight = () => {
    const actualWeight = parseFloat(weight) || 0
    const volumeWeight = calculateVolumeWeight()
    return Math.max(actualWeight, volumeWeight)
  }

  const calculateRate = () => {
    setLoading(true)
    setError('')

    try {
      if (!originCity || !destCity) {
        setError('Pilih kota asal dan tujuan')
        setLoading(false)
        return
      }

      const weightNum = getEffectiveWeight()
      const selectedPackage = packageTypes.find(p => p.id === packageType)
      
      if (!selectedPackage) {
        setLoading(false)
        return
      }

      // Get zone rates
      const originCityData = cities.find(c => c.name === originCity)
      const destCityData = cities.find(c => c.name === destCity)
      
      if (!originCityData || !destCityData) {
        setLoading(false)
        return
      }

      const zoneDiff = Math.abs(originCityData.zone - destCityData.zone) + 1
      const baseZoneRate = (originCityData.baseRate + destCityData.baseRate) / 2

      const results = services
        .filter(s => service === 'all' || s.id === service)
        .filter(s => weightNum >= s.minWeight && weightNum <= s.maxWeight)
        .map(s => {
          const baseRate = baseRates[s.id]
          const weightCost = Math.max(weightNum - 1, 0) * 3000 * zoneDiff
          const zoneCost = baseZoneRate * zoneDiff
          const packageFactor = selectedPackage.factor
          const subtotal = (baseRate + weightCost + zoneCost) * s.multiplier * packageFactor
          
          let insuranceCost = 0
          if (insurance && packageValue) {
            insuranceCost = parseFloat(packageValue) * 0.005
          }

          const total = subtotal + insuranceCost

          return {
            service: s,
            weight: weightNum,
            actualWeight: parseFloat(weight) || 0,
            volumeWeight: calculateVolumeWeight(),
            baseRate,
            weightCost,
            zoneCost,
            packageFactor,
            insuranceCost,
            subtotal,
            total: Math.round(total),
            estimatedDays: s.description,
            features: s.features,
            available: true
          }
        })
        .sort((a, b) => {
          if (sortBy === 'price') return a.total - b.total
          if (sortBy === 'time') return a.service.multiplier - b.service.multiplier
          return 0
        })

      setResult(results)

      // Save to recent searches
      const newSearch = {
        id: Date.now(),
        origin: originCity,
        destination: destCity,
        weight: weightNum,
        date: new Date().toISOString()
      }
      const updatedSearches = [newSearch, ...recentSearches.slice(0, 4)]
      setRecentSearches(updatedSearches)
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches))

      setLoading(false)
    } catch (err) {
      setError('Terjadi kesalahan, silakan coba lagi')
      setLoading(false)
    }
  }

  const handleCitySelect = (city: any, type: 'origin' | 'dest') => {
    if (type === 'origin') {
      setSelectedCityOrigin(city)
      setOriginCity(city.name)
      setOrigin(`${city.name}, ${city.province}`)
    } else {
      setSelectedCityDest(city)
      setDestCity(city.name)
      setDestination(`${city.name}, ${city.province}`)
    }
    setShowCitySelector(null)
  }

  const useRecentSearch = (search: any) => {
    setOriginCity(search.origin)
    setDestCity(search.destination)
    setWeight(search.weight.toString())
    setOrigin(`${search.origin}, ${cities.find(c => c.name === search.origin)?.province}`)
    setDestination(`${search.destination}, ${cities.find(c => c.name === search.destination)?.province}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Premium Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-80 h-80 bg-green-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-cyan-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-green-600/5 to-cyan-600/5 rounded-full blur-3xl" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      <Header />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
            <span className="text-white">Cek Tarif</span>
          </nav>
        </div>

        {/* Hero Section */}
        <div className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-green-600 via-green-500 to-cyan-400 p-8 lg:p-12">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                <Calculator className="w-4 h-4" />
                Kalkulator Tarif Real-time
              </div>
              
              <h1 className="text-3xl lg:text-5xl font-bold text-white mb-4">
                Cek Tarif{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-green-100">
                  Pengiriman
                </span>
              </h1>
              
              <p className="text-white/90 text-lg max-w-2xl mx-auto lg:mx-0">
                Hitung estimasi biaya pengiriman dengan akurat. Bandingkan tarif dari 
                berbagai layanan dan pilih yang paling sesuai dengan kebutuhan Anda.
              </p>

              <div className="flex flex-wrap gap-3 mt-6 justify-center lg:justify-start">
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Akurat</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Real-time</span>
                </div>
                <div className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                  <CheckCircle className="w-4 h-4 text-white" />
                  <span className="text-white text-sm">Bandingkan</span>
                </div>
              </div>
            </div>
            
            <div className="flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5" />
                  Fitur Kalkulator
                </h3>
                <div className="space-y-3">
                  {[
                    'Perhitungan berat volume',
                    'Faktor jenis paket',
                    'Zona pengiriman',
                    'Layanan tambahan',
                    'Bandingkan semua layanan'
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

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Form */}
          <div className="lg:col-span-1 space-y-6">
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  Pencarian Terakhir
                </h3>
                <div className="space-y-2">
                  {recentSearches.map((search) => (
                    <button
                      key={search.id}
                      onClick={() => useRecentSearch(search)}
                      className="w-full flex items-center gap-3 p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-left"
                    >
                      <RefreshCw className="w-4 h-4 text-slate-400" />
                      <div>
                        <p className="text-sm text-white">{search.origin} → {search.destination}</p>
                        <p className="text-xs text-slate-500">{search.weight} kg • {new Date(search.date).toLocaleDateString('id-ID')}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Form Card */}
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
              <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
                <Calculator className="w-5 h-5 text-green-400" />
                Detail Pengiriman
              </h2>
              
              <div className="space-y-4">
                {/* Origin City */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Kota Asal <span className="text-red-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowCitySelector('origin')}
                    className="w-full flex items-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl text-left hover:bg-white/10 transition-colors"
                  >
                    <MapPin className="w-5 h-5 text-slate-400" />
                    <span className="flex-1 text-white truncate">
                      {origin || 'Pilih kota asal'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>

                {/* Destination City */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Kota Tujuan <span className="text-red-400">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowCitySelector('dest')}
                    className="w-full flex items-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl text-left hover:bg-white/10 transition-colors"
                  >
                    <MapPin className="w-5 h-5 text-slate-400" />
                    <span className="flex-1 text-white truncate">
                      {destination || 'Pilih kota tujuan'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">
                    Berat Aktual (kg) <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <Weight className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                      type="number"
                      value={weight}
                      onChange={(e) => setWeight(e.target.value)}
                      min="0.1"
                      step="0.1"
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-400/50"
                    />
                  </div>
                </div>

                {/* Dimensions Toggle */}
                <button
                  type="button"
                  onClick={() => setShowVolumeWeight(!showVolumeWeight)}
                  className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                >
                  <Ruler className="w-4 h-4" />
                  {showVolumeWeight ? 'Sembunyikan dimensi' : 'Hitung berdasarkan dimensi'}
                </button>

                {/* Dimensions (Conditional) */}
                {showVolumeWeight && (
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-xs text-slate-400 mb-2">Panjang (cm)</label>
                      <input
                        type="number"
                        value={length}
                        onChange={(e) => setLength(e.target.value)}
                        min="1"
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-green-400/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-2">Lebar (cm)</label>
                      <input
                        type="number"
                        value={width}
                        onChange={(e) => setWidth(e.target.value)}
                        min="1"
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-green-400/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-2">Tinggi (cm)</label>
                      <input
                        type="number"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        min="1"
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-green-400/50"
                      />
                    </div>
                  </div>
                )}

                {/* Package Type */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Jenis Paket</label>
                  <select
                    value={packageType}
                    onChange={(e) => setPackageType(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-green-400/50"
                  >
                    {packageTypes.map((type) => (
                      <option key={type.id} value={type.id} className="bg-slate-800">
                        {type.name} - {type.description}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Insurance Toggle */}
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-sm text-white">Asuransi Pengiriman</p>
                      <p className="text-xs text-slate-400">0.5% dari nilai barang</p>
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

                {/* Package Value (Conditional) */}
                {insurance && (
                  <div>
                    <label className="block text-sm text-slate-400 mb-2">Nilai Barang (Rp)</label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                      <input
                        type="number"
                        value={packageValue}
                        onChange={(e) => setPackageValue(e.target.value)}
                        placeholder="Contoh: 500000"
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-400/50"
                      />
                    </div>
                  </div>
                )}

                {/* Service Filter */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Tampilkan Layanan</label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-green-400/50"
                  >
                    <option value="all" className="bg-slate-800">Semua Layanan</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id} className="bg-slate-800">
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Calculate Button */}
                <button
                  onClick={calculateRate}
                  disabled={loading || !originCity || !destCity}
                  className="w-full py-3 bg-gradient-to-r from-green-500 to-cyan-400 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-green-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Menghitung...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-4 h-4" />
                      Hitung Tarif
                    </>
                  )}
                </button>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3">
                    <p className="text-sm text-red-400 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" />
                      {error}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/5 rounded-2xl border border-blue-500/20 p-6">
              <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                <Info className="w-5 h-5 text-blue-400" />
                Informasi Penting
              </h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                  Tarif dapat berbeda berdasarkan zona pengiriman
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                  Berat volume = (P x L x T) / 6000
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                  Biaya asuransi 0.5% dari nilai barang
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400 mt-0.5" />
                  Harga belum termasuk packing dan biaya tambahan
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2">
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
              {/* Results Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-white">
                  Hasil Perhitungan
                  {result && <span className="text-sm font-normal text-slate-400 ml-2">({result.length} layanan)</span>}
                </h2>
                
                <div className="flex items-center gap-2">
                  {/* Sort Options */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-green-400/50"
                  >
                    <option value="price" className="bg-slate-800">Urut: Harga</option>
                    <option value="time" className="bg-slate-800">Urut: Waktu</option>
                  </select>

                  {/* View Mode */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'grid' ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <Grid className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === 'list' ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {result ? (
                viewMode === 'grid' ? (
                  // Grid View
                  <div className="grid md:grid-cols-2 gap-4">
                    {result.map((item: any, index: number) => {
                      const service = item.service
                      return (
                        <div
                          key={service.id}
                          className="group bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-all border border-white/5 hover:border-green-500/20"
                        >
                          <div className="flex items-start justify-between mb-3">
                            <div className={`p-2 ${service.bgColor} rounded-lg`}>
                              <service.icon className={`w-5 h-5 ${service.iconColor}`} />
                            </div>
                            <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                              {service.name}
                            </span>
                          </div>

                          <h3 className="text-white font-semibold mb-2">{service.name}</h3>
                          <p className="text-xs text-slate-400 mb-3">{service.description}</p>

                          <div className="space-y-1 mb-3">
                            <div className="flex justify-between text-xs">
                              <span className="text-slate-500">Berat hitung</span>
                              <span className="text-white">{item.weight.toFixed(2)} kg</span>
                            </div>
                            {item.volumeWeight > item.actualWeight && (
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Berat volume</span>
                                <span className="text-yellow-400">{item.volumeWeight.toFixed(2)} kg</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-end justify-between pt-3 border-t border-white/10">
                            <div>
                              <p className="text-xs text-slate-400">Estimasi</p>
                              <p className="text-sm text-white">{item.estimatedDays}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-slate-400">Total</p>
                              <p className="text-xl font-bold text-green-400">
                                Rp {item.total.toLocaleString('id-ID')}
                              </p>
                            </div>
                          </div>

                          <button className="w-full mt-3 px-3 py-2 bg-gradient-to-r from-green-500 to-cyan-400 text-white text-sm rounded-lg hover:shadow-lg transition-all opacity-0 group-hover:opacity-100">
                            Pilih Layanan
                          </button>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  // List View
                  <div className="space-y-3">
                    {result.map((item: any, index: number) => {
                      const service = item.service
                      return (
                        <div
                          key={service.id}
                          className="flex items-center gap-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-all group"
                        >
                          <div className={`p-2 ${service.bgColor} rounded-lg`}>
                            <service.icon className={`w-5 h-5 ${service.iconColor}`} />
                          </div>
                          
                          <div className="flex-1 grid grid-cols-4 gap-4">
                            <div>
                              <p className="text-white font-medium">{service.name}</p>
                              <p className="text-xs text-slate-400">{service.description}</p>
                            </div>
                            
                            <div>
                              <p className="text-xs text-slate-400">Berat</p>
                              <p className="text-sm text-white">{item.weight.toFixed(2)} kg</p>
                            </div>
                            
                            <div>
                              <p className="text-xs text-slate-400">Estimasi</p>
                              <p className="text-sm text-white">{item.estimatedDays}</p>
                            </div>
                            
                            <div className="text-right">
                              <p className="text-xs text-slate-400">Total</p>
                              <p className="text-lg font-bold text-green-400">
                                Rp {item.total.toLocaleString('id-ID')}
                              </p>
                            </div>
                          </div>

                          <button className="px-4 py-2 bg-gradient-to-r from-green-500 to-cyan-400 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                            Pilih
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )
              ) : (
                <div className="text-center py-12">
                  <Calculator className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400 text-lg mb-2">Belum ada hasil</p>
                  <p className="text-sm text-slate-500">
                    Masukkan detail pengiriman dan hitung tarif untuk melihat hasil
                  </p>
                </div>
              )}
            </div>

            {/* Comparison Table */}
            {result && result.length > 1 && (
              <div className="mt-6 bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-purple-400" />
                  Perbandingan Layanan
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left py-3 text-slate-400 font-medium">Layanan</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Estimasi</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Berat Maks</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Tracking</th>
                        <th className="text-right py-3 text-slate-400 font-medium">Harga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.map((item: any, index: number) => (
                        <tr key={index} className="border-b border-white/5">
                          <td className="py-3 text-white">{item.service.name}</td>
                          <td className="py-3 text-slate-300">{item.estimatedDays}</td>
                          <td className="py-3 text-slate-300">{item.service.maxWeight} kg</td>
                          <td className="py-3 text-slate-300">Real-time</td>
                          <td className="py-3 text-green-400 text-right font-semibold">
                            Rp {item.total.toLocaleString('id-ID')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* City Selector Modal */}
        {showCitySelector && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-slate-800 rounded-2xl border border-white/10 w-full max-w-lg max-h-[80vh] overflow-hidden">
              <div className="p-4 border-b border-white/10 flex items-center justify-between">
                <h3 className="text-white font-semibold">
                  Pilih Kota {showCitySelector === 'origin' ? 'Asal' : 'Tujuan'}
                </h3>
                <button
                  onClick={() => setShowCitySelector(null)}
                  className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                >
                  <XCircle className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto max-h-[60vh]">
                <div className="space-y-2">
                  {cities.map((city) => (
                    <button
                      key={city.id}
                      onClick={() => handleCitySelect(city, showCitySelector)}
                      className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-left"
                    >
                      <MapPin className="w-4 h-4 text-blue-400" />
                      <div>
                        <p className="text-white text-sm font-medium">{city.name}</p>
                        <p className="text-xs text-slate-400">{city.province}</p>
                      </div>
                      <div className="ml-auto text-xs text-slate-500">Zone {city.zone}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
            <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            <h3 className="text-white font-medium mb-2">Harga Kompetitif</h3>
            <p className="text-sm text-slate-400">
              Dapatkan harga terbaik dengan membandingkan tarif dari berbagai layanan
            </p>
          </div>
          
          <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
            <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mb-3">
              <Award className="w-5 h-5 text-purple-400" />
            </div>
            <h3 className="text-white font-medium mb-2">Akurat & Terpercaya</h3>
            <p className="text-sm text-slate-400">
              Perhitungan tarif berdasarkan zona, berat volume, dan jenis layanan
            </p>
          </div>
          
          <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
            <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mb-3">
              <ThumbsUp className="w-5 h-5 text-green-400" />
            </div>
            <h3 className="text-white font-medium mb-2">Update Real-time</h3>
            <p className="text-sm text-slate-400">
              Tarif selalu diperbarui mengikuti kebijakan terbaru
            </p>
          </div>
        </div>

        {/* Help Section */}
        <div className="mt-8 bg-gradient-to-r from-green-600 via-green-500 to-cyan-400 rounded-2xl p-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '20px 20px'
          }} />
          
          <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Butuh Bantuan?</h2>
              <p className="text-white/90 max-w-lg">
                Tim customer service kami siap membantu Anda menghitung tarif pengiriman.
              </p>
              
              <div className="flex flex-wrap gap-4 mt-4">
                {[
                  { icon: Headphones, label: 'Live Chat' },
                  { icon: MessageCircle, label: 'WhatsApp' },
                  { icon: Mail, label: 'Email' }
                ].map((item, index) => {
                  const Icon = item.icon
                  return (
                    <div key={index} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                      <Icon className="w-4 h-4 text-white" />
                      <span className="text-white text-sm">{item.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            
            <div className="flex gap-3">
              <Link
                href="/contact"
                className="px-6 py-3 bg-white/20 backdrop-blur-sm rounded-xl text-white font-medium hover:bg-white/30 transition-all border border-white/30"
              >
                Hubungi Kami
              </Link>
              <Link
                href="/pickup"
                className="px-6 py-3 bg-white text-green-600 rounded-xl font-medium hover:bg-white/90 transition-all shadow-lg"
              >
                Jadwalkan Pick-up
              </Link>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}