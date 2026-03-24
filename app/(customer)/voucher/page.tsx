'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Ticket,
  ChevronLeft,
  Search,
  Filter,
  Tag,
  Calendar,
  Check,
  X,
  RefreshCw,
  Copy,
  CheckCircle,
  AlertCircle,
  Plus
} from 'lucide-react'

interface Voucher {
  id: number
  code: string
  title: string
  description: string | null
  discountType: string
  discountValue: number
  minPurchase: number
  maxDiscount: number | null
  validUntil: string
  isUsed: boolean
  usedAt: string | null
  source?: 'customer_voucher' | 'promotion'
}

export default function VoucherPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [vouchers, setVouchers] = useState<Voucher[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'active' | 'used'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [copiedCode, setCopiedCode] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const fetchVouchers = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setIsRefreshing(true)
      } else {
        setLoading(true)
      }
      setError(null)
      
      const response = await fetch('/api/customer/vouchers')
      
      if (!response.ok) {
        if (response.status === 401) {
          router.push('/login')
          return
        }
        const errorData = await response.json()
        throw new Error(errorData.error || 'Gagal memuat voucher')
      }
      
      const data = await response.json()
      setVouchers(data.vouchers || [])
    } catch (error) {
      console.error('Error fetching vouchers:', error)
      setError(error instanceof Error ? error.message : 'Gagal memuat voucher. Silakan coba lagi.')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchVouchers()
    } else if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, fetchVouchers, router])

  // Memoize filtered vouchers for performance
  const filteredVouchers = useMemo(() => {
    return vouchers.filter(voucher => {
      const now = new Date()
      const expired = new Date(voucher.validUntil) < now
      const matchesFilter = 
        filter === 'all' || 
        (filter === 'active' && !voucher.isUsed && !expired) ||
        (filter === 'used' && (voucher.isUsed || expired))
      const matchesSearch = !searchQuery || 
        voucher.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        voucher.code.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesFilter && matchesSearch
    })
  }, [vouchers, filter, searchQuery])

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code)
    setCopiedCode(code)
    // Toast feedback - using custom implementation since we don't have a toast library
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const handleRefresh = () => {
    fetchVouchers(true)
  }

  const isExpired = (validUntil: string) => {
    return new Date(validUntil) < new Date()
  }

  const getDiscountLabel = (voucher: Voucher) => {
    if (voucher.discountType === 'PERCENTAGE') {
      return `${voucher.discountValue}% OFF`
    }
    return `Rp ${voucher.discountValue.toLocaleString()} OFF`
  }

  const getVoucherStatus = (voucher: Voucher) => {
    const expired = isExpired(voucher.validUntil)
    if (voucher.isUsed) return 'used'
    if (expired) return 'expired'
    return 'active'
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Voucher Saya</h1>
          </div>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 text-gray-600 dark:text-gray-300 ${isRefreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="p-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari voucher..."
            className="w-full pl-12 pr-4 py-3 bg-gray-100 dark:bg-gray-800 rounded-xl text-sm border-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Filter */}
      <div className="px-4 mb-4">
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          {(['all', 'active', 'used'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === f 
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                  : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {f === 'all' ? 'Semua' : f === 'active' ? 'Aktif' : 'Terpakai'}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="px-4 mb-4">
          <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
            <button
              onClick={handleRefresh}
              className="px-3 py-1 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 rounded-lg transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      )}

      {/* Voucher List */}
      <div className="px-4 space-y-3">
        {loading ? (
          <div className="flex justify-center py-12">
            <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
          </div>
        ) : filteredVouchers.length > 0 ? (
          filteredVouchers.map((voucher, index) => {
            const status = getVoucherStatus(voucher)
            
            return (
              <motion.div
                key={`${voucher.source}-${voucher.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`relative overflow-hidden rounded-2xl ${
                  status === 'active'
                    ? 'bg-gradient-to-br from-blue-500 to-cyan-400'
                    : status === 'used'
                      ? 'bg-gray-400 dark:bg-gray-600'
                      : 'bg-orange-400 dark:bg-orange-600'
                } text-white`}
              >
                <div className="p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="inline-block px-2 py-1 bg-white/20 rounded-lg text-xs font-medium mb-2">
                        {getDiscountLabel(voucher)}
                      </span>
                      <h3 className="font-bold text-lg">{voucher.title}</h3>
                    </div>
                    <Ticket className="w-8 h-8 opacity-50" />
                  </div>

                  {voucher.description && (
                    <p className="text-sm opacity-90 mb-3 line-clamp-2">
                      {voucher.description}
                    </p>
                  )}

                  {/* Code */}
                  <div className="flex items-center justify-between bg-white/20 rounded-xl p-3 mb-3">
                    <div>
                      <p className="text-xs opacity-70">Kode Voucher</p>
                      <p className="font-mono font-bold">{voucher.code}</p>
                    </div>
                    <button
                      onClick={() => copyCode(voucher.code)}
                      disabled={status !== 'active'}
                      className="p-2 bg-white/30 hover:bg-white/40 rounded-lg transition-colors disabled:opacity-50"
                      title={status === 'active' ? 'Salin kode' : 'Voucher tidak aktif'}
                    >
                      {copiedCode === voucher.code ? (
                        <CheckCircle className="w-5 h-5 text-green-300" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </button>
                  </div>

                  {/* Terms */}
                  <div className="space-y-1 text-xs opacity-80">
                    {voucher.minPurchase > 0 && (
                      <p>Min. transaksi Rp {voucher.minPurchase.toLocaleString()}</p>
                    )}
                    {voucher.maxDiscount && (
                      <p>Max. diskon Rp {voucher.maxDiscount.toLocaleString()}</p>
                    )}
                    <p className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {status === 'expired' 
                        ? 'Expired' 
                        : status === 'used' 
                          ? 'Terpakai'
                          : `Berlaku hingga ${new Date(voucher.validUntil).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}`}
                    </p>
                  </div>
                </div>

                {/* Status Badge */}
                {status === 'used' && (
                  <div className="absolute top-4 right-4">
                    <span className="px-2 py-1 bg-white/20 rounded-lg text-xs font-medium flex items-center gap-1">
                      <X className="w-3 h-3" />
                      Terpakai
                    </span>
                  </div>
                )}
                {status === 'expired' && (
                  <div className="absolute top-4 right-4">
                    <span className="px-2 py-1 bg-white/20 rounded-lg text-xs font-medium">
                      Expired
                    </span>
                  </div>
                )}
              </motion.div>
            )
          })
        ) : (
          <div className="text-center py-12">
            <Ticket className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400 mb-2">Tidak ada voucher ditemukan</p>
            {searchQuery || filter !== 'all' ? (
              <p className="text-sm text-gray-400">Coba ubah filter atau kata kunci pencarian</p>
            ) : (
              <p className="text-sm text-gray-400">Klaim voucher dari halaman promosi</p>
            )}
          </div>
        )}
      </div>

      {/* Toast Notification for Copy */}
      {copiedCode && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg shadow-lg text-sm font-medium flex items-center gap-2 animate-fade-in">
          <CheckCircle className="w-4 h-4 text-green-500" />
          Kode voucher berhasil disalin!
        </div>
      )}
    </div>
  )
}
