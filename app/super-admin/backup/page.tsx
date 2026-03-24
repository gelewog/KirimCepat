'use client'

import { useState } from 'react'

export default function BackupPage() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleBackup = async () => {
    setLoading(true)
    setMessage(null)
    try {
      const response = await fetch('/api/backup', {
        method: 'GET',
      })
      
      if (!response.ok) {
        throw new Error('Failed to create backup')
      }
      
      const data = await response.json()
      
      // Create download
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `kirimcepat_backup_${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      
      setMessage({ type: 'success', text: 'Backup berhasil dibuat dan diunduh!' })
    } catch (error) {
      setMessage({ type: 'error', text: 'Gagal membuat backup' })
    } finally {
      setLoading(false)
    }
  }

  const handleRestore = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)
    
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File
    const mode = formData.get('mode') as string
    
    if (!file) {
      setMessage({ type: 'error', text: 'Pilih file backup terlebih dahulu' })
      setLoading(false)
      return
    }

    try {
      const text = await file.text()
      const data = JSON.parse(text)
      
      const response = await fetch('/api/backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data, mode }),
      })
      
      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to restore backup')
      }
      
      setMessage({ type: 'success', text: 'Backup berhasil direstore!' })
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Gagal merestore backup' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Backup & Restore</h1>

      {/* Message */}
      {message && (
        <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message.text}
        </div>
      )}

      {/* Backup Section */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Buat Backup</h2>
        <p className="text-gray-600 mb-4">
          Backup semua data sistem ke file JSON. File backup berisi data users, couriers, deliveries, customers, item types, dan konfigurasi.
        </p>
        <button
          onClick={handleBackup}
          disabled={loading}
          className="bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          {loading ? 'Memproses...' : '📥 Download Backup'}
        </button>
      </div>

      {/* Restore Section */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Restore Backup</h2>
        <p className="text-gray-600 mb-4">
          Restore data dari file backup JSON. Perhatian: Proses ini akan menimpa data yang ada.
        </p>
        
        <form onSubmit={handleRestore} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              File Backup (JSON)
            </label>
            <input
              type="file"
              name="file"
              accept=".json"
              required
              className="border border-gray-300 rounded-lg px-3 py-2 w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mode Restore
            </label>
            <select
              name="mode"
              className="border border-gray-300 rounded-lg px-3 py-2 w-full"
            >
              <option value="merge">Merge (Tambah data baru)</option>
              <option value="replace">Replace (Ganti semua data)</option>
            </select>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="bg-yellow-600 hover:bg-yellow-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            {loading ? 'Memproses...' : '📤 Restore Backup'}
          </button>
        </form>

        <div className="mt-4 p-4 bg-yellow-50 rounded-lg text-sm text-yellow-800">
          <strong>Perhatian:</strong> Mode Replace akan menghapus semua data yang ada dan menggantinya dengan data dari backup. Gunakan dengan hati-hati!
        </div>
      </div>
    </div>
  )
}
