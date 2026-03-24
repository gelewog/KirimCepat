'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Tag,
  ChevronLeft,
  Gift,
  Clock,
  Copy,
  Check,
  RefreshCw,
  AlertCircle,
  Gift as GiftIcon,
  CheckCircle,
  X
} from 'lucide-react'

interface Promo {
  id: number
  code: string
  title: string
  description: string
  discountType: string
  discountValue: number
  minPurchase: number
  maxDiscount: number | null
  startDate: string
  endDate: string
  usageLimit: number | null
  usageCount: number
  isActive: boolean
  applicableServices: string[] | null
  redeemedAt?: string
}

type FilterType = 'all' | 'available' | 'mine'

type LoadingState = 'idle' | 'loading' | 'success' | 'error'

export default function PromoPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [promos, setPromos] = useState<Promo[]>([])
  const [myRedemptions, setMyRedemptions] = useState<number[]>([])
  const [loadingState, setLoadingState] = useState<LoadingState>('idle')
  const [filter, setFilter] = useState<FilterType>('all')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string>('')
  
  // Redemption modal state
  const [showRedeemModal, setShowRedeemModal] = useState(false)
  const [redeemCode, setRedeemCode] = useState('')
  const [redeeming, setRedeeming] = useState(false)
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null)
  const [redeemError, setRedeemError] = useState<string | null>(null)

  const fetchPromos = useCallback(async () => {
    setLoadingState('loading')
    setErrorMessage('')
    
    try {
      const response = await fetch('/api/customer/promotions')
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Silakan login untuk melihat promo')
        }
        throw new Error('Gagal memuat promo')
      }
      
      const data = await response.json()
      setPromos(data.promotions || [])
      setLoadingState('success')
    } catch (error) {
      console.error('Error fetching promos:', error)
      setErrorMessage(error instanceof Error ? error.message : 'Terjadi kesalahan saat memuat promo')
      setLoadingState('error')
    }
  }, [])

  // Fetch user's redemptions
  const fetchRedemptions = useCallback(async () => {
    if (!session?.user) return
    
    try {
      const response = await fetch('/api/customer/promotions/redemptions')
      if (response.ok) {
        const data = await response.json()
        // Store only the promo IDs
        const promoIds = data.redemptions?.map((r: Promo) => r.id) || []
        setMyRedemptions(promoIds)
      }
    } catch (error) {
      console.error('Error fetching redemptions:', error)
    }
  }, [session])

  useEffect(() => {
    fetchPromos()
  }, [fetchPromos])

  useEffect(() => {
    if (session?.user) {
      fetchRedemptions()
    }
  }, [session, fetchRedemptions])

  // Handle redeem promo
  const handleRedeem = async (promoCode: string) => {
    setRedeeming(true)
    setRedeemError(null)
    
    try {
      const response = await fetch('/api/customer/promotions/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ promoCode })
      })
      
      const data = await response.json()
      
      if (!response.ok) {
        throw new Error(data.error || 'Gagal mengklaim promo')
      }
      
      // Success
      setRedeemSuccess(data.redemption.title)
      setMyRedemptions(prev => [...prev, data.redemption.id])
      
      // Close modal and refresh after delay
      setTimeout(() => {
        setShowRedeemModal(false)
        setRedeemCode('')
        setRedeemSuccess(null)
        fetchRedemptions()
      }, 2000)
      
    } catch (error) {
      console.error('Redeem error:', error)
      setRedeemError(error instanceof Error ? error.message : 'Gagal mengklaim promo')
    } finally {
      setRedeeming(false)
    }
  }

  // Clipboard copy with error handling and fallback
  const copyCode = async (code: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(code)
      } else {
        const textArea = document.createElement('textarea')
        textArea.value = code
        textArea.style.position = 'fixed'
        textArea.style.left = '-999999px'
        textArea.style.top = '-999999px'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        
        const successful = document.execCommand('copy')
        document.body.removeChild(textArea)
        
        if (!successful) {
          throw new Error('Gagal menyalin kode')
        }
      }
      
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (error) {
      console.error('Copy failed:', error)
      setCopiedCode(code)
      setTimeout(() => setCopiedCode(null), 2000)
    }
  }

  const isPromoAvailable = (promo: Promo) => {
    try {
      const now = new Date()
      const startDate = new Date(promo.startDate)
      const endDate = new Date(promo.endDate)
      
      const isDateValid = now >= startDate && now <= endDate
      const isActive = promo.isActive === true
      const hasUsageAvailable = promo.usageLimit === null || 
        promo.usageCount < promo.usageLimit
      
      return isDateValid && isActive && hasUsageAvailable
    } catch {
      return false
    }
  }

  const isPromoRedeemed = (promoId: number) => {
    return myRedemptions.includes(promoId)
  }

  const getDiscountLabel = (promo: Promo) => {
    if (promo.discountType === 'PERCENTAGE') {
      return `${promo.discountValue}% OFF`
    }
    return `Rp ${promo.discountValue.toLocaleString('id-ID')} OFF`
  }

  const filteredPromos = promos.filter(promo => {
    if (filter === 'available') return isPromoAvailable(promo)
    if (filter === 'mine') return isPromoRedeemed(promo.id)
    return true
  })

  const getUsageText = (promo: Promo) => {
    if (promo.usageLimit === null) {
      return null
    }
    const remaining = promo.usageLimit - promo.usageCount
    if (remaining <= 0) {
      return 'Kuota habis'
    }
    return `Tersisa ${remaining} kali`
  }

  // Render error state
  const renderErrorState = () => (
    <div className="text-center py-12 px-4">
      <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
      <p className="text-gray-600 dark:text-gray-300 mb-2 font-medium">
        {errorMessage || 'Terjadi kesalahan'}
      </p>
      <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
        Silakan coba lagi nanti
      </p>
      <button
        onClick={fetchPromos}
        className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors inline-flex items-center gap-2"
      >
        <RefreshCw className="w-4 h-4" />
        Coba Lagi
      </button>
    </div>
  )

  // Render empty state
  const renderEmptyState = () => {
    const isFilteredAvailable = filter === 'available'
    const isFilteredMine = filter === 'mine'
    
    return (
      <div className="text-center py-12 px-4">
        <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600 dark:text-gray-300 font-medium mb-1">
          {isFilteredMine 
            ? 'Anda belum memiliki promo' 
            : isFilteredAvailable 
              ? 'Tidak ada promo yang tersedia' 
              : 'Belum ada promo'}
        </p>
        <p className="text-gray-500 dark:text-gray-400 text-sm">
          {isFilteredMine 
            ? 'Klaim promo menarik di bawah ini!' 
            : isFilteredAvailable 
              ? 'Coba lihat semua promo atau tunggu promo baru' 
              : 'Nantikan promo menarik dari kami'}
        </p>
      </div>
    )
  }

  // Render loading skeleton
  const renderLoadingSkeleton = () => (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div 
          key={i}
          className="relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-700 h-48 animate-pulse"
        >
          <div className="p-5">
            <div className="h-6 w-32 bg-gray-300 dark:bg-gray-600 rounded mb-3" />
            <div className="h-8 w-3/4 bg-gray-300 dark:bg-gray-600 rounded mb-4" />
            <div className="h-4 w-full bg-gray-300 dark:bg-gray-600 rounded mb-2" />
            <div className="h-4 w-2/3 bg-gray-300 dark:bg-gray-600 rounded" />
          </div>
        </div>
      ))}
    </div>
  )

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
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Promo & Voucher</h1>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowRedeemModal(true)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
              aria-label="Klaim kode promo"
            >
              <GiftIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <button
              onClick={fetchPromos}
              disabled={loadingState === 'loading'}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors disabled:opacity-50"
              aria-label="Refresh promo"
            >
              <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${loadingState === 'loading' ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="px-4 py-3">
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'all' 
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Semua Promo
          </button>
          <button
            onClick={() => setFilter('available')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'available' 
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Tersedia
          </button>
          <button
            onClick={() => setFilter('mine')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === 'mine' 
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Promo Saya
          </button>
        </div>
      </div>

      {/* Promo List */}
      <div className="px-4 space-y-3">
        {loadingState === 'error' && renderErrorState()}
        {loadingState === 'loading' && renderLoadingSkeleton()}
        {loadingState === 'success' && filteredPromos.length > 0 && (
          filteredPromos.map((promo, index) => {
            const available = isPromoAvailable(promo)
            const redeemed = isPromoRedeemed(promo.id)
            const usageText = getUsageText(promo)
            
            return (
              <motion.div
                key={promo.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`relative overflow-hidden rounded-2xl ${
                  redeemed
                    ? 'bg-gradient-to-br from-green-500 to-emerald-400'
                    : available 
                      ? 'bg-gradient-to-br from-blue-500 to-cyan-400' 
                      : 'bg-gray-300 dark:bg-gray-700'
                } text-white`}
              >
                {/* Background pattern */}
                <div className="absolute inset-0 opacity-10">
                  <div className="absolute top-0 right-0 w-32 h-32 transform translate-x-8 -translate-y-8">
                    <Gift className="w-full h-full" />
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="inline-block px-2 py-1 bg-white/20 rounded-lg text-xs font-medium">
                          {getDiscountLabel(promo)}
                        </span>
                        {redeemed && (
                          <span className="inline-block px-2 py-1 bg-white/30 rounded-lg text-xs font-medium">
                            ✅ Diklaim
                          </span>
                        )}
                      </div>
                      <h3 className="font-bold text-lg">{promo.title}</h3>
                    </div>
                    <Gift className="w-8 h-8 opacity-50" />
                  </div>

                  {promo.description && (
                    <p className="text-sm opacity-90 mb-3 line-clamp-2">
                      {promo.description}
                    </p>
                  )}

                  {/* Promo Code */}
                  <div className="flex items-center justify-between bg-white/20 rounded-xl p-3 mb-3">
                    <div>
                      <p className="text-xs opacity-70">Kode Promo</p>
                      <p className="font-mono font-bold">{promo.code}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {redeemed ? (
                        <div className="p-2 bg-white/30 rounded-lg">
                          <Check className="w-5 h-5" />
                        </div>
                      ) : (
                        <button
                          onClick={() => copyCode(promo.code)}
                          className="p-2 bg-white/30 hover:bg-white/40 rounded-lg transition-colors"
                          aria-label={copiedCode === promo.code ? 'Kode disalin' : 'Salin kode'}
                        >
                          {copiedCode === promo.code ? (
                            <Check className="w-5 h-5" />
                          ) : (
                            <Copy className="w-5 h-5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Terms */}
                  <div className="space-y-1 text-xs opacity-80">
                    {promo.minPurchase > 0 && (
                      <p>Min. transaksi Rp {promo.minPurchase.toLocaleString('id-ID')}</p>
                    )}
                    {promo.maxDiscount !== null && promo.maxDiscount !== undefined && promo.maxDiscount > 0 && (
                      <p>Max. diskon Rp {promo.maxDiscount.toLocaleString('id-ID')}</p>
                    )}
                    {usageText && (
                      <p className={!available ? 'text-red-200' : ''}>{usageText}</p>
                    )}
                    <p className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {available 
                        ? `Berlaku hingga ${new Date(promo.endDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}`
                        : !isPromoAvailable(promo) && new Date(promo.endDate) < new Date()
                          ? 'Promo berakhir'
                          : 'Tidak tersedia'}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })
        )}
        {loadingState === 'success' && filteredPromos.length === 0 && renderEmptyState()}
      </div>

      {/* Redeem Modal */}
      <AnimatePresence>
        {showRedeemModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setShowRedeemModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Klaim Promo
                </h2>
                <button
                  onClick={() => setShowRedeemModal(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {redeemSuccess ? (
                <div className="text-center py-6">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                    Promo Berhasil Diklaim!
                  </p>
                  <p className="text-gray-600 dark:text-gray-300">
                    {redeemSuccess}
                  </p>
                </div>
              ) : (
                <>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Masukkan kode promo untuk mengklaim diskon eksklusif.
                  </p>
                  
                  <input
                    type="text"
                    value={redeemCode}
                    onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
                    placeholder="Masukkan kode promo"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-4"
                  />

                  {redeemError && (
                    <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                      <p className="text-sm text-red-600 dark:text-red-400">{redeemError}</p>
                    </div>
                  )}

                  <button
                    onClick={() => handleRedeem(redeemCode)}
                    disabled={!redeemCode.trim() || redeeming}
                    className="w-full py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2"
                  >
                    {redeeming ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        Mengklaim...
                      </>
                    ) : (
                      <>
                        <GiftIcon className="w-5 h-5" />
                        Klaim Promo
                      </>
                    )}
                  </button>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
