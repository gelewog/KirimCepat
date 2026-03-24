'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Gift,
  Star,
  ChevronLeft,
  ArrowRight,
  Tag,
  Clock,
  Copy,
  Check,
  RefreshCw,
  Trophy,
  Crown,
  Sparkles
} from 'lucide-react'

interface Reward {
  id: number
  name: string
  description: string
  pointsRequired: number
  discountType: 'percentage' | 'fixed'
  discountValue: number
  minOrderValue: number
  validUntil: string
  imageUrl: string | null
  isActive: boolean
  category: string
}

interface PointsHistory {
  id: number
  type: 'EARN' | 'REDEEM' | 'EXPIRE' | 'BONUS'
  amount: number
  description: string
  createdAt: string
  orderId: number | null
}

interface CustomerPoints {
  totalPoints: number
  availablePoints: number
  lifetimePoints: number
  tierName: string
  tierBenefits: string[]
  nextTierName: string | null
  pointsToNextTier: number | null
}

const tierBenefits: Record<string, string[]> = {
  Bronze: [
    '1% bonus points on every transaction',
    'Birthday gift',
    'Basic customer support'
  ],
  Silver: [
    '2% bonus points on every transaction',
    'Priority customer support',
    'Free packaging',
    'All Bronze benefits'
  ],
  Gold: [
    '3% bonus points on every transaction',
    'VIP customer support',
    'Free express shipping',
    'Exclusive deals',
    'All Silver benefits'
  ],
  Platinum: [
    '5% bonus points on every transaction',
    'Dedicated account manager',
    'Free insurance',
    'All Gold benefits'
  ]
}

export default function RewardsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(true)
  const [customerPoints, setCustomerPoints] = useState<CustomerPoints | null>(null)
  const [rewards, setRewards] = useState<Reward[]>([])
  const [history, setHistory] = useState<PointsHistory[]>([])
  const [activeTab, setActiveTab] = useState<'rewards' | 'history'>('rewards')
  const [showRedeemModal, setShowRedeemModal] = useState(false)
  const [selectedReward, setSelectedReward] = useState<Reward | null>(null)
  const [redeeming, setRedeeming] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [redeemedVoucher, setRedeemedVoucher] = useState<{ code: string; name: string } | null>(null)

  const fetchData = useCallback(async () => {
    setError(null)
    try {
      const [pointsRes, rewardsRes, historyRes] = await Promise.all([
        fetch('/api/customer/points'),
        fetch('/api/customer/rewards'),
        fetch('/api/customer/points/history')
      ])

      if (pointsRes.ok) {
        const pointsData = await pointsRes.json()
        setCustomerPoints(pointsData)
      } else if (pointsRes.status === 401) {
        router.push('/login')
        return
      }

      if (rewardsRes.ok) {
        const rewardsData = await rewardsRes.json()
        setRewards(rewardsData.rewards || [])
      }

      if (historyRes.ok) {
        const historyData = await historyRes.json()
        setHistory(historyData.history || [])
      }
    } catch (error) {
      console.error('Error fetching rewards data:', error)
      setError('Gagal memuat data. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    } else if (status === 'authenticated') {
      fetchData()
    }
  }, [status, fetchData, router])

  const handleRedeem = async () => {
    if (!selectedReward || !customerPoints) return

    if (customerPoints.availablePoints < selectedReward.pointsRequired) {
      alert('Poin Anda tidak mencukupi')
      return
    }

    setRedeeming(true)
    try {
      const response = await fetch('/api/customer/rewards/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rewardId: selectedReward.id })
      })

      if (response.ok) {
        const data = await response.json()
        setRedeemedVoucher({ code: data.voucherCode, name: selectedReward.name })
        setShowRedeemModal(false)
        fetchData()
      } else {
        const error = await response.json()
        alert(error.error || 'Gagal redeem voucher')
      }
    } catch (error) {
      console.error('Error redeeming reward:', error)
      alert('Terjadi kesalahan')
    } finally {
      setRedeeming(false)
    }
  }

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const getTierIcon = (tier: string) => {
    switch (tier) {
      case 'Platinum': return <Crown className="w-6 h-6 text-purple-400" />
      case 'Gold': return <Crown className="w-6 h-6 text-yellow-400" />
      case 'Silver': return <Star className="w-6 h-6 text-gray-400" />
      default: return <Star className="w-6 h-6 text-orange-400" />
    }
  }

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Platinum': return 'from-purple-500 to-purple-700'
      case 'Gold': return 'from-yellow-400 to-yellow-600'
      case 'Silver': return 'from-gray-300 to-gray-500'
      default: return 'from-orange-300 to-orange-500'
    }
  }

  const getHistoryIcon = (type: string) => {
    switch (type) {
      case 'EARN': return <div className="w-8 h-8 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center"><span className="text-green-600 text-xs">+</span></div>
      case 'REDEEM': return <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center"><span className="text-blue-600 text-xs">-</span></div>
      case 'EXPIRE': return <div className="w-8 h-8 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center"><span className="text-red-600 text-xs">x</span></div>
      default: return <div className="w-8 h-8 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center"><Gift className="w-4 h-4 text-purple-600" /></div>
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/dashboard')}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Rewards & Points</h1>
          </div>
        </div>
      </div>

      {/* Points Card */}
      {customerPoints ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4"
        >
          <div className={`bg-gradient-to-br ${getTierColor(customerPoints.tierName)} rounded-2xl p-6 text-white shadow-lg`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {getTierIcon(customerPoints.tierName)}
                <span className="font-medium opacity-90">{customerPoints.tierName} Member</span>
              </div>
              <Sparkles className="w-5 h-5 opacity-75" />
            </div>

            <div className="mb-4">
              <p className="text-sm opacity-80 mb-1">Poin Tersedia</p>
              <p className="text-4xl font-bold">{customerPoints.availablePoints.toLocaleString()}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/20">
              <div>
                <p className="text-xs opacity-70">Total Poin</p>
                <p className="font-semibold">{customerPoints.totalPoints.toLocaleString()}</p>
              </div>
              {customerPoints.nextTierName && (
                <div>
                  <p className="text-xs opacity-70">Tier Berikutnya</p>
                  <p className="font-semibold">{customerPoints.nextTierName}</p>
                  <p className="text-xs opacity-70">{customerPoints.pointsToNextTier?.toLocaleString()} poin lagi</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4"
        >
          <div className="bg-gradient-to-br from-gray-400 to-gray-600 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Star className="w-6 h-6 text-orange-400" />
                <span className="font-medium opacity-90">Bronze Member</span>
              </div>
              <Sparkles className="w-5 h-5 opacity-75" />
            </div>

            <div className="mb-4">
              <p className="text-sm opacity-80 mb-1">Poin Tersedia</p>
              <p className="text-4xl font-bold">0</p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/20">
              <div>
                <p className="text-xs opacity-70">Total Poin</p>
                <p className="font-semibold">0</p>
              </div>
              <div>
                <p className="text-xs opacity-70">Tier Berikutnya</p>
                <p className="font-semibold">Silver</p>
                <p className="text-xs opacity-70">5.000 poin lagi</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tab Buttons */}
      <div className="px-4 mb-4">
        {error && (
          <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}
        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
          <button
            onClick={() => setActiveTab('rewards')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'rewards' 
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Voucher
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'history' 
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            Riwayat
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="px-4">
        {activeTab === 'rewards' ? (
          <div className="space-y-3">
            {rewards.length > 0 ? (
              rewards.map((reward) => (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-xl flex items-center justify-center flex-shrink-0">
                      <Tag className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        {reward.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">
                        {reward.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {reward.pointsRequired.toLocaleString()} poin
                          </span>
                        </div>
                        <button
                          onClick={() => {
                            setSelectedReward(reward)
                            setShowRedeemModal(true)
                          }}
                          disabled={!customerPoints || customerPoints.availablePoints < reward.pointsRequired}
                          className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium disabled:opacity-50"
                        >
                          Tukar
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-8">
                <Gift className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Belum ada voucher tersedia</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {history.length > 0 ? (
              history.map((item) => (
                <div
                  key={item.id}
                  className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm flex items-center gap-3"
                >
                  {getHistoryIcon(item.type)}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.description}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(item.createdAt).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric'
                      })}
                    </p>
                  </div>
                  <span className={`font-semibold ${
                    item.type === 'EARN' || item.type === 'BONUS' 
                      ? 'text-green-500' 
                      : item.type === 'REDEEM' 
                        ? 'text-blue-500' 
                        : 'text-red-500'
                  }`}>
                    {item.type === 'EARN' || item.type === 'BONUS' ? '+' : item.type === 'REDEEM' ? '-' : ''}
                    {item.amount}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Belum ada riwayat poin</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Redeem Modal */}
      <AnimatePresence>
        {showRedeemModal && selectedReward && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setShowRedeemModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="font-semibold text-gray-900 dark:text-white text-lg mb-2">
                Konfirmasi Redeem
              </h3>
              <p className="text-gray-500 text-sm mb-4">
                Anda akan menukar <strong>{selectedReward.pointsRequired}</strong> poin untuk mendapatkan voucher ini.
              </p>
              
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 mb-4">
                <p className="font-semibold text-gray-900 dark:text-white">
                  {selectedReward.name}
                </p>
                <p className="text-sm text-gray-500">
                  {selectedReward.discountType === 'percentage' 
                    ? `Diskon ${selectedReward.discountValue}%`
                    : `Diskon Rp ${selectedReward.discountValue.toLocaleString()}`}
                </p>
                {selectedReward.minOrderValue > 0 && (
                  <p className="text-xs text-gray-400 mt-1">
                    Min. transaksi Rp {selectedReward.minOrderValue.toLocaleString()}
                  </p>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowRedeemModal(false)}
                  className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-600 font-medium"
                >
                  Batal
                </button>
                <button
                  onClick={handleRedeem}
                  disabled={redeeming}
                  className="flex-1 py-3 bg-blue-500 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {redeeming ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    'Konfirmasi'
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Modal - Voucher Code */}
      <AnimatePresence>
        {redeemedVoucher && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setRedeemedVoucher(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className="text-center mb-4">
                <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                  Redeem Berhasil!
                </h3>
                <p className="text-gray-500 text-sm mt-1">
                  Voucher telah ditambahkan ke akun Anda
                </p>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 mb-4">
                <p className="text-sm text-gray-500 mb-2">Nama Voucher</p>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {redeemedVoucher.name}
                </p>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 mb-4">
                <p className="text-sm text-gray-500 mb-2">Kode Voucher</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-lg px-4 py-2 font-mono text-lg text-center text-gray-900 dark:text-white">
                    {redeemedVoucher.code}
                  </code>
                  <button
                    onClick={() => copyCode(redeemedVoucher.code)}
                    className="p-2 bg-blue-500 text-white rounded-lg"
                  >
                    {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                  </button>
                </div>
                {copied && (
                  <p className="text-sm text-green-600 mt-2 text-center">Berhasil disalin!</p>
                )}
              </div>

              <button
                onClick={() => setRedeemedVoucher(null)}
                className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium"
              >
                Tutup
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
