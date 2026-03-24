'use client'

import { useState, useEffect, useMemo } from 'react'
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
  Save,
  BarChart3,
  PieChart,
  TrendingDown,
  TrendingUp as TrendingUpIcon,
  Sparkles,
  Rocket,
  Gift,
  Tag,
  BadgePercent,
  Star as StarIcon,
  Heart,
  Bell,
  Settings,
  Sliders,
  ToggleLeft,
  ToggleRight,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Maximize2,
  Minimize2,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  BatteryWarning,
  Signal,
  SignalHigh,
  SignalLow,
  SignalMedium,
  Cpu,
  HardDrive,
  Server,
  Cloud,
  Database,
  Shield as ShieldIcon,
  Lock,
  Unlock,
  Key,
  Fingerprint,
  ScanLine,
  ScanBarcode,
  QrCode,
  Camera,
  Video,
  Image,
  FileText,
  FileSpreadsheet,
  FileImage,
  FileVideo,
  FileAudio,
  FileArchive,
  FileCode,
  FileType,
  FileBox,
  FileKey,
  FileLock,
  FileSearch,
  FileHeart,
  FileStack,
  FileCheck as FileCheckIcon,
  FileWarning as FileWarningIcon,
  FileX as FileXIcon,
  FileClock as FileClockIcon,
  FileDigit,
  FileSignature,
  FileSpreadsheet as FileSpreadsheetIcon,
  FileSliders,
  FilePlus,
  FileMinus,
  FileCog,
  FileInput,
  FileOutput,
  FileScan,
  FileSpreadsheet as FileSheets,
  FileStack,
  FileArchive as FileZip,
  FileAudio as FileMusic,
  FileVideo as FileMovie,
  FileImage as FilePhoto,
  FileCode as FileScript,
  FileType as FileDoc,
  FileBox as FileBoxIcon,
  FileKey as FileKeyIcon,
  FileLock as FileLockIcon,
  FileSearch as FileFind,
  FileHeart as FileFavorite,
  FileStack as FileStarred,
  FileCheck as FileVerified,
  FileWarning as FileAlert,
  FileX as FileError,
  FileClock as FileHistory
} from 'lucide-react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { motion, AnimatePresence } from 'framer-motion'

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
  const [viewMode, setViewMode] = useState('grid')
  const [sortBy, setSortBy] = useState('price')
  const [selectedCityOrigin, setSelectedCityOrigin] = useState<any>(null)
  const [selectedCityDest, setSelectedCityDest] = useState<any>(null)
  const [showCitySelector, setShowCitySelector] = useState<'origin' | 'dest' | null>(null)
  const [recentSearches, setRecentSearches] = useState<any[]>([])
  const [favorites, setFavorites] = useState<any[]>([])
  const [showFavorites, setShowFavorites] = useState(false)
  const [searchHistory, setSearchHistory] = useState<any[]>([])
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [notifications, setNotifications] = useState(true)
  const [compareMode, setCompareMode] = useState(false)
  const [selectedServices, setSelectedServices] = useState<string[]>([])
  const [showChart, setShowChart] = useState(false)
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000])
  const [timeFilter, setTimeFilter] = useState<string[]>([])
  const [weightFilter, setWeightFilter] = useState('all')
  const [zoneFilter, setZoneFilter] = useState('all')
  const [showPriceBreakdown, setShowPriceBreakdown] = useState(false)
  const [selectedComparison, setSelectedComparison] = useState<any[]>([])
  const [showShareModal, setShowShareModal] = useState(false)
  const [showPrintModal, setShowPrintModal] = useState(false)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [savedSearches, setSavedSearches] = useState<any[]>([])
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')
  const [notificationType, setNotificationType] = useState<'success' | 'error' | 'info'>('success')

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
      features: ['Pick-up hari ini', 'Sampai hari ini', 'Tracking real-time', 'Garansi tepat waktu'],
      rating: 4.8,
      reviews: 1250,
      discount: 'Diskon 10% untuk pengiriman pertama'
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
      features: ['Prioritas handling', 'Tracking per 2 jam', 'Garansi waktu', 'Asuransi termasuk'],
      rating: 4.7,
      reviews: 3450,
      discount: 'Gratis asuransi'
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
      features: ['Ekonomis', 'Tracking per 6 jam', 'Asuransi dasar', 'COD tersedia'],
      rating: 4.6,
      reviews: 5670,
      discount: 'Gratis pick-up'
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
      features: ['Paling hemat', 'Tracking per 24 jam', 'Untuk barang non-urgent', 'Bulk discount'],
      rating: 4.5,
      reviews: 2340,
      discount: 'Diskon volume'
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
      features: ['Untuk barang berat', 'Door to door', 'Container tersedia', 'Customs clearance'],
      rating: 4.7,
      reviews: 890,
      discount: 'Special rate untuk volume >500kg'
    }
  ]

  const packageTypes = [
    { id: 'document', name: 'Dokumen', icon: Box, factor: 1, description: 'Kertas, surat, dokumen', image: '/icons/document.png' },
    { id: 'small', name: 'Paket Kecil', icon: Package, factor: 1.2, description: 'Barang elektronik, pakaian', image: '/icons/small.png' },
    { id: 'medium', name: 'Paket Sedang', icon: Box, factor: 1.5, description: 'Sepatu, tas, buku', image: '/icons/medium.png' },
    { id: 'large', name: 'Paket Besar', icon: Briefcase, factor: 2, description: 'Furniture, koper', image: '/icons/large.png' },
    { id: 'fragile', name: 'Barang Pecah Belah', icon: AlertCircle, factor: 2.5, description: 'Kaca, keramik, elektronik', image: '/icons/fragile.png' },
    { id: 'food', name: 'Makanan', icon: Package, factor: 1.3, description: 'Makanan kering & basah', image: '/icons/food.png' },
    { id: 'medicine', name: 'Obat-obatan', icon: Heart, factor: 1.4, description: 'Obat dengan suhu khusus', image: '/icons/medicine.png' },
    { id: 'liquid', name: 'Cairan', icon: Droplet, factor: 1.6, description: 'Minuman, bahan cair', image: '/icons/liquid.png' },
    { id: 'electronics', name: 'Elektronik', icon: Cpu, factor: 2.2, description: 'TV, komputer, HP', image: '/icons/electronics.png' }
  ]

  const cities = [
    { id: 1, name: 'Jakarta', province: 'DKI Jakarta', zone: 1, baseRate: 10000, population: '10.5M', code: 'JKT' },
    { id: 2, name: 'Bandung', province: 'Jawa Barat', zone: 1, baseRate: 12000, population: '2.5M', code: 'BDG' },
    { id: 3, name: 'Surabaya', province: 'Jawa Timur', zone: 1, baseRate: 12000, population: '2.8M', code: 'SBY' },
    { id: 4, name: 'Semarang', province: 'Jawa Tengah', zone: 1, baseRate: 11000, population: '1.6M', code: 'SMG' },
    { id: 5, name: 'Yogyakarta', province: 'DI Yogyakarta', zone: 1, baseRate: 11000, population: '0.4M', code: 'JOG' },
    { id: 6, name: 'Medan', province: 'Sumatera Utara', zone: 2, baseRate: 18000, population: '2.2M', code: 'MDN' },
    { id: 7, name: 'Palembang', province: 'Sumatera Selatan', zone: 2, baseRate: 17000, population: '1.7M', code: 'PLM' },
    { id: 8, name: 'Pekanbaru', province: 'Riau', zone: 2, baseRate: 19000, population: '0.9M', code: 'PKU' },
    { id: 9, name: 'Banjarmasin', province: 'Kalimantan Selatan', zone: 3, baseRate: 22000, population: '0.7M', code: 'BJM' },
    { id: 10, name: 'Balikpapan', province: 'Kalimantan Timur', zone: 3, baseRate: 23000, population: '0.6M', code: 'BPN' },
    { id: 11, name: 'Makassar', province: 'Sulawesi Selatan', zone: 3, baseRate: 24000, population: '1.5M', code: 'MKS' },
    { id: 12, name: 'Manado', province: 'Sulawesi Utara', zone: 3, baseRate: 25000, population: '0.4M', code: 'MND' },
    { id: 13, name: 'Denpasar', province: 'Bali', zone: 2, baseRate: 16000, population: '0.7M', code: 'DPS' },
    { id: 14, name: 'Mataram', province: 'NTB', zone: 3, baseRate: 22000, population: '0.4M', code: 'MTR' },
    { id: 15, name: 'Kupang', province: 'NTT', zone: 4, baseRate: 28000, population: '0.3M', code: 'KPG' },
    { id: 16, name: 'Jayapura', province: 'Papua', zone: 4, baseRate: 35000, population: '0.3M', code: 'JPR' }
  ]

  const baseRates: { [key: string]: number } = {
    'same-day': 25000,
    'express': 15000,
    'regular': 10000,
    'economy': 7000,
    'cargo': 5000
  }

  useEffect(() => {
    // Load data from localStorage
    const saved = localStorage.getItem('recentSearches')
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
    
    const favs = localStorage.getItem('favorites')
    if (favs) {
      setFavorites(JSON.parse(favs))
    }
    
    const savedSearchesData = localStorage.getItem('savedSearches')
    if (savedSearchesData) {
      setSavedSearches(JSON.parse(savedSearchesData))
    }

    // Check dark mode preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    setDarkMode(prefersDark)
  }, [])

  const calculateVolumeWeight = () => {
    if (length && width && height) {
      const l = parseFloat(length)
      const w = parseFloat(width)
      const h = parseFloat(height)
      return (l * w * h) / 6000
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

      const originCityData = cities.find(c => c.name === originCity)
      const destCityData = cities.find(c => c.name === destCity)
      
      if (!originCityData || !destCityData) {
        setLoading(false)
        return
      }

      const zoneDiff = Math.abs(originCityData.zone - destCityData.zone) + 1
      const baseZoneRate = (originCityData.baseRate + destCityData.baseRate) / 2

      let results = services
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
            available: true,
            discount: s.discount,
            rating: s.rating,
            reviews: s.reviews,
            zoneDiff,
            originZone: originCityData.zone,
            destZone: destCityData.zone,
            distance: Math.abs(originCityData.zone - destCityData.zone) * 500 + 100 // Estimated distance in km
          }
        })
        .filter(r => r.total >= priceRange[0] && r.total <= priceRange[1])

      // Apply filters
      if (timeFilter.length > 0) {
        results = results.filter(r => timeFilter.includes(r.service.id))
      }

      if (weightFilter !== 'all') {
        const [min, max] = weightFilter.split('-').map(Number)
        results = results.filter(r => r.weight >= min && r.weight <= max)
      }

      if (zoneFilter !== 'all') {
        results = results.filter(r => r.zoneDiff === parseInt(zoneFilter))
      }

      // Sort results
      results = results.sort((a, b) => {
        if (sortBy === 'price') return a.total - b.total
        if (sortBy === 'time') return a.service.multiplier - b.service.multiplier
        if (sortBy === 'rating') return b.rating - a.rating
        if (sortBy === 'name') return a.service.name.localeCompare(b.service.name)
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
      const updatedSearches = [newSearch, ...recentSearches.slice(0, 9)]
      setRecentSearches(updatedSearches)
      localStorage.setItem('recentSearches', JSON.stringify(updatedSearches))

      // Add to search history
      setSearchHistory(prev => [newSearch, ...prev.slice(0, 49)])

      showNotificationMessage('Tarif berhasil dihitung!', 'success')
      setLoading(false)
    } catch (err) {
      setError('Terjadi kesalahan, silakan coba lagi')
      setLoading(false)
      showNotificationMessage('Gagal menghitung tarif', 'error')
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
    calculateRate()
  }

  const toggleFavorite = (search: any) => {
    const isFavorite = favorites.some(f => f.id === search.id)
    if (isFavorite) {
      setFavorites(favorites.filter(f => f.id !== search.id))
      showNotificationMessage('Dihapus dari favorit', 'info')
    } else {
      setFavorites([...favorites, search])
      showNotificationMessage('Ditambahkan ke favorit', 'success')
    }
  }

  const saveSearch = () => {
    const newSavedSearch = {
      id: Date.now(),
      origin: originCity,
      destination: destCity,
      weight: weight,
      packageType,
      insurance,
      date: new Date().toISOString()
    }
    setSavedSearches([...savedSearches, newSavedSearch])
    localStorage.setItem('savedSearches', JSON.stringify([...savedSearches, newSavedSearch]))
    showNotificationMessage('Pencarian berhasil disimpan', 'success')
    setShowSaveModal(false)
  }

  const shareResults = () => {
    const shareData = {
      title: 'Hasil Cek Tarif Kirim Cepat',
      text: `Tarif dari ${originCity} ke ${destCity} dengan berat ${weight}kg mulai dari Rp ${result[0]?.total.toLocaleString('id-ID')}`,
      url: window.location.href
    }
    
    if (navigator.share) {
      navigator.share(shareData)
        .catch(() => {
          navigator.clipboard.writeText(window.location.href)
          showNotificationMessage('Link disalin ke clipboard', 'success')
        })
    } else {
      navigator.clipboard.writeText(window.location.href)
      showNotificationMessage('Link disalin ke clipboard', 'success')
    }
    setShowShareModal(false)
  }

  const printResults = () => {
    const printWindow = window.open('', '_blank')
    if (printWindow && result) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Hasil Cek Tarif Kirim Cepat</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 20px; }
              h1 { color: #333; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { padding: 10px; text-align: left; border-bottom: 1px solid #ddd; }
              th { background-color: #f5f5f5; }
              .total { font-size: 18px; font-weight: bold; color: #10b981; }
            </style>
          </head>
          <body>
            <h1>Hasil Cek Tarif Kirim Cepat</h1>
            <p>Dari: ${originCity}</p>
            <p>Tujuan: ${destCity}</p>
            <p>Berat: ${weight} kg</p>
            <table>
              <thead>
                <tr>
                  <th>Layanan</th>
                  <th>Estimasi</th>
                  <th>Harga</th>
                </tr>
              </thead>
              <tbody>
                ${result.map((r: any) => `
                  <tr>
                    <td>${r.service.name}</td>
                    <td>${r.estimatedDays}</td>
                    <td class="total">Rp ${r.total.toLocaleString('id-ID')}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </body>
        </html>
      `)
      printWindow.document.close()
      printWindow.print()
    }
    setShowPrintModal(false)
  }

  const showNotificationMessage = (message: string, type: 'success' | 'error' | 'info') => {
    setNotificationMessage(message)
    setNotificationType(type)
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 3000)
  }

  const getDistanceLabel = (distance: number) => {
    if (distance < 100) return 'Lokal'
    if (distance < 300) return 'Dekat'
    if (distance < 600) return 'Sedang'
    if (distance < 1000) return 'Jauh'
    return 'Sangat Jauh'
  }

  const getPriceLevel = (price: number) => {
    if (price < 20000) return 'Ekonomis'
    if (price < 50000) return 'Standar'
    if (price < 100000) return 'Premium'
    return 'Eksklusif'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Premium Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -left-40 w-80 h-80 bg-red-600/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 -right-40 w-96 h-96 bg-orange-600/20 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-red-600/5 to-orange-600/5 rounded-full blur-3xl" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.02) 1px, transparent 0)`,
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Notification Toast */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-xl shadow-lg ${
              notificationType === 'success' ? 'bg-green-500' :
              notificationType === 'error' ? 'bg-red-500' : 'bg-blue-500'
            } text-white`}
          >
            <div className="flex items-center gap-2">
              {notificationType === 'success' && <CheckCircle className="w-5 h-5" />}
              {notificationType === 'error' && <AlertCircle className="w-5 h-5" />}
              {notificationType === 'info' && <Info className="w-5 h-5" />}
              <span>{notificationMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
            <span className="text-white">Ajukan Pembatalan</span>
          </nav>

          {/* Theme Toggle - Hidden for dark theme pages */}
        </div>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-green-600 via-green-500 to-cyan-400 p-8 lg:p-12"
        >
          <div className="absolute inset-0 bg-grid-white/10" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} />
          
          <div className="relative flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-white text-sm mb-4 backdrop-blur-sm">
                <Sparkles className="w-4 h-4" />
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
                {[
                  { icon: CheckCircle, label: 'Akurat' },
                  { icon: Zap, label: 'Real-time' },
                  { icon: Layers, label: 'Bandingkan' }
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-2 bg-white/10 rounded-lg px-3 py-2">
                    <item.icon className="w-4 h-4 text-white" />
                    <span className="text-white text-sm">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex-1 max-w-md">
              <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <Rocket className="w-5 h-5" />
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
        </motion.div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Form */}
          <div className="lg:col-span-1 space-y-6">
            {/* Quick Actions */}
            <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold">Aksi Cepat</h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => setShowFavorites(!showFavorites)}
                    className={`p-2 rounded-lg transition-colors ${showFavorites ? 'bg-yellow-500/20 text-yellow-400' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                  >
                    <Star className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setShowAdvanced(!showAdvanced)}
                    className={`p-2 rounded-lg transition-colors ${showAdvanced ? 'bg-blue-500/20 text-blue-400' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                  >
                    <Sliders className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setNotifications(!notifications)}
                    className={`p-2 rounded-lg transition-colors ${notifications ? 'bg-green-500/20 text-green-400' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                  >
                    {notifications ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Favorites */}
              {showFavorites && favorites.length > 0 && (
                <div className="mt-3 space-y-2">
                  {favorites.map((fav) => (
                    <button
                      key={fav.id}
                      onClick={() => useRecentSearch(fav)}
                      className="w-full flex items-center gap-2 p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                      <Star className="w-4 h-4 text-yellow-400" />
                      <span className="text-sm text-white truncate">{fav.origin} → {fav.destination}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className="bg-slate-800/30 rounded-2xl border border-white/5 p-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  Pencarian Terakhir
                </h3>
                <div className="space-y-2">
                  {recentSearches.map((search) => (
                    <div key={search.id} className="flex items-center gap-2">
                      <button
                        onClick={() => useRecentSearch(search)}
                        className="flex-1 flex items-center gap-3 p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-left"
                      >
                        <RefreshCw className="w-4 h-4 text-slate-400" />
                        <div>
                          <p className="text-sm text-white">{search.origin} → {search.destination}</p>
                          <p className="text-xs text-slate-500">{search.weight} kg • {new Date(search.date).toLocaleDateString('id-ID')}</p>
                        </div>
                      </button>
                      <button
                        onClick={() => toggleFavorite(search)}
                        className={`p-2 rounded-lg transition-colors ${
                          favorites.some(f => f.id === search.id)
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-white/5 text-slate-400 hover:bg-white/10'
                        }`}
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    </div>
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
                    className="w-full flex items-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl text-left hover:bg-white/10 transition-colors group"
                  >
                    <MapPin className="w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors" />
                    <span className="flex-1 text-white truncate">
                      {origin || 'Pilih kota asal'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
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
                    className="w-full flex items-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl text-left hover:bg-white/10 transition-colors group"
                  >
                    <MapPin className="w-5 h-5 text-slate-400 group-hover:text-blue-400 transition-colors" />
                    <span className="flex-1 text-white truncate">
                      {destination || 'Pilih kota tujuan'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-white transition-colors" />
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
                      className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-green-400/50 focus:ring-1 focus:ring-green-400/20 transition-all"
                    />
                  </div>
                </div>

                {/* Dimensions Toggle */}
                <button
                  type="button"
                  onClick={() => setShowVolumeWeight(!showVolumeWeight)}
                  className="flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300 transition-colors"
                >
                  <Ruler className="w-4 h-4" />
                  {showVolumeWeight ? 'Sembunyikan dimensi' : 'Hitung berdasarkan dimensi'}
                </button>

                {/* Dimensions (Conditional) */}
                <AnimatePresence>
                  {showVolumeWeight && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="grid grid-cols-3 gap-2 overflow-hidden"
                    >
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
                    </motion.div>
                  )}
                </AnimatePresence>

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
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-colors">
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
                <AnimatePresence>
                  {insurance && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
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
                    </motion.div>
                  )}
                </AnimatePresence>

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

                {/* Advanced Filters */}
                <AnimatePresence>
                  {showAdvanced && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-4 overflow-hidden"
                    >
                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Rentang Harga (Rp)</label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            value={priceRange[0]}
                            onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                            className="w-1/2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                            placeholder="Min"
                          />
                          <span className="text-slate-400">-</span>
                          <input
                            type="number"
                            value={priceRange[1]}
                            onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 1000000])}
                            className="w-1/2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                            placeholder="Max"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Berat Paket</label>
                        <select
                          value={weightFilter}
                          onChange={(e) => setWeightFilter(e.target.value)}
                          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                        >
                          <option value="all">Semua</option>
                          <option value="0-1">0-1 kg</option>
                          <option value="1-5">1-5 kg</option>
                          <option value="5-10">5-10 kg</option>
                          <option value="10-20">10-20 kg</option>
                          <option value="20-50">20-50 kg</option>
                          <option value="50-100">50-100 kg</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm text-slate-400 mb-2">Zona Pengiriman</label>
                        <select
                          value={zoneFilter}
                          onChange={(e) => setZoneFilter(e.target.value)}
                          className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white"
                        >
                          <option value="all">Semua Zona</option>
                          <option value="1">Zona 1 (Lokal)</option>
                          <option value="2">Zona 2 (Regional)</option>
                          <option value="3">Zona 3 (Antar Pulau)</option>
                          <option value="4">Zona 4 (Terpencil)</option>
                        </select>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Calculate Button */}
                <button
                  onClick={calculateRate}
                  disabled={loading || !originCity || !destCity}
                  className="w-full py-3 bg-gradient-to-r from-green-500 to-cyan-400 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-green-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                >
                  {loading ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Menghitung...
                    </>
                  ) : (
                    <>
                      <Calculator className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                      Hitung Tarif
                    </>
                  )}
                </button>

                {/* Save Button */}
                <button
                  onClick={() => setShowSaveModal(true)}
                  className="w-full py-2 bg-white/5 border border-white/10 text-white rounded-xl hover:bg-white/10 transition-colors flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Simpan Pencarian
                </button>

                {/* Error Message */}
                <AnimatePresence>
                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-red-500/10 border border-red-500/20 rounded-xl p-3"
                    >
                      <p className="text-sm text-red-400 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {error}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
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
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Hasil Perhitungan
                    {result && <span className="text-sm font-normal text-slate-400 ml-2">({result.length} layanan)</span>}
                  </h2>
                  {result && result.length > 0 && (
                    <p className="text-xs text-slate-500 mt-1">
                      Harga termurah: Rp {Math.min(...result.map(r => r.total)).toLocaleString('id-ID')}
                    </p>
                  )}
                </div>
                
                <div className="flex items-center gap-2">
                  {/* Sort Options */}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-green-400/50"
                  >
                    <option value="price" className="bg-slate-800">Urut: Harga</option>
                    <option value="time" className="bg-slate-800">Urut: Waktu</option>
                    <option value="rating" className="bg-slate-800">Urut: Rating</option>
                    <option value="name" className="bg-slate-800">Urut: Nama</option>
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

                  {/* Chart Toggle */}
                  <button
                    onClick={() => setShowChart(!showChart)}
                    className={`p-2 rounded-lg transition-colors ${
                      showChart ? 'bg-purple-500/20 text-purple-400' : 'bg-white/5 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    <BarChart3 className="w-4 h-4" />
                  </button>

                  {/* Action Buttons */}
                  <button
                    onClick={() => setShowShareModal(true)}
                    className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <Share2 className="w-4 h-4 text-slate-400" />
                  </button>
                  <button
                    onClick={() => setShowPrintModal(true)}
                    className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <Printer className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Price Chart */}
              <AnimatePresence>
                {showChart && result && result.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-6 overflow-hidden"
                  >
                    <div className="bg-white/5 rounded-xl p-4">
                      <h3 className="text-white text-sm font-medium mb-3">Perbandingan Harga</h3>
                      <div className="space-y-2">
                        {result.map((item: any, index: number) => (
                          <div key={index} className="flex items-center gap-2">
                            <div className="w-24 text-xs text-slate-400">{item.service.name}</div>
                            <div className="flex-1 h-6 bg-white/5 rounded-full overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${(item.total / Math.max(...result.map(r => r.total))) * 100}%` }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className={`h-full ${
                                  item.service.id === 'same-day' ? 'bg-green-500' :
                                  item.service.id === 'express' ? 'bg-blue-500' :
                                  item.service.id === 'regular' ? 'bg-purple-500' :
                                  item.service.id === 'economy' ? 'bg-yellow-500' : 'bg-red-500'
                                }`}
                              />
                            </div>
                            <div className="w-20 text-right text-xs text-white">
                              Rp {item.total.toLocaleString('id-ID')}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {result ? (
                result.length > 0 ? (
                  viewMode === 'grid' ? (
                    // Grid View
                    <div className="grid md:grid-cols-2 gap-4">
                      {result.map((item: any, index: number) => {
                        const service = item.service
                        return (
                          <motion.div
                            key={service.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="group bg-white/5 rounded-xl p-5 hover:bg-white/10 transition-all border border-white/5 hover:border-green-500/20"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className={`p-2 ${service.bgColor} rounded-lg`}>
                                <service.icon className={`w-5 h-5 ${service.iconColor}`} />
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                                  {service.name}
                                </span>
                                <div className="flex items-center gap-1">
                                  <Star className="w-3 h-3 text-yellow-400" />
                                  <span className="text-xs text-white">{service.rating}</span>
                                </div>
                              </div>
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
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Jarak</span>
                                <span className="text-white">{item.distance} km ({getDistanceLabel(item.distance)})</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-slate-500">Zona</span>
                                <span className="text-white">{item.originZone} → {item.destZone}</span>
                              </div>
                            </div>

                            <div className="flex items-end justify-between pt-3 border-t border-white/10">
                              <div>
                                <p className="text-xs text-slate-400">Estimasi</p>
                                <p className="text-sm text-white">{item.estimatedDays}</p>
                                <p className="text-xs text-green-400 mt-1">{getPriceLevel(item.total)}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-slate-400">Total</p>
                                <p className="text-xl font-bold text-green-400">
                                  Rp {item.total.toLocaleString('id-ID')}
                                </p>
                                {item.discount && (
                                  <p className="text-xs text-yellow-400 mt-1">{item.discount}</p>
                                )}
                              </div>
                            </div>

                            <div className="mt-3 flex gap-2">
                              <button className="flex-1 px-3 py-2 bg-gradient-to-r from-green-500 to-cyan-400 text-white text-sm rounded-lg hover:shadow-lg transition-all">
                                Pilih Layanan
                              </button>
                              <button
                                onClick={() => setShowPriceBreakdown(!showPriceBreakdown)}
                                className="px-3 py-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                              >
                                <Info className="w-4 h-4 text-slate-400" />
                              </button>
                            </div>

                            {/* Price Breakdown */}
                            <AnimatePresence>
                              {showPriceBreakdown && (
                                <motion.div
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="mt-3 pt-3 border-t border-white/10 text-xs space-y-1"
                                >
                                  <div className="flex justify-between">
                                    <span className="text-slate-400">Tarif Dasar</span>
                                    <span className="text-white">Rp {item.baseRate.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-400">Biaya Berat</span>
                                    <span className="text-white">Rp {item.weightCost.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-400">Biaya Zona</span>
                                    <span className="text-white">Rp {item.zoneCost.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-400">Faktor Paket</span>
                                    <span className="text-white">x{item.packageFactor}</span>
                                  </div>
                                  {item.insuranceCost > 0 && (
                                    <div className="flex justify-between">
                                      <span className="text-slate-400">Asuransi</span>
                                      <span className="text-white">Rp {item.insuranceCost.toLocaleString()}</span>
                                    </div>
                                  )}
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )
                      })}
                    </div>
                  ) : (
                    // List View
                    <div className="space-y-3">
                      {result.map((item: any, index: number) => {
                        const service = item.service
                        return (
                          <motion.div
                            key={service.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="flex items-center gap-4 p-4 bg-white/5 rounded-xl hover:bg-white/10 transition-all group"
                          >
                            <div className={`p-2 ${service.bgColor} rounded-lg`}>
                              <service.icon className={`w-5 h-5 ${service.iconColor}`} />
                            </div>
                            
                            <div className="flex-1 grid grid-cols-5 gap-4">
                              <div>
                                <p className="text-white font-medium">{service.name}</p>
                                <p className="text-xs text-slate-400">{service.description}</p>
                                <div className="flex items-center gap-1 mt-1">
                                  <Star className="w-3 h-3 text-yellow-400" />
                                  <span className="text-xs text-white">{service.rating}</span>
                                </div>
                              </div>
                              
                              <div>
                                <p className="text-xs text-slate-400">Berat</p>
                                <p className="text-sm text-white">{item.weight.toFixed(2)} kg</p>
                              </div>
                              
                              <div>
                                <p className="text-xs text-slate-400">Estimasi</p>
                                <p className="text-sm text-white">{item.estimatedDays}</p>
                              </div>

                              <div>
                                <p className="text-xs text-slate-400">Zona</p>
                                <p className="text-sm text-white">{item.originZone} → {item.destZone}</p>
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
                          </motion.div>
                        )
                      })}
                    </div>
                  )
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <AlertCircle className="w-10 h-10 text-yellow-400" />
                    </div>
                    <p className="text-slate-400 text-lg mb-2">Tidak ada layanan tersedia</p>
                    <p className="text-sm text-slate-500">
                      Coba ubah filter atau kriteria pencarian Anda
                    </p>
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
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 bg-slate-800/30 rounded-2xl border border-white/5 p-6"
              >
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
                        <th className="text-left py-3 text-slate-400 font-medium">Rating</th>
                        <th className="text-left py-3 text-slate-400 font-medium">Tracking</th>
                        <th className="text-right py-3 text-slate-400 font-medium">Harga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.map((item: any, index: number) => (
                        <motion.tr
                          key={index}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: index * 0.05 }}
                          className="border-b border-white/5 hover:bg-white/5 transition-colors"
                        >
                          <td className="py-3 text-white">
                            <div className="flex items-center gap-2">
                              <div className={`p-1 ${item.service.bgColor} rounded`}>
                                <item.service.icon className={`w-4 h-4 ${item.service.iconColor}`} />
                              </div>
                              {item.service.name}
                            </div>
                          </td>
                          <td className="py-3 text-slate-300">{item.estimatedDays}</td>
                          <td className="py-3 text-slate-300">{item.service.maxWeight} kg</td>
                          <td className="py-3">
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-yellow-400" />
                              <span className="text-white">{item.service.rating}</span>
                            </div>
                          </td>
                          <td className="py-3 text-slate-300">Real-time</td>
                          <td className="py-3 text-green-400 text-right font-semibold">
                            Rp {item.total.toLocaleString('id-ID')}
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* City Selector Modal */}
        <AnimatePresence>
          {showCitySelector && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowCitySelector(null)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-slate-800 rounded-2xl border border-white/10 w-full max-w-lg max-h-[80vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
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
                <div className="p-4">
                  <input
                    type="text"
                    placeholder="Cari kota..."
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white mb-4"
                  />
                </div>
                <div className="p-4 overflow-y-auto max-h-[60vh]">
                  <div className="space-y-2">
                    {cities.map((city) => (
                      <button
                        key={city.id}
                        onClick={() => handleCitySelect(city, showCitySelector)}
                        className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors text-left group"
                      >
                        <MapPin className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                        <div className="flex-1">
                          <p className="text-white text-sm font-medium">{city.name}</p>
                          <p className="text-xs text-slate-400">{city.province}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-xs text-slate-500">Zone {city.zone}</div>
                          <div className="text-xs text-green-400">{city.code}</div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Share Modal */}
        <AnimatePresence>
          {showShareModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowShareModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-slate-800 rounded-2xl border border-white/10 w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <h3 className="text-white font-semibold">Bagikan Hasil</h3>
                  <button
                    onClick={() => setShowShareModal(false)}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <XCircle className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                <div className="p-4 space-y-3">
                  <button
                    onClick={shareResults}
                    className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <Share2 className="w-5 h-5 text-blue-400" />
                    <span className="text-white">Bagikan via...</span>
                  </button>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(window.location.href)
                      showNotificationMessage('Link disalin!', 'success')
                      setShowShareModal(false)
                    }}
                    className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <Copy className="w-5 h-5 text-green-400" />
                    <span className="text-white">Salin Link</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Print Modal */}
        <AnimatePresence>
          {showPrintModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowPrintModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-slate-800 rounded-2xl border border-white/10 w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <h3 className="text-white font-semibold">Cetak Hasil</h3>
                  <button
                    onClick={() => setShowPrintModal(false)}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <XCircle className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                <div className="p-4 space-y-3">
                  <button
                    onClick={printResults}
                    className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <Printer className="w-5 h-5 text-blue-400" />
                    <span className="text-white">Cetak Langsung</span>
                  </button>
                  <button
                    onClick={() => {
                      // PDF generation logic here
                      showNotificationMessage('Fitur PDF akan segera hadir!', 'info')
                      setShowPrintModal(false)
                    }}
                    className="w-full flex items-center gap-3 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <Download className="w-5 h-5 text-green-400" />
                    <span className="text-white">Download PDF</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Save Modal */}
        <AnimatePresence>
          {showSaveModal && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
              onClick={() => setShowSaveModal(false)}
            >
              <motion.div
                initial={{ scale: 0.9, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 20 }}
                className="bg-slate-800 rounded-2xl border border-white/10 w-full max-w-md overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <h3 className="text-white font-semibold">Simpan Pencarian</h3>
                  <button
                    onClick={() => setShowSaveModal(false)}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <XCircle className="w-5 h-5 text-slate-400" />
                  </button>
                </div>
                <div className="p-4">
                  <input
                    type="text"
                    placeholder="Nama pencarian (opsional)"
                    className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white mb-4"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={saveSearch}
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-green-500 to-cyan-400 text-white rounded-lg hover:shadow-lg transition-all"
                    >
                      Simpan
                    </button>
                    <button
                      onClick={() => setShowSaveModal(false)}
                      className="px-4 py-2 bg-white/5 text-white rounded-lg hover:bg-white/10 transition-colors"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Info Section */}
        <div className="mt-8 grid md:grid-cols-3 gap-6">
          {[
            { icon: TrendingUp, title: 'Harga Kompetitif', desc: 'Dapatkan harga terbaik dengan membandingkan tarif dari berbagai layanan' },
            { icon: Award, title: 'Akurat & Terpercaya', desc: 'Perhitungan tarif berdasarkan zona, berat volume, dan jenis layanan' },
            { icon: ThumbsUp, title: 'Update Real-time', desc: 'Tarif selalu diperbarui mengikuti kebijakan terbaru' }
          ].map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-slate-800/30 rounded-2xl border border-white/5 p-6 hover:bg-white/5 transition-all"
            >
              <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mb-3">
                <item.icon className="w-5 h-5 text-blue-400" />
              </div>
              <h3 className="text-white font-medium mb-2">{item.title}</h3>
              <p className="text-sm text-slate-400">{item.desc}</p>
            </motion.div>
          ))}
        </div>

        {/* Help Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 bg-gradient-to-r from-green-600 via-green-500 to-cyan-400 rounded-2xl p-8 relative overflow-hidden"
        >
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
        </motion.div>
      </div>

      <Footer />
    </div>
  )
}

// Missing Droplet icon import
const Droplet = (props: any) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
  </svg>
)