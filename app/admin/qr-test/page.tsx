'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import QRCode from 'qrcode'
import { 
  QrCode, 
  Printer, 
  Copy, 
  RefreshCw, 
  Package,
  Truck,
  CheckCircle,
  Clock,
  Search,
  Plus,
  Download
} from 'lucide-react'

interface Delivery {
  id: string
  trackingCode: string
  status: string
  senderName: string
  receiverName: string
  destinationAddress: string
  itemType: string
  weight: number
  createdAt: string
}

export default function QRGeneratorPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [deliveries, setDeliveries] = useState<Delivery[]>([])
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null)
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('')
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [generating, setGenerating] = useState(false)

  // Fetch deliveries
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    } else if (status === 'authenticated') {
      fetchDeliveries()
    }
  }, [status, router])

  const fetchDeliveries = async () => {
    try {
      const response = await fetch('/api/deliveries')
      const data = await response.json()
      if (response.ok) {
        setDeliveries(data)
        if (data.length > 0) {
          setSelectedDelivery(data[0])
        }
      }
    } catch (error) {
      console.error('Error fetching deliveries:', error)
    } finally {
      setLoading(false)
    }
  }

  // Generate QR code when delivery is selected
  useEffect(() => {
    if (selectedDelivery) {
      generateQRCode(selectedDelivery.trackingCode)
    }
  }, [selectedDelivery])

  const generateQRCode = async (trackingCode: string) => {
    setGenerating(true)
    try {
      // Generate QR code as data URL
      const url = await QRCode.toDataURL(trackingCode, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      })
      setQrCodeUrl(url)
    } catch (error) {
      console.error('Error generating QR code:', error)
    } finally {
      setGenerating(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Filter deliveries based on search
  }

  const filteredDeliveries = deliveries.filter(d => 
    d.trackingCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.senderName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.receiverName.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const copyToClipboard = () => {
    if (selectedDelivery) {
      navigator.clipboard.writeText(selectedDelivery.trackingCode)
      alert('Kode tracking disalin!')
    }
  }

  const printQR = () => {
    const printWindow = window.open('', '_blank')
    if (printWindow && qrCodeUrl) {
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code - ${selectedDelivery?.trackingCode}</title>
            <style>
              body {
                font-family: Arial, sans-serif;
                text-align: center;
                padding: 40px;
              }
              .qr-container {
                display: inline-block;
                padding: 20px;
                border: 2px solid #000;
                border-radius: 10px;
              }
              img {
                width: 200px;
                height: 200px;
              }
              .tracking-code {
                font-size: 24px;
                font-weight: bold;
                margin-top: 20px;
                font-family: monospace;
              }
              .info {
                margin-top: 10px;
                font-size: 14px;
                color: #666;
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <img src="${qrCodeUrl}" alt="QR Code" />
              <div class="tracking-code">${selectedDelivery?.trackingCode}</div>
              <div class="info">Scan untuk menerima job</div>
            </div>
            <script>
              window.onload = function() {
                window.print();
              }
            </script>
          </body>
        </html>
      `)
      printWindow.document.close()
    }
  }

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
      MENUNGGU: { color: 'text-gray-600', bg: 'bg-gray-100', label: 'Menunggu' },
      DITUGASKAN: { color: 'text-blue-600', bg: 'bg-blue-100', label: 'Ditugaskan' },
      DITERIMA: { color: 'text-purple-600', bg: 'bg-purple-100', label: 'Diterima' },
      DIAMBIL: { color: 'text-indigo-600', bg: 'bg-indigo-100', label: 'Diambil' },
      DALAM_PERJALANAN: { color: 'text-yellow-600', bg: 'bg-yellow-100', label: 'Dalam Perjalanan' },
      SEDANG_DIKIRIM: { color: 'text-orange-600', bg: 'bg-orange-100', label: 'Sedang Dikirim' },
      MENUJU_TUJUAN: { color: 'text-amber-600', bg: 'bg-amber-100', label: 'Menuju Tujuan' },
      TERKIRIM: { color: 'text-green-600', bg: 'bg-green-100', label: 'Terkirim' },
      GAGAL: { color: 'text-red-600', bg: 'bg-red-100', label: 'Gagal' }
    }
    
    const config = statusConfig[status] || { color: 'text-gray-600', bg: 'bg-gray-100', label: status }
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.bg} ${config.color}`}>
        {config.label}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <QrCode className="w-8 h-8 text-blue-500" />
            Generator QR Code Test
          </h1>
          <p className="text-gray-600 mt-1">
            Generate QR code untuk menguji fitur scan QR di aplikasi kurir
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Delivery List */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Pilih Pengiriman</h2>
              <span className="text-sm text-gray-500">{deliveries.length} pengiriman</span>
            </div>

            {/* Search */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Cari kode resi, nama pengirim/penerima..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </form>

            {/* Delivery List */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {filteredDeliveries.map((delivery) => (
                <div
                  key={delivery.id}
                  onClick={() => setSelectedDelivery(delivery)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedDelivery?.id === delivery.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono font-medium text-gray-900">
                      {delivery.trackingCode}
                    </span>
                    {getStatusBadge(delivery.status)}
                  </div>
                  <div className="text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Package className="w-3 h-3" />
                      {delivery.senderName} → {delivery.receiverName}
                    </div>
                  </div>
                </div>
              ))}
              
              {filteredDeliveries.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Tidak ada pengiriman ditemukan</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: QR Code Preview */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">QR Code Preview</h2>
            
            {selectedDelivery ? (
              <div className="flex flex-col items-center">
                {/* QR Code Canvas */}
                <div className="bg-white p-4 rounded-xl border-2 border-gray-200 mb-4">
                  {generating ? (
                    <div className="w-[300px] h-[300px] flex items-center justify-center">
                      <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
                    </div>
                  ) : qrCodeUrl ? (
                    <img 
                      src={qrCodeUrl} 
                      alt="QR Code" 
                      className="w-[300px] h-[300px]" 
                    />
                  ) : (
                    <div className="w-[300px] h-[300px] flex items-center justify-center bg-gray-100">
                      <QrCode className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Tracking Code */}
                <div className="text-center mb-4">
                  <p className="text-sm text-gray-500">Kode Tracking</p>
                  <p className="text-2xl font-mono font-bold text-gray-900">
                    {selectedDelivery.trackingCode}
                  </p>
                </div>

                {/* Delivery Info */}
                <div className="w-full bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-gray-500">Pengirim</p>
                      <p className="font-medium">{selectedDelivery.senderName}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Penerima</p>
                      <p className="font-medium">{selectedDelivery.receiverName}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Jenis</p>
                      <p className="font-medium">{selectedDelivery.itemType}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Berat</p>
                      <p className="font-medium">{selectedDelivery.weight} kg</p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 w-full">
                  <button
                    onClick={copyToClipboard}
                    className="flex-1 flex items-center justify-center gap-2 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                    Copy Kode
                  </button>
                  <button
                    onClick={printQR}
                    className="flex-1 flex items-center justify-center gap-2 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                    Cetak QR
                  </button>
                </div>

                {/* Instructions */}
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                  <p className="font-medium mb-1">Cara Menguji:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Klik "Cetak QR" untuk print/cetak QR code</li>
                    <li>Buka aplikasi kurir di HP</li>
                    <li>Pergi ke halaman Scan QR</li>
                    <li>Arahkan kamera ke QR code yang dicetak</li>
                    <li>Job akan muncul jika QR valid</li>
                  </ol>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-[400px] text-gray-500">
                <QrCode className="w-16 h-16 mb-4 opacity-50" />
                <p>Pilih pengiriman untuk generate QR code</p>
              </div>
            )}
          </div>
        </div>

        {/* Sample QR Codes for Quick Testing */}
        <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Sample QR Codes (Tanpa Database)</h2>
          <p className="text-sm text-gray-500 mb-4">
            Gunakan kode berikut untuk testing cepat tanpa perlu memilih dari database:
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {['KRM202601TEST1', 'KRM202601TEST2', 'DEMO123456', 'TESTQR001'].map((code) => (
              <div
                key={code}
                onClick={() => {
                  const delivery = deliveries.find(d => d.trackingCode === code)
                  if (delivery) {
                    setSelectedDelivery(delivery)
                  } else {
                    // Create a mock delivery for testing
                    setSelectedDelivery({
                      id: 'test',
                      trackingCode: code,
                      status: 'MENUNGGU',
                      senderName: 'Test Sender',
                      receiverName: 'Test Receiver',
                      destinationAddress: 'Test Address',
                      itemType: 'Dokumen',
                      weight: 1,
                      createdAt: new Date().toISOString()
                    })
                  }
                }}
                className="p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-all"
              >
                <p className="font-mono font-medium text-center">{code}</p>
                <p className="text-xs text-center text-gray-500 mt-1">Klik untuk generate</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
