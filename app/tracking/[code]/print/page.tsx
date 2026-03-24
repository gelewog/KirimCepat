'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { 
  Package,
  MapPin,
  User,
  Phone,
  Calendar,
  Clock,
  CheckCircle,
  Truck,
  Box,
  Weight,
  Camera,
  Printer
} from 'lucide-react'

interface DeliveryLog {
  status: string
  note: string | null
  createdAt: string
}

interface DeliveryData {
  trackingCode: string
  status: string
  senderName: string
  senderPhone?: string
  senderAddress?: string
  receiverName: string
  receiverPhone: string
  destinationAddress: string
  destinationCity?: string
  itemType: string
  weight: number
  distance?: number
  estimatedDelivery: string | null
  createdAt: string
  courier: {
    name: string
    phone: string
    vehicleType: string
  } | null
  logs: DeliveryLog[]
  proofOfDelivery: {
    imageUrl: string
    deliveredAt: string
    receiverName?: string
    notes?: string
  } | null
}

const statusLabels: Record<string, string> = {
  MENUNGGU: 'Menunggu Kurir',
  DITUGASKAN: 'Kurir Ditugaskan',
  DIAMBIL: 'Paket Diambil',
  DALAM_PERJALANAN: 'Dalam Perjalanan',
  TIBA_CABANG: 'Tiba di Cabang',
  SORTIR: 'Sedang Disortir',
  SEDANG_DIKIRIM: 'Sedang Dikirim',
  TERKIRIM: 'Terkirim',
  GAGAL: 'Gagal Dikirim',
}

const statusColors: Record<string, string> = {
  MENUNGGU: 'text-yellow-600 bg-yellow-50',
  DITUGASKAN: 'text-blue-600 bg-blue-50',
  DIAMBIL: 'text-blue-600 bg-blue-50',
  DALAM_PERJALANAN: 'text-blue-600 bg-blue-50',
  TIBA_CABANG: 'text-purple-600 bg-purple-50',
  SORTIR: 'text-purple-600 bg-purple-50',
  SEDANG_DIKIRIM: 'text-orange-600 bg-orange-50',
  TERKIRIM: 'text-green-600 bg-green-50',
  GAGAL: 'text-red-600 bg-red-50',
}

export default function PrintTrackingPage() {
  const params = useParams()
  const code = params.code as string
  
  const [delivery, setDelivery] = useState<DeliveryData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        const response = await fetch(`/api/deliveries/track/${code}`)
        if (!response.ok) {
          throw new Error('Pengiriman tidak ditemukan')
        }
        const data = await response.json()
        setDelivery(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Terjadi kesalahan')
      } finally {
        setLoading(false)
      }
    }

    if (code) {
      fetchDelivery()
    }
  }, [code])

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  }

  const formatShortDate = (dateString: string) => {
    const date = new Date(dateString)
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date)
  }

  const handlePrint = () => {
    window.print()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Memuat data...</p>
        </div>
      </div>
    )
  }

  if (error || !delivery) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600">{error || 'Data tidak ditemukan'}</p>
        </div>
      </div>
    )
  }

  const statusConfig = statusColors[delivery.status] || 'text-gray-600 bg-gray-50'
  const statusLabel = statusLabels[delivery.status] || delivery.status

  return (
    <div className="min-h-screen bg-white">
      {/* Print Button - Hidden when printing */}
      <div className="no-print fixed top-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => window.history.back()}
          className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          Kembali
        </button>
        <button
          onClick={handlePrint}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
        >
          <Printer className="w-4 h-4" />
          Cetak
        </button>
      </div>

      <div className="max-w-3xl mx-auto p-8">
        {/* Header */}
        <div className="text-center mb-8 border-b pb-6">
          <h1 className="text-2xl font-bold text-gray-900">KIRIM CEPAT</h1>
          <p className="text-gray-500 text-sm">Bukti Pengiriman / Resi</p>
        </div>

        {/* Tracking Info */}
        <div className="bg-gray-50 rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-500">Nomor Resi</p>
              <p className="text-2xl font-bold text-gray-900">{delivery.trackingCode}</p>
            </div>
            <div className={`px-4 py-2 rounded-full ${statusConfig}`}>
              <span className="font-semibold">{statusLabel}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Tanggal Kirim</p>
              <p className="font-medium">{formatShortDate(delivery.createdAt)}</p>
            </div>
            {delivery.estimatedDelivery && (
              <div>
                <p className="text-gray-500">Estimasi Tiba</p>
                <p className="font-medium">{formatShortDate(delivery.estimatedDelivery)}</p>
              </div>
            )}
          </div>
        </div>

        {/* Sender & Receiver */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          {/* Sender */}
          <div className="border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-blue-100 rounded-lg">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Pengirim</h3>
            </div>
            <p className="font-medium text-gray-900">{delivery.senderName}</p>
            {delivery.senderPhone && (
              <p className="text-sm text-gray-600 mt-1">{delivery.senderPhone}</p>
            )}
            {delivery.senderAddress && (
              <p className="text-sm text-gray-600 mt-1">{delivery.senderAddress}</p>
            )}
          </div>

          {/* Receiver */}
          <div className="border rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <div className="p-1.5 bg-green-100 rounded-lg">
                <MapPin className="w-4 h-4 text-green-600" />
              </div>
              <h3 className="font-semibold text-gray-900">Penerima</h3>
            </div>
            <p className="font-medium text-gray-900">{delivery.receiverName}</p>
            <p className="text-sm text-gray-600 mt-1">{delivery.receiverPhone}</p>
            <p className="text-sm text-gray-600 mt-1">{delivery.destinationAddress}</p>
            {delivery.destinationCity && (
              <p className="text-sm text-gray-600">{delivery.destinationCity}</p>
            )}
          </div>
        </div>

        {/* Package Details */}
        <div className="border rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-3">Detail Paket</h3>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-gray-500">Jenis</p>
                <p className="font-medium">{delivery.itemType}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Weight className="w-4 h-4 text-gray-400" />
              <div>
                <p className="text-gray-500">Berat</p>
                <p className="font-medium">{delivery.weight} kg</p>
              </div>
            </div>
            {delivery.distance && (
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="text-gray-500">Jarak</p>
                  <p className="font-medium">{delivery.distance} km</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Courier Info */}
        {delivery.courier && (
          <div className="border rounded-xl p-4 mb-6">
            <h3 className="font-semibold text-gray-900 mb-3">Informasi Kurir</h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Truck className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="font-medium text-gray-900">{delivery.courier.name}</p>
                <p className="text-sm text-gray-600">{delivery.courier.vehicleType}</p>
                <p className="text-sm text-gray-600">{delivery.courier.phone}</p>
              </div>
            </div>
          </div>
        )}

        {/* Timeline / Riwayat */}
        <div className="border rounded-xl p-4 mb-6">
          <h3 className="font-semibold text-gray-900 mb-4">Riwayat Pengiriman</h3>
          <div className="space-y-4">
            {delivery.logs
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map((log, index) => (
                <div key={index} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-green-500' : 'bg-gray-300'}`} />
                    {index < delivery.logs.length - 1 && (
                      <div className="w-0.5 h-full bg-gray-200 mt-1" />
                    )}
                  </div>
                  <div className="flex-1 pb-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-900">
                        {statusLabels[log.status] || log.status}
                      </p>
                      <p className="text-sm text-gray-500">{formatDate(log.createdAt)}</p>
                    </div>
                    {log.note && (
                      <p className="text-sm text-gray-600 mt-0.5">{log.note}</p>
                    )}
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Proof of Delivery */}
        {delivery.proofOfDelivery && (
          <div className="border rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Camera className="w-4 h-4 text-gray-400" />
              <h3 className="font-semibold text-gray-900">Bukti Pengiriman</h3>
            </div>
            <div className="flex gap-4">
              <img
                src={delivery.proofOfDelivery.imageUrl}
                alt="Bukti Pengiriman"
                className="w-32 h-32 object-cover rounded-lg border"
              />
              <div>
                <p className="text-sm text-gray-600">
                  Diterima oleh: <span className="font-medium text-gray-900">{delivery.proofOfDelivery.receiverName || delivery.receiverName}</span>
                </p>
                <p className="text-sm text-gray-600 mt-1">
                  Waktu: {formatDate(delivery.proofOfDelivery.deliveredAt)}
                </p>
                {delivery.proofOfDelivery.notes && (
                  <p className="text-sm text-gray-600 mt-1">
                    Catatan: {delivery.proofOfDelivery.notes}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-sm text-gray-500 pt-6 border-t">
          <p>Dicetak pada {formatDate(new Date().toISOString())}</p>
          <p className="mt-1">www.kirim-cepat.com</p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: white !important;
          }
          .print\\:hidden {
            display: none !important;
          }
        }
      `}</style>
    </div>
  )
}
