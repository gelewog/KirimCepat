'use client'

import { useState, useEffect, useCallback } from 'react'
import { Plus, Search, Edit, Trash2, X, MapPin, Truck, DollarSign, Clock, Package } from 'lucide-react'

interface DeliveryRate {
  id: number
  originCity: string
  destinationCity: string
  serviceType: string
  basePrice: number
  pricePerKg: number
  pricePerKm: number
  estimatedDays: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

const serviceTypes = [
  { id: 'ECONOMY', name: 'Economy', description: '3-4 hari kerja', basePrice: 8000 },
  { id: 'REGULER', name: 'Reguler', description: '2-3 hari kerja', basePrice: 10000 },
  { id: 'EXPRESS', name: 'Express', description: '1 hari kerja', basePrice: 20000 },
  { id: 'SAME_DAY', name: 'Same Day', description: 'Hari yang sama', basePrice: 35000 }
]

export default function RatesPage() {
  const [rates, setRates] = useState<DeliveryRate[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingRate, setEditingRate] = useState<DeliveryRate | null>(null)
  const [formData, setFormData] = useState({
    originCity: '',
    destinationCity: '',
    serviceType: 'REGULER',
    basePrice: 10000,
    pricePerKg: 2000,
    pricePerKm: 0,
    estimatedDays: 3,
    isActive: true
  })
  const [saving, setSaving] = useState(false)

  const fetchRates = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/rates')
      const data = await res.json()
      if (data.rates) {
        setRates(data.rates)
      }
    } catch (error) {
      console.error('Error fetching rates:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRates()
  }, [fetchRates])

  const filteredRates = rates.filter(rate => 
    rate.originCity.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rate.destinationCity.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rate.serviceType.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    
    try {
      const url = editingRate 
        ? `/api/admin/rates?id=${editingRate.id}`
        : '/api/admin/rates'
      
      const res = await fetch(url, {
        method: editingRate ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        await fetchRates()
        setShowModal(false)
        setEditingRate(null)
        setFormData({
          originCity: '',
          destinationCity: '',
          serviceType: 'REGULER',
          basePrice: 10000,
          pricePerKg: 2000,
          pricePerKm: 0,
          estimatedDays: 3,
          isActive: true
        })
      }
    } catch (error) {
      console.error('Error saving rate:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus tarif ini?')) return
    
    try {
      await fetch(`/api/admin/rates?id=${id}`, { method: 'DELETE' })
      await fetchRates()
    } catch (error) {
      console.error('Error deleting rate:', error)
    }
  }

  const handleEdit = (rate: DeliveryRate) => {
    setEditingRate(rate)
    setFormData({
      originCity: rate.originCity,
      destinationCity: rate.destinationCity,
      serviceType: rate.serviceType,
      basePrice: rate.basePrice,
      pricePerKg: rate.pricePerKg,
      pricePerKm: rate.pricePerKm,
      estimatedDays: rate.estimatedDays,
      isActive: rate.isActive
    })
    setShowModal(true)
  }

  const toggleActive = async (rate: DeliveryRate) => {
    try {
      await fetch(`/api/admin/rates?id=${rate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...rate, isActive: !rate.isActive })
      })
      await fetchRates()
    } catch (error) {
      console.error('Error toggling rate:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Manajemen Tarif Pengiriman
              </h1>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Kelola tarif pengiriman per route dan layanan
              </p>
            </div>
            <button
              onClick={() => {
                setEditingRate(null)
                setFormData({
                  originCity: '',
                  destinationCity: '',
                  serviceType: 'REGULER',
                  basePrice: 10000,
                  pricePerKg: 2000,
                  pricePerKm: 0,
                  estimatedDays: 3,
                  isActive: true
                })
                setShowModal(true)
              }}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Tambah Tarif
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari tarif (kota asal, kota tujuan, atau layanan)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
          {serviceTypes.map((service) => (
            <div key={service.id} className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-900 dark:text-white">{service.name}</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">{service.description}</p>
              <p className="text-lg font-bold text-blue-600 mt-2">Rp {service.basePrice.toLocaleString()}</p>
            </div>
          ))}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto" />
              <p className="mt-2 text-gray-500">Memuat tarif...</p>
            </div>
          ) : filteredRates.length === 0 ? (
            <div className="p-8 text-center">
              <Package className="w-12 h-12 text-gray-300 mx-auto" />
              <p className="mt-2 text-gray-500">Tidak ada tarif ditemukan</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Asal</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tujuan</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Layanan</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Harga Dasar</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Per Kg</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Per Km</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Hari</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredRates.map((rate) => (
                    <tr key={rate.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-white">{rate.originCity}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-900 dark:text-white">{rate.destinationCity}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          rate.serviceType === 'SAME_DAY' ? 'bg-red-100 text-red-800' :
                          rate.serviceType === 'EXPRESS' ? 'bg-orange-100 text-orange-800' :
                          rate.serviceType === 'ECONOMY' ? 'bg-green-100 text-green-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {rate.serviceType}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-sm text-gray-900 dark:text-white">
                          <DollarSign className="w-3 h-3" />
                          {rate.basePrice.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-900 dark:text-white">
                          {rate.pricePerKg.toLocaleString()}/kg
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-sm text-gray-900 dark:text-white">
                          {rate.pricePerKm > 0 ? `${rate.pricePerKm.toLocaleString()}/km` : '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1 text-sm text-gray-900 dark:text-white">
                          <Clock className="w-3 h-3" />
                          {rate.estimatedDays} hari
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggleActive(rate)}
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            rate.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}
                        >
                          {rate.isActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(rate)}
                            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(rate.id)}
                            className="p-1 text-red-600 hover:bg-red-50 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowModal(false)} />
          <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
              <h2 className="text-lg font-semibold">
                {editingRate ? 'Edit Tarif' : 'Tambah Tarif Baru'}
              </h2>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kota Asal
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.originCity}
                    onChange={(e) => setFormData({ ...formData, originCity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    placeholder="Jakarta"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Kota Tujuan
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.destinationCity}
                    onChange={(e) => setFormData({ ...formData, destinationCity: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                    placeholder="Bandung"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tipe Layanan
                </label>
                <select
                  required
                  value={formData.serviceType}
                  onChange={(e) => setFormData({ ...formData, serviceType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                >
                  {serviceTypes.map((type) => (
                    <option key={type.id} value={type.id}>{type.name} - {type.description}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Harga Dasar
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.basePrice}
                    onChange={(e) => setFormData({ ...formData, basePrice: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Per Kg
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.pricePerKg}
                    onChange={(e) => setFormData({ ...formData, pricePerKg: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Per Km
                  </label>
                  <input
                    type="number"
                    value={formData.pricePerKm}
                    onChange={(e) => setFormData({ ...formData, pricePerKm: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Estimasi Hari
                </label>
                <input
                  type="number"
                  required
                  value={formData.estimatedDays}
                  onChange={(e) => setFormData({ ...formData, estimatedDays: parseInt(e.target.value) || 1 })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded border-gray-300"
                />
                <label htmlFor="isActive" className="text-sm text-gray-700 dark:text-gray-300">
                  Aktifkan tarif ini
                </label>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : editingRate ? 'Update' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
