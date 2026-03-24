'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Shield,
  ChevronLeft,
  Check,
  Info,
  RefreshCw,
  FileText,
  DollarSign,
  Package,
  AlertCircle,
  Calculator,
  ArrowRight
} from 'lucide-react'

interface InsuranceOption {
  id: number
  name: string
  description: string
  coverageType: string
  basePremium: number
  minCoverage: number
  maxCoverage: number
  maxClaimAmount: number
}

interface PremiumCalculation {
  insuranceId: number
  insuranceName: string
  coverageType: string
  packageValue: number
  premiumRate: number
  premium: number
  maxClaimAmount: number
}

const defaultInsuranceOptions: InsuranceOption[] = [
  {
    id: 1,
    name: 'Asuransi Dasar',
    description: 'Perlindungan dasar untuk paket Anda dengan cover kehilangan dan kerusakan.',
    coverageType: 'BASIC',
    basePremium: 1,
    minCoverage: 0,
    maxCoverage: 500000,
    maxClaimAmount: 250000
  },
  {
    id: 2,
    name: 'Asuransi Premium',
    description: 'Perlindungan lebih lengkap dengan cover kehilangan, kerusakan, dan keterlambatan.',
    coverageType: 'PREMIUM',
    basePremium: 2,
    minCoverage: 500001,
    maxCoverage: 5000000,
    maxClaimAmount: 2500000
  },
  {
    id: 3,
    name: 'Asuransi Komprehensif',
    description: 'Perlindungan maksimum untuk paket bernilai tinggi dengan klaim mudah.',
    coverageType: 'COMPREHENSIVE',
    basePremium: 3,
    minCoverage: 5000001,
    maxCoverage: 10000000,
    maxClaimAmount: 5000000
  }
]

export default function InsurancePage() {
  const router = useRouter()
  const [insuranceOptions, setInsuranceOptions] = useState<InsuranceOption[]>(defaultInsuranceOptions)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  // Selection state
  const [selectedInsurance, setSelectedInsurance] = useState<InsuranceOption | null>(null)
  const [packageValue, setPackageValue] = useState<string>('')
  const [calculating, setCalculating] = useState(false)
  const [calculation, setCalculation] = useState<PremiumCalculation | null>(null)
  const [calculationError, setCalculationError] = useState<string | null>(null)

  const fetchInsurance = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/customer/insurance')
      if (response.ok) {
        const data = await response.json()
        if (data.options && data.options.length > 0) {
          setInsuranceOptions(data.options)
        }
      } else if (response.status === 401) {
        setError('Silakan login untuk melihat opsi asuransi')
      } else {
        console.log('Using default insurance options')
      }
    } catch (err) {
      console.error('Error fetching insurance:', err)
      setError('Gagal memuat data asuransi. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchInsurance()
  }, [fetchInsurance])

  const calculatePremium = async () => {
    if (!selectedInsurance || !packageValue) {
      setCalculationError('Pilih asuransi dan masukkan nilai paket')
      return
    }

    const value = parseFloat(packageValue)
    if (isNaN(value) || value <= 0) {
      setCalculationError('Masukkan nilai paket yang valid')
      return
    }

    setCalculating(true)
    setCalculationError(null)
    setCalculation(null)

    try {
      const response = await fetch('/api/customer/insurance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          insuranceId: selectedInsurance.id,
          packageValue: value
        })
      })

      const data = await response.json()

      if (response.ok && data.success) {
        setCalculation(data.calculation)
      } else if (response.status === 401) {
        setCalculationError('Silakan login untuk menghitung premi')
      } else {
        setCalculationError(data.error || 'Gagal menghitung premi')
      }
    } catch (err) {
      console.error('Error calculating premium:', err)
      // Fallback to client-side calculation
      const premium = (value * selectedInsurance.basePremium) / 100
      setCalculation({
        insuranceId: selectedInsurance.id,
        insuranceName: selectedInsurance.name,
        coverageType: selectedInsurance.coverageType,
        packageValue: value,
        premiumRate: selectedInsurance.basePremium,
        premium: premium,
        maxClaimAmount: Math.min(selectedInsurance.maxClaimAmount, value)
      })
    } finally {
      setCalculating(false)
    }
  }

  const handleSelectInsurance = (option: InsuranceOption) => {
    setSelectedInsurance(option)
    setCalculation(null)
    setCalculationError(null)
  }

  const handleContinue = () => {
    if (!selectedInsurance || !calculation) {
      setCalculationError('Hitung premi terlebih dahulu untuk melanjutkan')
      return
    }
    // Navigate to delivery create with insurance data
    const params = new URLSearchParams({
      insuranceId: selectedInsurance.id.toString(),
      insuranceName: selectedInsurance.name,
      premium: calculation.premium.toString(),
      coverage: calculation.maxClaimAmount.toString()
    })
    router.push(`/deliveries/create?${params.toString()}`)
  }

  const getCoverageColor = (type: string) => {
    switch (type) {
      case 'COMPREHENSIVE': return 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400'
      case 'PREMIUM': return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
      default: return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
    }
  }

  const getCoverageLabel = (type: string) => {
    switch (type) {
      case 'COMPREHENSIVE': return 'Komprehensif'
      case 'PREMIUM': return 'Premium'
      default: return 'Dasar'
    }
  }

  const benefits = [
    'Perlindungan kehilangan paket',
    'Perlindungan kerusakan paket',
    'Klaim mudah dan cepat',
    'Tanpa biaya tambahan tersembunyi'
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              aria-label="Kembali"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Asuransi Paket</h1>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="mx-4 mt-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          <button 
            onClick={fetchInsurance}
            className="ml-auto text-sm text-red-500 hover:text-red-600 font-medium"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Info Banner */}
      <div className="p-4">
        <div className="bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-3 mb-3">
            <Shield className="w-8 h-8" />
            <div>
              <h2 className="font-bold">Lindungi Paket Anda</h2>
              <p className="text-sm opacity-90">Tenang pengiriman Anda dengan asuransi</p>
            </div>
          </div>
          <ul className="space-y-2">
            {benefits.map((benefit, index) => (
              <li key={index} className="flex items-center gap-2 text-sm">
                <Check className="w-4 h-4" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* How It Works */}
      <div className="px-4 mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Cara Kerja</h3>
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-2">
              <Package className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </div>
            <p className="text-xs font-medium text-gray-900 dark:text-white">Pilih Asuransi</p>
            <p className="text-xs text-gray-500">Saat pengiriman</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-2">
              <DollarSign className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </div>
            <p className="text-xs font-medium text-gray-900 dark:text-white">Bayar Premi</p>
            <p className="text-xs text-gray-500">1-3% dari nilai</p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center mx-auto mb-2">
              <FileText className="w-6 h-6 text-gray-600 dark:text-gray-300" />
            </div>
            <p className="text-xs font-medium text-gray-900 dark:text-white">Klaim</p>
            <p className="text-xs text-gray-500">Jika terjadi halangan</p>
          </div>
        </div>
      </div>

      {/* Package Value Input */}
      <div className="px-4 mb-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Nilai Paket</h3>
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Masukkan nilai paket (Rp)
          </label>
          <input
            type="number"
            value={packageValue}
            onChange={(e) => {
              setPackageValue(e.target.value)
              setCalculation(null)
              setCalculationError(null)
            }}
            placeholder="Contoh: 1000000"
            className="w-full px-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            min="0"
          />
          <p className="text-xs text-gray-500 mt-2">
            Masukkan nilai sebenarnya untuk menghitung premi yang tepat
          </p>
        </div>
      </div>

      {/* Insurance Options */}
      <div className="px-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Pilih Asuransi</h3>
        <div className="space-y-3">
          {loading ? (
            <div className="flex justify-center py-8">
              <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
            </div>
          ) : (
            insuranceOptions.map((option, index) => (
              <motion.div
                key={option.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm cursor-pointer transition-all ${
                  selectedInsurance?.id === option.id 
                    ? 'ring-2 ring-blue-500 border-blue-500' 
                    : 'hover:shadow-md'
                }`}
                onClick={() => handleSelectInsurance(option)}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      selectedInsurance?.id === option.id
                        ? 'border-blue-500 bg-blue-500'
                        : 'border-gray-300 dark:border-gray-600'
                    }`}>
                      {selectedInsurance?.id === option.id && (
                        <Check className="w-3 h-3 text-white" />
                      )}
                    </div>
                    <div>
                      <span className={`inline-block px-2 py-1 rounded-lg text-xs font-medium ${getCoverageColor(option.coverageType)}`}>
                        {getCoverageLabel(option.coverageType)}
                      </span>
                      <h4 className="font-semibold text-gray-900 dark:text-white mt-2">
                        {option.name}
                      </h4>
                    </div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-3 ml-8">
                  {option.description}
                </p>

                <div className="grid grid-cols-2 gap-3 text-sm ml-8">
                  <div>
                    <p className="text-gray-400">Nilai Coverage</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Rp {option.minCoverage.toLocaleString()} - Rp {option.maxCoverage.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400">Max Klaim</p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Rp {option.maxClaimAmount.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 ml-8">
                  <p className="text-gray-400 text-sm">Premi</p>
                  <p className="text-xl font-bold text-blue-500">
                    {option.basePremium}% dari nilai paket
                  </p>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Calculate Premium Button */}
      {selectedInsurance && packageValue && (
        <div className="px-4 mt-4">
          <button
            onClick={calculatePremium}
            disabled={calculating}
            className="w-full flex items-center justify-center gap-2 p-4 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium rounded-xl transition-colors"
          >
            {calculating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Menghitung...</span>
              </>
            ) : (
              <>
                <Calculator className="w-5 h-5" />
                <span>Hitung Premi</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Calculation Error */}
      {calculationError && (
        <div className="px-4 mt-4">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <p className="text-sm text-red-600 dark:text-red-400">{calculationError}</p>
          </div>
        </div>
      )}

      {/* Calculation Result */}
      {calculation && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 mt-4"
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-green-200 dark:border-green-800">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Check className="w-5 h-5 text-green-500" />
              Hasil Perhitungan Premi
            </h4>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400">Asuransi</span>
                <span className="font-medium text-gray-900 dark:text-white">{calculation.insuranceName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400">Nilai Paket</span>
                <span className="font-medium text-gray-900 dark:text-white">Rp {calculation.packageValue.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400">Rate Premi</span>
                <span className="font-medium text-gray-900 dark:text-white">{calculation.premiumRate}%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400">Maksimal Klaim</span>
                <span className="font-medium text-green-600 dark:text-green-400">Rp {calculation.maxClaimAmount.toLocaleString()}</span>
              </div>
              
              <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-900 dark:text-white">Total Premi</span>
                  <span className="text-2xl font-bold text-blue-500">Rp {Math.round(calculation.premium).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Continue Button */}
            <button
              onClick={handleContinue}
              className="w-full mt-4 flex items-center justify-center gap-2 p-4 bg-green-500 hover:bg-green-600 text-white font-medium rounded-xl transition-colors"
            >
              <span>Lanjutkan ke Pengiriman</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* FAQ Link - FIXED: Changed from /faq to /customer/faq */}
      <div className="px-4 mt-6">
        <button
          onClick={() => router.push('/customer/faq')}
          className="w-full flex items-center justify-center gap-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
        >
          <Info className="w-4 h-4" />
          <span className="text-sm">Pelajari lebih lanjut di FAQ</span>
        </button>
      </div>
    </div>
  )
}
