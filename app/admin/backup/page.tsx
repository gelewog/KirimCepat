'use client'

import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  Database, 
  Download, 
  Upload, 
  RefreshCw, 
  Check, 
  AlertCircle,
  Clock,
  Lock,
  FileJson,
  Trash2,
  Shield,
  AlertTriangle,
  Server,
  HardDrive
} from 'lucide-react'

interface BackupInfo {
  lastBackup: string | null
  lastBackupSize: number | null
  lastBackupRecords: number | null
}

export default function BackupPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const [loading, setLoading] = useState(false)
  const [backupInfo, setBackupInfo] = useState<BackupInfo>({
    lastBackup: null,
    lastBackupSize: null,
    lastBackupRecords: null
  })
  const [showRestoreModal, setShowRestoreModal] = useState(false)
  const [restoreMode, setRestoreMode] = useState<'merge' | 'replace'>('merge')
  const [restoreFile, setRestoreFile] = useState<File | null>(null)
  const [restoreLoading, setRestoreLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (session) {
      // Load last backup info from localStorage (in real app, this would come from API)
      const lastBackup = localStorage.getItem('lastBackup')
      if (lastBackup) {
        const parsed = JSON.parse(lastBackup)
        setBackupInfo(parsed)
      }
    }
  }, [session])

  const handleCreateBackup = async () => {
    setLoading(true)
    setMessage(null)
    
    try {
      const response = await fetch('/api/backup', {
        method: 'GET'
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Gagal membuat backup')
      }
      
      const data = await response.json()
      
      // Download the backup file
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `backup_${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
      
      // Save backup info
      const info = {
        lastBackup: new Date().toISOString(),
        lastBackupSize: blob.size,
        lastBackupRecords: data.data?.users?.length || 0
      }
      localStorage.setItem('lastBackup', JSON.stringify(info))
      setBackupInfo(info)
      
      setMessage({ 
        type: 'success', 
        text: 'Backup berhasil dibuat dan di-download!' 
      })
    } catch (error: any) {
      console.error('Error creating backup:', error)
      setMessage({ 
        type: 'error', 
        text: error.message || 'Terjadi kesalahan saat membuat backup' 
      })
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setRestoreFile(e.target.files[0])
    }
  }

  const handleRestore = async () => {
    if (!restoreFile) {
      setMessage({ type: 'error', text: 'Pilih file backup terlebih dahulu' })
      return
    }
    
    setRestoreLoading(true)
    setMessage(null)
    
    try {
      const fileContent = await restoreFile.text()
      const backupData = JSON.parse(fileContent)
      
      if (!backupData.version) {
        throw new Error('File backup tidak valid')
      }
      
      const response = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          data: backupData,
          mode: restoreMode
        })
      })
      
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Gagal merestore backup')
      }
      
      setMessage({ 
        type: 'success', 
        text: `Backup berhasil direstore dengan mode ${restoreMode === 'merge' ? 'Merge' : 'Replace'}!` 
      })
      setShowRestoreModal(false)
      setRestoreFile(null)
    } catch (error: any) {
      console.error('Error restoring backup:', error)
      setMessage({ 
        type: 'error', 
        text: error.message || 'Terjadi kesalahan saat merestore backup' 
      })
    } finally {
      setRestoreLoading(false)
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 
            border-indigo-200 border-t-indigo-600"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-8 w-8 bg-indigo-600 rounded-full animate-pulse"></div>
          </div>
        </div>
      </div>
    )
  }

  // Check if user is SUPER_ADMIN
  if (session?.user?.role !== 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Akses Ditolak
          </h2>
          <p className="text-gray-500">
            Halaman backup hanya dapat diakses oleh Super Admin.
          </p>
        </div>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6 p-6"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <motion.h1 
            initial={{ x: -20 }}
            animate={{ x: 0 }}
            className="text-3xl font-bold bg-gradient-to-r from-indigo-600 
                to-purple-600 bg-clip-text text-transparent flex items-center gap-3"
          >
            <Database className="w-8 h-8 text-indigo-600" />
            Backup & Restore
          </motion.h1>
          <p className="text-gray-500 mt-1">
            Cadangkan dan pulihkan data sistem
          </p>
        </div>
      </div>

      {/* Warning Banner */}
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 
        dark:border-red-800 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
        <div>
          <h3 className="font-medium text-red-800 dark:text-red-200">
            Peringatan Penting
          </h3>
          <p className="text-sm text-red-700 dark:text-red-300 mt-1">
            Fitur backup dan restore hanya dapat diakses oleh Super Admin. 
            Restore dengan mode "Replace" akan menghapus semua data yang ada! 
            Gunakan dengan hati-hati.
          </p>
        </div>
      </div>

      {/* Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`border rounded-xl p-4 flex items-center gap-3 ${
            message.type === 'success' 
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
              : 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
          }`}
        >
          {message.type === 'success' ? (
            <Check className="w-5 h-5 text-green-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600" />
          )}
          <p className={message.type === 'success' 
            ? 'text-green-800 dark:text-green-200' 
            : 'text-red-800 dark:text-red-200'
          }>
            {message.text}
          </p>
        </motion.div>
      )}

      {/* Last Backup Info */}
      {backupInfo.lastBackup && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Backup Terakhir
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Tanggal</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {new Date(backupInfo.lastBackup).toLocaleString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Ukuran File</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {backupInfo.lastBackupSize ? formatBytes(backupInfo.lastBackupSize) : '-'}
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4">
              <p className="text-sm text-gray-500">Jumlah Record</p>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {backupInfo.lastBackupRecords || '-'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Action Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Backup */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 
              rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30">
              <Download className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Buat Backup
              </h2>
              <p className="text-sm text-gray-500">
                Ekspor semua data sistem ke file JSON
              </p>
            </div>
          </div>
          
          <ul className="space-y-3 mb-6">
            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Check className="w-4 h-4 text-green-500" />
              Semua data user dan kurir
            </li>
            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Check className="w-4 h-4 text-green-500" />
              Data pengiriman dan pelanggan
            </li>
            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Check className="w-4 h-4 text-green-500" />
              Konfigurasi sistem
            </li>
          </ul>
          
          <button
            onClick={handleCreateBackup}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 
              bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl hover:scale-105 
              disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Membuat Backup...</span>
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                <span>Download Backup Sekarang</span>
              </>
            )}
          </button>
        </div>

        {/* Restore Backup */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 
              rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Upload className="w-7 h-7 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Restore Backup
              </h2>
              <p className="text-sm text-gray-500">
                Pulihkan data dari file backup
              </p>
            </div>
          </div>
          
          <ul className="space-y-3 mb-6">
            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Check className="w-4 h-4 text-green-500" />
              Merge: Tambah/update data
            </li>
            <li className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Replace: Hapus semua & ganti
            </li>
          </ul>
          
          <button
            onClick={() => setShowRestoreModal(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 
              bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl 
              transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            <Upload className="w-5 h-5" />
            <span>Restore dari File</span>
          </button>
        </div>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
            <Server className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Database</p>
            <p className="font-semibold text-gray-900 dark:text-white">MySQL</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
            <FileJson className="w-6 h-6 text-purple-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Format</p>
            <p className="font-semibold text-gray-900 dark:text-white">JSON</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 
          dark:border-gray-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
            <Shield className="w-6 h-6 text-green-600" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Akses</p>
            <p className="font-semibold text-gray-900 dark:text-white">Super Admin Only</p>
          </div>
        </div>
      </div>

      {/* Restore Modal */}
      {showRestoreModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-lg w-full"
          >
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Upload className="w-5 h-5" />
                Restore Backup
              </h3>
            </div>
            
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Pilih File Backup
                </label>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileSelect}
                  ref={fileInputRef}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 
                    rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
                    focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
                {restoreFile && (
                  <p className="text-sm text-green-600 mt-2">
                    File dipilih: {restoreFile.name}
                  </p>
                )}
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Mode Restore
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 border border-gray-200 
                    dark:border-gray-700 rounded-xl cursor-pointer hover:bg-gray-50 
                    dark:hover:bg-gray-700/50">
                    <input
                      type="radio"
                      name="restoreMode"
                      value="merge"
                      checked={restoreMode === 'merge'}
                      onChange={() => setRestoreMode('merge')}
                      className="w-4 h-4 text-indigo-600"
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Merge</p>
                      <p className="text-sm text-gray-500">Tambah dan update data tanpa menghapus</p>
                    </div>
                  </label>
                  <label className="flex items-center gap-3 p-3 border border-red-200 
                    dark:border-red-800 rounded-xl cursor-pointer hover:bg-red-50 
                    dark:hover:bg-red-900/20">
                    <input
                      type="radio"
                      name="restoreMode"
                      value="replace"
                      checked={restoreMode === 'replace'}
                      onChange={() => setRestoreMode('replace')}
                      className="w-4 h-4 text-red-600"
                    />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Replace</p>
                      <p className="text-sm text-red-500">Hapus semua data dan ganti dengan backup</p>
                    </div>
                  </label>
                </div>
              </div>
              
              {restoreMode === 'replace' && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 
                  dark:border-red-800 rounded-xl p-4">
                  <p className="text-sm text-red-700 dark:text-red-300">
                    <strong>Peringatan:</strong> Mode Replace akan menghapus semua data yang ada 
                    dan menggantinya dengan data dari backup. Tindakan ini tidak dapat dibatalkan!
                  </p>
                </div>
              )}
            </div>
            
            <div className="p-4 border-t border-gray-200 dark:border-gray-700 
              flex justify-end gap-3">
              <button
                onClick={() => {
                  setShowRestoreModal(false)
                  setRestoreFile(null)
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 
                  text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 
                  dark:hover:bg-gray-700 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleRestore}
                disabled={!restoreFile || restoreLoading}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r 
                  from-blue-600 to-indigo-600 text-white rounded-xl 
                  transition-all hover:scale-105 disabled:opacity-50"
              >
                {restoreLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Merestore...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Restore</span>
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </motion.div>
  )
}
