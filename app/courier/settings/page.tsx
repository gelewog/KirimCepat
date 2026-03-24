'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useTheme } from '@/components/ThemeProvider'
import { 
  User,
  Bell,
  Moon,
  Sun,
  Globe,
  Shield,
  ChevronRight,
  LogOut,
  HelpCircle,
  MessageCircle,
  Star,
  Download,
  Trash2,
  AlertCircle
} from 'lucide-react'

export default function SettingsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { theme, toggleTheme } = useTheme()
  const darkMode = theme === 'dark'
  
  // Load settings from localStorage
  const [notifications, setNotifications] = useState({
    push: false,
    email: false,
    sms: false,
    jobAlerts: false,
    promotions: false
  })
  const [language, setLanguage] = useState('')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  
  // Load settings from localStorage on mount
  useEffect(() => {
    const savedNotifications = localStorage.getItem('notifications')
    const savedLanguage = localStorage.getItem('language')
    const savedEmailNotif = localStorage.getItem('emailNotifications')
    const savedJobAlerts = localStorage.getItem('jobAlerts')
    const savedPromotions = localStorage.getItem('promotions')
    
    if (savedNotifications !== null) {
      setNotifications(prev => ({ ...prev, push: savedNotifications === 'true' }))
    }
    if (savedEmailNotif !== null) {
      setNotifications(prev => ({ ...prev, email: savedEmailNotif === 'true' }))
    }
    if (savedJobAlerts !== null) {
      setNotifications(prev => ({ ...prev, jobAlerts: savedJobAlerts === 'true' }))
    }
    if (savedPromotions !== null) {
      setNotifications(prev => ({ ...prev, promotions: savedPromotions === 'true' }))
    }
    if (savedLanguage) {
      setLanguage(savedLanguage)
    }
  }, [])
  
  const handleLogout = async () => {
    await signOut({ callbackUrl: '/' })
  }

  const handleNotificationToggle = (key: keyof typeof notifications) => {
    setNotifications(prev => { 
      const newValue = { ...prev, [key]: !prev[key] }
      // Save notification settings to localStorage
      if (key === 'push') {
        localStorage.setItem('notifications', String(newValue.push))
      } else if (key === 'email') {
        localStorage.setItem('emailNotifications', String(newValue.email))
      } else if (key === 'jobAlerts') {
        localStorage.setItem('jobAlerts', String(newValue.jobAlerts))
      } else if (key === 'promotions') {
        localStorage.setItem('promotions', String(newValue.promotions))
      }
      return newValue
    })
  }

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage)
    localStorage.setItem('language', newLanguage)
  }

  const SettingItem = ({ 
    icon: Icon, 
    title, 
    subtitle, 
    onClick, 
    rightElement,
    danger = false 
  }: { 
    icon: any
    title: string
    subtitle?: string
    onClick?: () => void
    rightElement?: React.ReactNode
    danger?: boolean
  }) => (
    <button
      onClick={onClick}
      className={`w-full flex items-center justify-between p-4 rounded-xl transition-colors ${
        danger 
          ? 'hover:bg-red-50 dark:hover:bg-red-900/10' 
          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          danger 
            ? 'bg-red-100 dark:bg-red-900/20' 
            : 'bg-gray-100 dark:bg-gray-800'
        }`}>
          <Icon className={`w-5 h-5 ${danger ? 'text-red-600' : 'text-gray-600 dark:text-gray-300'}`} />
        </div>
        <div className="text-left">
          <p className={`font-medium ${danger ? 'text-red-600 dark:text-red-400' : 'text-gray-900 dark:text-white'}`}>
            {title}
          </p>
          {subtitle && (
            <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
          )}
        </div>
      </div>
      {rightElement || <ChevronRight className="w-5 h-5 text-gray-400" />}
    </button>
  )

  const ToggleItem = ({ 
    icon: Icon, 
    title, 
    subtitle, 
    value, 
    onChange 
  }: { 
    icon: any
    title: string
    subtitle?: string
    value: boolean
    onChange: () => void
  }) => (
    <div className="flex items-center justify-between p-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
          <Icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        </div>
        <div>
          <p className="font-medium text-gray-900 dark:text-white">{title}</p>
          {subtitle && (
            <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
          )}
        </div>
      </div>
      <button
        onClick={onChange}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          value ? 'bg-blue-500' : 'bg-gray-300 dark:bg-gray-600'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
            value ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  )

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
        >
          <ChevronRight className="w-5 h-5 rotate-180 text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Pengaturan</h1>
      </div>

      {/* Account Settings */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Akun</h2>
        </div>
        <SettingItem 
          icon={User} 
          title="Profil Saya" 
          subtitle="Lihat & edit data profil, foto, kendaraan, bank"
          onClick={() => router.push('/courier/profile')}
        />
        <SettingItem 
          icon={Shield} 
          title="Keamanan" 
          subtitle="Password, 2FA"
          onClick={() => alert('Fitur keamanan dalam pengembangan')}
        />
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Notifikasi</h2>
        </div>
        <ToggleItem 
          icon={Bell}
          title="Push Notification"
          subtitle="Terima notifikasi di device"
          value={notifications.push}
          onChange={() => handleNotificationToggle('push')}
        />
        <ToggleItem 
          icon={MessageCircle}
          title="Email Notification"
          subtitle="Kirim notifikasi ke email"
          value={notifications.email}
          onChange={() => handleNotificationToggle('email')}
        />
        <ToggleItem 
          icon={AlertCircle}
          title="Job Alerts"
          subtitle="Notifikasi job baru"
          value={notifications.jobAlerts}
          onChange={() => handleNotificationToggle('jobAlerts')}
        />
      </div>

      {/* App Settings */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Aplikasi</h2>
        </div>
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/20 flex items-center justify-center">
                {darkMode ? (
                  <Moon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                ) : (
                  <Sun className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                )}
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Mode Gelap</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Tampilan lebih nyaman di malam hari</p>
              </div>
            </div>
            <button
              onClick={toggleTheme}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                darkMode ? 'bg-purple-500' : 'bg-gray-300 dark:bg-gray-600'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-md transition-transform ${
                  darkMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                <Globe className="w-5 h-5 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <p className="font-medium text-gray-900 dark:text-white">Bahasa</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">Pilih bahasa aplikasi</p>
              </div>
            </div>
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-lg text-sm"
            >
              <option value="id">Indonesia</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>
      </div>

      {/* Support */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-gray-100 dark:border-gray-700">
        <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Bantuan & Dukungan</h2>
        </div>
        <SettingItem 
          icon={HelpCircle} 
          title="Pusat Bantuan" 
          subtitle="FAQ, panduan penggunaan"
          onClick={() => router.push('/courier/help')}
        />
        <SettingItem 
          icon={MessageCircle} 
          title="Hubungi Kami" 
          subtitle="Chat dengan customer service"
          onClick={() => router.push('/courier/help')}
        />
        <SettingItem 
          icon={Star} 
          title="Beri Rating" 
          subtitle="Bantu kami improve aplikasi"
          onClick={() => alert('Terima kasih! Fitur rating akan segera tersedia.')}
        />
        <SettingItem 
          icon={Download} 
          title="Unduh Data" 
          subtitle="Export data akun Anda"
          onClick={() => alert('Fitur unduh data dalam pengembangan')}
        />
      </div>

      {/* Danger Zone */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden border border-red-200 dark:border-red-900">
        <div className="px-4 py-3 border-b border-red-100 dark:border-red-900">
          <h2 className="font-semibold text-red-600 dark:text-red-400">Zona Berbahaya</h2>
        </div>
        <SettingItem 
          icon={Trash2} 
          title="Hapus Akun" 
          subtitle="Hapus akun secara permanen"
          danger
          onClick={() => setShowDeleteConfirm(true)}
        />
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 p-4 bg-gradient-to-r from-red-500 to-rose-500 text-white rounded-2xl font-medium hover:from-red-600 hover:to-rose-600 transition-all"
      >
        <LogOut className="w-5 h-5" />
        Keluar dari Akun
      </button>

      {/* Version */}
      <div className="text-center text-sm text-gray-400 dark:text-gray-500">
        <p>KirimCepat v2.1.0</p>
        <p className="mt-1">© 2026 KirimCepat. All rights reserved.</p>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-6 w-full max-w-sm"
          >
            <div className="w-12 h-12 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center mb-2">
              Hapus Akun?
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center mb-6">
              Tindakan ini tidak dapat dibatalkan. Semua data Anda akan dihapus secara permanen.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  setShowDeleteConfirm(false)
                  alert('Fitur dalam pengembangan')
                }}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600"
              >
                Hapus
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
