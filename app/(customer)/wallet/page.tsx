'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { 
  Wallet,
  ChevronLeft,
  Plus,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCw,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Filter
} from 'lucide-react'

interface WalletData {
  id?: number
  balance: number
  pendingBalance: number
  totalTopUp: number
  totalSpent: number
}

interface Transaction {
  id: number
  type: string
  amount: number
  description: string | null
  status: string
  referenceId: number | null
  referenceType: string | null
  createdAt: string
}

export default function WalletPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [wallet, setWallet] = useState<WalletData>({
    balance: 0,
    pendingBalance: 0,
    totalTopUp: 0,
    totalSpent: 0
  })
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [showFilters, setShowFilters] = useState(false)

  const fetchWallet = useCallback(async () => {
    try {
      setError(null)
      const response = await fetch('/api/customer/wallet')
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Gagal memuat data dompet')
      }
      
      const data = await response.json()
      setWallet(data.wallet || {
        balance: 0,
        pendingBalance: 0,
        totalTopUp: 0,
        totalSpent: 0
      })
      setTransactions(data.transactions || [])
    } catch (err) {
      console.error('Error fetching wallet:', err)
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan saat memuat data')
    } finally {
      setLoading(false)
      setIsRefreshing(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchWallet()
    } else if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, fetchWallet, router])

  const handleRefresh = () => {
    setIsRefreshing(true)
    fetchWallet()
  }

  const handleTopUp = () => {
    // Navigate to top up page
    router.push('/wallet/top-up')
  }

  const handleWithdraw = () => {
    // Check if balance is sufficient
    if (wallet.balance <= 0) {
      setError('Saldo tidak mencukupi untuk penarikan')
      return
    }
    // Navigate to withdraw page
    router.push('/wallet/withdraw')
  }

  const handleTransactionClick = (transaction: Transaction) => {
    // Navigate to transaction detail if applicable
    if (transaction.referenceId && transaction.referenceType === 'Delivery') {
      router.push(`/deliveries/${transaction.referenceId}`)
    }
  }

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'TOP_UP': return <ArrowDownLeft className="w-4 h-4" />
      case 'PAYMENT': return <ArrowUpRight className="w-4 h-4" />
      case 'REFUND': return <ArrowDownLeft className="w-4 h-4" />
      case 'WITHDRAWAL': return <ArrowUpRight className="w-4 h-4" />
      default: return <RefreshCw className="w-4 h-4" />
    }
  }

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'TOP_UP': return 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
      case 'PAYMENT': return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
      case 'REFUND': return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
      case 'WITHDRAWAL': return 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
      default: return 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'text-green-500'
      case 'PENDING': return 'text-yellow-500'
      case 'FAILED': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'COMPLETED': return 'Berhasil'
      case 'PENDING': return 'Pending'
      case 'FAILED': return 'Gagal'
      default: return status
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle className="w-3 h-3" />
      case 'PENDING': return <Clock className="w-3 h-3" />
      case 'FAILED': return <XCircle className="w-3 h-3" />
      default: return <Clock className="w-3 h-3" />
    }
  }

  // Filter transactions based on search and type
  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = searchQuery === '' || 
      (transaction.description?.toLowerCase().includes(searchQuery.toLowerCase())) ||
      transaction.type.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filterType === 'all' || transaction.type === filterType
    return matchesSearch && matchesFilter
  })

  // Show loading state
  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  // Redirect if not authenticated
  if (status === 'unauthenticated') {
    router.push('/login')
    return null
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
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Dompet Digital</h1>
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

      {/* Error Alert */}
      {error && (
        <div className="px-4 pt-4">
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
            <button 
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Balance Card */}
      <div className="p-4">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm opacity-80">Saldo Tersedia</span>
            <Wallet className="w-6 h-6 opacity-75" />
          </div>
          <p className="text-4xl font-bold mb-1">
            Rp {wallet.balance.toLocaleString()}
          </p>
          {wallet.pendingBalance > 0 && (
            <p className="text-sm opacity-70">
              + Rp {wallet.pendingBalance.toLocaleString()} pending
            </p>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={handleTopUp}
            className="flex items-center justify-center gap-2 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
          >
            <Plus className="w-5 h-5" />
            Top Up
          </button>
          <button 
            onClick={handleWithdraw}
            className="flex items-center justify-center gap-2 py-3 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-xl font-medium text-gray-700 dark:text-gray-300 transition-colors"
          >
            <ArrowUpRight className="w-5 h-5" />
            Tarik Dana
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-500">Total Top Up</p>
            <p className="font-semibold text-gray-900 dark:text-white">
              Rp {wallet.totalTopUp.toLocaleString()}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
            <p className="text-sm text-gray-500">Total Pengeluaran</p>
            <p className="font-semibold text-gray-900 dark:text-white">
              Rp {wallet.totalSpent.toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="px-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">Riwayat Transaksi</h3>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
          >
            <Filter className="w-4 h-4 text-gray-600 dark:text-gray-300" />
          </button>
        </div>
        
        {/* Search Bar */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari transaksi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        {/* Filter Dropdown */}
        {showFilters && (
          <div className="mb-3 p-3 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 mb-2">Filter Tipe Transaksi</p>
            <div className="flex flex-wrap gap-2">
              {[
                { value: 'all', label: 'Semua' },
                { value: 'TOP_UP', label: 'Top Up' },
                { value: 'PAYMENT', label: 'Pembayaran' },
                { value: 'REFUND', label: 'Refund' },
                { value: 'WITHDRAWAL', label: 'Penarikan' }
              ].map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setFilterType(filter.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    filterType === filter.value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        )}
        
        {filteredTransactions.length > 0 ? (
          <div className="space-y-2">
            {filteredTransactions.map((transaction) => (
              <div
                key={transaction.id}
                onClick={() => handleTransactionClick(transaction)}
                className={`bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm flex items-center gap-3 ${transaction.referenceId ? 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700' : ''}`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${getTransactionColor(transaction.type)}`}>
                  {getTransactionIcon(transaction.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                    {transaction.description || transaction.type.replace('_', ' ')}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(transaction.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    transaction.type === 'PAYMENT' || transaction.type === 'WITHDRAWAL' ? 'text-red-500' : 'text-green-500'
                  }`}>
                    {transaction.type === 'PAYMENT' || transaction.type === 'WITHDRAWAL' ? '-' : '+'}
                    Rp {Math.abs(transaction.amount).toLocaleString()}
                  </p>
                  <p className={`text-xs ${getStatusColor(transaction.status)} flex items-center justify-end gap-1`}>
                    {getStatusIcon(transaction.status)}
                    {getStatusLabel(transaction.status)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">Belum ada transaksi</p>
          </div>
        )}
      </div>
    </div>
  )
}
