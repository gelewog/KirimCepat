'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { 
  ChevronLeft,
  Wallet,
  Building,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowRight,
  Info
} from 'lucide-react'

interface WalletData {
  balance: number
  pendingBalance: number
}

const WITHDRAW_AMOUNTS = [
  { value: 50000, label: '50 Ribu' },
  { value: 100000, label: '100 Ribu' },
  { value: 200000, label: '200 Ribu' },
  { value: 500000, label: '500 Ribu' },
]

const BANK_ACCOUNTS = [
  { id: 'bca', name: 'Bank BCA', icon: Building, account: '1234567890', holder: 'JOHN DOE' },
  { id: 'bni', name: 'Bank BNI', icon: Building, account: '9876543210', holder: 'JOHN DOE' },
  { id: 'mandiri', name: 'Bank Mandiri', icon: Building, account: '5555666677', holder: 'JOHN DOE' },
  { id: 'bri', name: 'Bank BRI', icon: Building, account: '1122334455', holder: 'JOHN DOE' },
]

export default function WithdrawPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [wallet, setWallet] = useState<WalletData>({ balance: 0, pendingBalance: 0 })
  const [loading, setLoading] = useState(true)
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null)
  const [customAmount, setCustomAmount] = useState('')
  const [selectedAccount, setSelectedAccount] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'authenticated') {
      fetchWallet()
    } else if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const fetchWallet = async () => {
    try {
      const response = await fetch('/api/customer/wallet')
      if (response.ok) {
        const data = await response.json()
        setWallet(data.wallet || { balance: 0, pendingBalance: 0 })
      }
    } catch (err) {
      console.error('Error fetching wallet:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount)
    setCustomAmount('')
    setError(null)
  }

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, '')
    setCustomAmount(value)
    setSelectedAmount(null)
    setError(null)
  }

  const getFinalAmount = () => {
    if (selectedAmount) return selectedAmount
    if (customAmount) return parseInt(customAmount)
    return 0
  }

  const getAvailableBalance = () => wallet.balance - wallet.pendingBalance
  const getAdminFee = () => {
    const amount = getFinalAmount()
    return amount <= 0 ? 0 : (amount < 100000 ? 2500 : 5000)
  }
  const getTotalDeduction = () => getFinalAmount() + getAdminFee()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = getFinalAmount()
    const availableBalance = getAvailableBalance()
    const totalDeduction = getTotalDeduction()

    if (amount <= 0) {
      setError('Silakan pilih atau masukkan jumlah penarikan')
      return
    }
    if (!selectedAccount) {
      setError('Silakan pilih rekening tujuan')
      return
    }
    if (totalDeduction > availableBalance) {
      setError('Saldo tidak mencukupi (termasuk biaya admin)')
      return
    }

    setIsSubmitting(true)
    setError(null)

    try {
      const response = await fetch('/api/customer/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount,
          type: 'WITHDRAWAL',
          description: `Penarikan ke ${BANK_ACCOUNTS.find(a => a.id === selectedAccount)?.name}`,
          referenceType: 'WITHDRAWAL_REQUEST'
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Gagal membuat permintaan penarikan')
      }

      setSuccess(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatCurrency = (amount: number) => new Intl.NumberFormat('id-ID').format(amount)

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
      </div>
    )
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
        <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
          <div className="px-4 py-3 flex items-center gap-3">
            <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl">
              <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </button>
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Tarik Dana</h1>
          </div>
        </div>
        <div className="p-4 flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Permintaan Dikirim</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">Akan diproses dalam 1-3 hari kerja.</p>
            <button onClick={() => router.push('/wallet')} className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium">
              Kembali ke Dompet
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      <div className="sticky top-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800">
        <div className="px-4 py-3 flex items-center gap-3">
          <button onClick={() => router.back()} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl">
            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          </button>
          <h1 className="text-lg font-bold text-gray-900 dark:text-white">Tarik Dana</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="p-4">
          <div className="bg-gradient-to-br from-orange-500 to-orange-700 rounded-2xl p-4 text-white shadow-lg">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 opacity-75" />
              <span className="text-sm opacity-80">Saldo Available</span>
            </div>
            <p className="text-2xl font-bold">Rp {formatCurrency(getAvailableBalance())}</p>
          </div>
        </div>

        <div className="px-4 mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Pilih Jumlah</h3>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {WITHDRAW_AMOUNTS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => handleAmountSelect(item.value)}
                className={`py-3 rounded-xl font-medium ${selectedAmount === item.value ? 'bg-orange-500 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'}`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">Rp</span>
            <input
              type="text"
              value={customAmount}
              onChange={handleCustomAmountChange}
              placeholder="Jumlah lain"
              className="w-full py-3 pl-12 pr-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
            />
          </div>
        </div>

        {getFinalAmount() > 0 && (
          <div className="px-4 mb-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4">
              <div className="flex justify-between text-sm"><span>Jumlah</span><span>Rp {formatCurrency(getFinalAmount())}</span></div>
              <div className="flex justify-between text-sm"><span>Admin</span><span>Rp {formatCurrency(getAdminFee())}</span></div>
              <div className="flex justify-between font-semibold pt-2 border-t border-blue-200"><span>Total</span><span className="text-orange-600">Rp {formatCurrency(getTotalDeduction())}</span></div>
            </div>
          </div>
        )}

        <div className="px-4 mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Rekening Tujuan</h3>
          <div className="space-y-2">
            {BANK_ACCOUNTS.map((account) => (
              <button
                key={account.id}
                type="button"
                onClick={() => setSelectedAccount(account.id)}
                className={`w-full p-4 rounded-xl flex items-center gap-3 ${selectedAccount === account.id ? 'bg-orange-50 border-2 border-orange-500' : 'bg-white dark:bg-gray-800 border border-gray-200'}`}
              >
                <account.icon className="w-6 h-6" />
                <div className="flex-1 text-left">
                  <p className="font-medium">{account.name}</p>
                  <p className="text-sm text-gray-500">{account.account}</p>
                </div>
                {selectedAccount === account.id && <CheckCircle className="w-5 h-5 text-orange-500" />}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="px-4 mb-4">
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        )}

        <div className="px-4">
          <button
            type="submit"
            disabled={isSubmitting || (!selectedAmount && !customAmount)}
            className="w-full py-4 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 text-white rounded-xl font-medium flex items-center justify-center gap-2"
          >
            {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />}
            Tarik Dana Rp {getFinalAmount() || 0}
          </button>
        </div>
      </form>
    </div>
  )
}
