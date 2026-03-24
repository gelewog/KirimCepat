'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { 
  ChevronLeft,
  Smartphone,
  Monitor,
  Globe,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Loader2
} from 'lucide-react'

interface LoginHistory {
  id: string
  device: string
  browser: string
  ip: string
  location: string
  timestamp: string
  status: 'success' | 'failed'
}

// Mock data for demo
const mockLoginHistory: LoginHistory[] = [
  {
    id: '1',
    device: 'Smartphone',
    browser: 'Chrome Mobile 120',
    ip: '192.168.1.1',
    location: 'Jakarta, Indonesia',
    timestamp: '2024-01-15T10:30:00Z',
    status: 'success'
  },
  {
    id: '2',
    device: 'Desktop',
    browser: 'Chrome 120',
    ip: '192.168.1.2',
    location: 'Jakarta, Indonesia',
    timestamp: '2024-01-14T15:45:00Z',
    status: 'success'
  },
  {
    id: '3',
    device: 'Smartphone',
    browser: 'Safari Mobile',
    ip: '10.0.0.1',
    location: 'Bandung, Indonesia',
    timestamp: '2024-01-14T09:20:00Z',
    status: 'success'
  },
  {
    id: '4',
    device: 'Desktop',
    browser: 'Firefox 121',
    ip: '172.16.0.1',
    location: 'Surabaya, Indonesia',
    timestamp: '2024-01-13T20:15:00Z',
    status: 'failed'
  },
  {
    id: '5',
    device: 'Tablet',
    browser: 'Safari Mobile 17',
    ip: '192.168.2.1',
    location: 'Medan, Indonesia',
    timestamp: '2024-01-12T14:00:00Z',
    status: 'success'
  }
]

export default function LoginHistoryPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [loading, setLoading] = useState(false)
  const [loginHistory] = useState<LoginHistory[]>(mockLoginHistory)

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date)
  }

  const getDeviceIcon = (device: string) => {
    switch (device.toLowerCase()) {
      case 'smartphone':
        return Smartphone
      case 'desktop':
        return Monitor
      default:
        return Globe
    }
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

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
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Riwayat Login</h1>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Info Banner */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            Berikut adalah aktivitas login terakhir Anda. Jika Anda melihat aktivitas mencurigakan, segera ubah password Anda.
          </p>
        </div>

        {/* Login History List */}
        <div className="space-y-3">
          {loginHistory.map((item) => {
            const DeviceIcon = getDeviceIcon(item.device)
            
            return (
              <div 
                key={item.id}
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm"
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    item.status === 'success' 
                      ? 'bg-green-100 dark:bg-green-900/40' 
                      : 'bg-red-100 dark:bg-red-900/40'
                  }`}>
                    {item.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <DeviceIcon className="w-4 h-4 text-gray-500" />
                      <p className="font-medium text-gray-900 dark:text-white">
                        {item.device}
                      </p>
                      {item.status === 'failed' && (
                        <span className="text-xs px-2 py-0.5 bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 rounded-full">
                          Gagal
                        </span>
                      )}
                    </div>
                    
                    <p className="text-sm text-gray-500 mb-2">
                      {item.browser}
                    </p>
                    
                    <div className="flex flex-wrap gap-3 text-xs text-gray-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {item.location}
                      </span>
                      <span className="flex items-center gap-1">
                        IP: {item.ip}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatDate(item.timestamp)}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Load More */}
        <button
          className="w-full py-3 text-blue-500 font-medium text-sm"
        >
          Muat Lebih Banyak
        </button>
      </div>
    </div>
  )
}
