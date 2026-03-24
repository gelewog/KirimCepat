'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  ChevronLeft,
  User,
  Bell,
  Shield,
  HelpCircle,
  Info,
  Moon,
  Sun,
  Mail,
  MessageSquare,
  LogOut,
  ChevronRight,
  ChevronDown,
  Clock,
  Loader2,
  X
} from 'lucide-react'

interface CustomerSettings {
  darkMode: boolean
  language: string
  pushEnabled: boolean
  emailEnabled: boolean
  smsEnabled: boolean
  quietModeStart: string | null
  quietModeEnd: string | null
}

export default function SettingsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [settings, setSettings] = useState<CustomerSettings>({
    darkMode: false,
    language: 'id',
    pushEnabled: true,
    emailEnabled: true,
    smsEnabled: false,
    quietModeStart: null,
    quietModeEnd: null
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const [showLanguageModal, setShowLanguageModal] = useState(false)
  const [showQuietModeModal, setShowQuietModeModal] = useState(false)

  // Load dark mode from localStorage on mount
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode')
    if (savedDarkMode === 'true') {
      document.documentElement.classList.add('dark')
      setSettings(prev => ({ ...prev, darkMode: true }))
    }
  }, [])

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fetchSettings = useCallback(async () => {
    try {
      const response = await fetch('/api/customer/settings')
      if (response.ok) {
        const data = await response.json()
        if (data.settings) {
          setSettings(data.settings)
          // Apply dark mode from server
          if (data.settings.darkMode) {
            document.documentElement.classList.add('dark')
            localStorage.setItem('darkMode', 'true')
          }
        }
      } else {
        showToast('Gagal memuat pengaturan', 'error')
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
      showToast('Gagal memuat pengaturan', 'error')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchSettings()
    }
  }, [status, fetchSettings])

  const updateSetting = async (key: keyof CustomerSettings, value: any) => {
    const previousSettings = { ...settings }
    setSaving(true)
    
    // Optimistic update
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)

    try {
      const response = await fetch('/api/customer/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: value })
      })

      if (!response.ok) {
        throw new Error('Failed to update')
      }

      // Update dark mode class and localStorage
      if (key === 'darkMode') {
        if (value) {
          document.documentElement.classList.add('dark')
          localStorage.setItem('darkMode', 'true')
        } else {
          document.documentElement.classList.remove('dark')
          localStorage.setItem('darkMode', 'false')
        }
      }

      showToast('Pengaturan berhasil disimpan', 'success')
    } catch (error) {
      console.error('Error updating setting:', error)
      // Rollback on error
      setSettings(previousSettings)
      showToast('Gagal menyimpan pengaturan', 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    if (confirm('Apakah Anda yakin ingin keluar?')) {
      await signOut({ callbackUrl: '/login' })
    }
  }

  const menuItems = [
    {
      section: 'Akun',
      items: [
        {
          icon: User,
          label: 'Profil',
          description: 'Ubah informasi pribadi',
          onClick: () => router.push('/profile')
        },
        {
          icon: Shield,
          label: 'Keamanan',
          description: 'Ubah password & PIN',
          onClick: () => router.push('/settings/security')
        }
      ]
    },
    {
      section: 'Notifikasi',
      items: [
        {
          icon: Bell,
          label: 'Push Notifikasi',
          description: 'Notifikasi di aplikasi',
          type: 'toggle',
          value: settings.pushEnabled,
          onChange: (value: boolean) => updateSetting('pushEnabled', value)
        },
        {
          icon: Mail,
          label: 'Email',
          description: 'Notifikasi via email',
          type: 'toggle',
          value: settings.emailEnabled,
          onChange: (value: boolean) => updateSetting('emailEnabled', value)
        },
        {
          icon: MessageSquare,
          label: 'SMS',
          description: 'Notifikasi via SMS',
          type: 'toggle',
          value: settings.smsEnabled,
          onChange: (value: boolean) => updateSetting('smsEnabled', value)
        },
        {
          icon: Clock,
          label: 'Mode Senyap',
          description: settings.quietModeStart && settings.quietModeEnd 
            ? `${settings.quietModeStart} - ${settings.quietModeEnd}` 
            : 'Nonaktif',
          type: 'button',
          onClick: () => setShowQuietModeModal(true)
        }
      ]
    },
    {
      section: 'Tampilan',
      items: [
        {
          icon: settings.darkMode ? Moon : Sun,
          label: 'Mode Gelap',
          description: 'Tampilan lebih nyaman di malam hari',
          type: 'toggle',
          value: settings.darkMode,
          onChange: (value: boolean) => updateSetting('darkMode', value)
        },
        {
          icon: ChevronDown,
          label: 'Bahasa',
          description: settings.language === 'id' ? 'Indonesia' : settings.language === 'en' ? 'English' : settings.language,
          type: 'button',
          onClick: () => setShowLanguageModal(true)
        }
      ]
    },
    {
      section: 'Bantuan',
      items: [
        {
          icon: HelpCircle,
          label: 'Pusat Bantuan',
          description: 'FAQ & kontak dukungan',
          onClick: () => router.push('/customer-help')
        },
        {
          icon: Info,
          label: 'Tentang Aplikasi',
          description: 'Versi & info lainnya',
          onClick: () => router.push('/about')
        }
      ]
    }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 pb-24">
      {/* Toast Notification */}
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl shadow-lg ${
            toast.type === 'success' 
              ? 'bg-green-500 text-white' 
              : 'bg-red-500 text-white'
          }`}
        >
          {toast.message}
        </motion.div>
      )}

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
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Pengaturan</h1>
          </div>
          {saving && (
            <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
          )}
        </div>
      </div>

      {/* Settings List */}
      <div className="p-4 space-y-6">
        {menuItems.map((section) => (
          <div key={section.section}>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
              {section.section}
            </h3>
            <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm">
              {section.items.map((item, index) => (
                <button
                  key={item.label}
                  onClick={'onClick' in item ? item.onClick : undefined}
                  className={`w-full flex items-center gap-4 p-4 ${
                    index < section.items.length - 1 
                      ? 'border-b border-gray-100 dark:border-gray-700' 
                      : ''
                  }`}
                >
                  <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                    <item.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                  </div>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {item.label}
                    </p>
                    {'description' in item && (
                      <p className="text-sm text-gray-500">
                        {item.description}
                      </p>
                    )}
                  </div>
                  {'type' in item && item.type === 'toggle' ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        item.onChange(!item.value)
                      }}
                      className={`relative w-12 h-6 rounded-full transition-colors ${
                        item.value ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <motion.div
                        animate={{ x: item.value ? 24 : 2 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
                      />
                    </button>
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </button>
              ))}
            </div>
          </div>
        ))}

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-4 p-4 bg-red-50 dark:bg-red-900/20 rounded-2xl"
        >
          <div className="w-10 h-10 bg-red-100 dark:bg-red-900/40 rounded-xl flex items-center justify-center">
            <LogOut className="w-5 h-5 text-red-500" />
          </div>
          <p className="font-medium text-red-600 dark:text-red-400">Keluar</p>
        </button>
      </div>

      {/* Language Modal */}
      {showLanguageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50" 
            onClick={() => setShowLanguageModal(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-sm"
          >
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Pilih Bahasa
            </h2>
            <div className="space-y-2">
              {[
                { code: 'id', name: 'Indonesia' },
                { code: 'en', name: 'English' }
              ].map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => {
                    updateSetting('language', lang.code)
                    setShowLanguageModal(false)
                  }}
                  className={`w-full flex items-center justify-between p-4 rounded-xl transition-colors ${
                    settings.language === lang.code
                      ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <span className="font-medium text-gray-900 dark:text-white">
                    {lang.name}
                  </span>
                  {settings.language === lang.code && (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center"
                    >
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    </motion.div>
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {/* Quiet Mode Modal */}
      {showQuietModeModal && (
        <QuietModeModal
          settings={settings}
          onSave={(start, end) => {
            updateSetting('quietModeStart', start)
            updateSetting('quietModeEnd', end)
            setShowQuietModeModal(false)
          }}
          onClose={() => setShowQuietModeModal(false)}
        />
      )}
    </div>
  )
}

// Quiet Mode Modal Component
function QuietModeModal({ 
  settings, 
  onSave, 
  onClose 
}: { 
  settings: CustomerSettings
  onSave: (start: string | null, end: string | null) => void
  onClose: () => void
}) {
  const [startTime, setStartTime] = useState(settings.quietModeStart || '22:00')
  const [endTime, setEndTime] = useState(settings.quietModeEnd || '07:00')
  const [enabled, setEnabled] = useState(!!settings.quietModeStart && !!settings.quietModeEnd)

  const handleSave = () => {
    if (enabled) {
      onSave(startTime, endTime)
    } else {
      onSave(null, null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/50" 
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-sm"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Mode Senyap
          </h2>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        
        <p className="text-sm text-gray-500 mb-4">
          Atur waktu dimana Anda tidak ingin menerima notifikasi.
        </p>

        {/* Enable Toggle */}
        <div className="flex items-center justify-between mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl">
          <span className="font-medium text-gray-900 dark:text-white">
            Aktifkan Mode Senyap
          </span>
          <button
            onClick={() => setEnabled(!enabled)}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              enabled ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
            }`}
          >
            <motion.div
              animate={{ x: enabled ? 24 : 2 }}
              className="absolute top-1 w-4 h-4 bg-white rounded-full shadow"
            />
          </button>
        </div>

        {enabled && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Mulai
              </label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Berakhir
              </label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-900 dark:text-white"
              />
            </div>
          </div>
        )}

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium rounded-xl"
          >
            Batal
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl"
          >
            Simpan
          </button>
        </div>
      </motion.div>
    </div>
  )
}
