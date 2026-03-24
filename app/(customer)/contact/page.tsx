'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { 
  MessageCircle,
  ChevronLeft,
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  Facebook,
  Instagram,
  Twitter,
  Youtube,
  AlertCircle,
  RefreshCw,
  User
} from 'lucide-react'

export default function ContactPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [isLoadingUser, setIsLoadingUser] = useState(true)
  const [isLoggedIn, setIsLoggedIn] = useState(false)

  // Auto-fill user data if logged in and auto-save draft
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const res = await fetch('/api/auth/me')
        if (res.ok) {
          const data = await res.json()
          setIsLoggedIn(true)
          if (data.user) {
            setFormData(prev => ({
              ...prev,
              name: prev.name || data.user.name || '',
              email: prev.email || data.user.email || ''
            }))
          }
        } else {
          setIsLoggedIn(false)
          // Load draft from localStorage if not logged in
          const savedDraft = localStorage.getItem('contactFormDraft')
          if (savedDraft) {
            const draft = JSON.parse(savedDraft)
            setFormData(prev => ({ ...prev, ...draft }))
          }
        }
      } catch (error) {
        console.error('Error fetching user data:', error)
        setIsLoggedIn(false)
      } finally {
        setIsLoadingUser(false)
      }
    }
    fetchUserData()
  }, [])

  // Auto-save draft to localStorage
  useEffect(() => {
    if (!isLoggedIn && !isLoadingUser) {
      const timeoutId = setTimeout(() => {
        localStorage.setItem('contactFormDraft', JSON.stringify(formData))
      }, 1000)
      return () => clearTimeout(timeoutId)
    }
  }, [formData, isLoggedIn, isLoadingUser])

  const validateForm = () => {
    const errors: Record<string, string> = {}
    
    if (!formData.name.trim()) {
      errors.name = 'Nama wajib diisi'
    }
    
    if (!formData.email.trim()) {
      errors.email = 'Email wajib diisi'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Format email tidak valid'
    }
    
    // Validate subject length (optional but if provided, max 200 chars)
    if (formData.subject.length > 200) {
      errors.subject = 'Subjek maksimal 200 karakter'
    }
    
    if (!formData.message.trim()) {
      errors.message = 'Pesan wajib diisi'
    } else if (formData.message.length < 10) {
      errors.message = 'Pesan minimal 10 karakter'
    }
    
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    
    if (!validateForm()) {
      return
    }
    
    setSending(true)
    
    try {
      const response = await fetch('/api/customer/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Gagal mengirim pesan')
      }

      setSent(true)
      setFormData({ name: '', email: '', subject: '', message: '' })
      // Clear draft from localStorage after successful submission
      if (!isLoggedIn) {
        localStorage.removeItem('contactFormDraft')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setSending(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const contactMethods = [
    {
      icon: Phone,
      label: 'Telepon',
      value: '+62 812 3456 7890',
      description: 'Senin - Minggu, 08:00 - 21:00',
      color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
    },
    {
      icon: MessageCircle,
      label: 'WhatsApp',
      value: '+62 812 3456 7890',
      description: 'Chat langsung',
      color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
      href: 'https://wa.me/6281234567890'
    },
    {
      icon: Mail,
      label: 'Email',
      value: 'support@kirimcepat.com',
      description: 'Respons dalam 24 jam',
      color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'
    }
  ]

  const socialMedia = [
    { icon: Facebook, label: 'Facebook', href: 'https://facebook.com/kirimcepat' },
    { icon: Instagram, label: 'Instagram', href: 'https://instagram.com/kirimcepat' },
    { icon: Twitter, label: 'Twitter', href: 'https://twitter.com/kirimcepat' },
    { icon: Youtube, label: 'Youtube', href: 'https://youtube.com/kirimcepat' }
  ]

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
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Hubungi Kami</h1>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Contact Methods */}
        <div className="grid gap-3">
          {contactMethods.map((method) => (
            <a
              key={method.label}
              href={method.href || (method.label === 'Email' ? `mailto:${method.value}` : `tel:${method.value}`)}
              target={method.href ? "_blank" : undefined}
              rel={method.href ? "noopener noreferrer" : undefined}
              className="flex items-center gap-4 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${method.color}`}>
                <method.icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900 dark:text-white">{method.label}</p>
                <p className="text-sm text-gray-500">{method.value}</p>
                <p className="text-xs text-gray-400">{method.description}</p>
              </div>
            </a>
          ))}
        </div>

        {/* Office Location */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
              <MapPin className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">Kantor Pusat</p>
              <p className="text-sm text-gray-500">Jakarta Selatan</p>
            </div>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Gedung KirimCepat Tower<br />
            Jl. Jendral Sudirman No. 123<br />
            Jakarta Selatan 12190
          </p>
          <a
            href="https://maps.google.com/maps?q=-6.2088,106.8456&z=16"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm text-blue-500 mt-2 hover:underline"
          >
            Lihat di peta
          </a>
        </div>

        {/* Contact Form */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Kirim Pesan</h3>
          
          {/* Login Required Message */}
          {!isLoggedIn && !isLoadingUser && (
            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm text-yellow-700 dark:text-yellow-400">
                    Silakan <a href="/login?redirect=/contact" className="font-medium underline">login</a> terlebih dahulu untuk mengirim pesan.
                  </p>
                </div>
              </div>
            </div>
          )}
          
          {sent ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <Send className="w-8 h-8 text-green-500" />
              </div>
              <p className="font-medium text-gray-900 dark:text-white">Pesan terkirim!</p>
              <p className="text-sm text-gray-500 mt-1">Kami akan merespons dalam 24 jam</p>
              <button
                onClick={() => setSent(false)}
                className="text-sm text-blue-500 mt-4"
              >
                Kirim pesan lain
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                      <button
                        type="button"
                        onClick={() => setError(null)}
                        className="text-xs text-red-500 underline mt-2"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              <div>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nama Anda"
                  disabled={!isLoggedIn && isLoadingUser}
                  className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${fieldErrors.name ? 'border-2 border-red-500' : ''} ${!isLoggedIn && !isLoadingUser ? 'opacity-50' : ''}`}
                />
                {fieldErrors.name && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.name}</p>
                )}
              </div>
              <div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Anda"
                  disabled={!isLoggedIn && isLoadingUser}
                  className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${fieldErrors.email ? 'border-2 border-red-500' : ''} ${!isLoggedIn && !isLoadingUser ? 'opacity-50' : ''}`}
                />
                {fieldErrors.email && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.email}</p>
                )}
              </div>
              <div>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="Subjek (opsional)"
                  maxLength={200}
                  disabled={!isLoggedIn && isLoadingUser}
                  className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm ${fieldErrors.subject ? 'border-2 border-red-500' : ''} ${!isLoggedIn && !isLoadingUser ? 'opacity-50' : ''}`}
                />
                {fieldErrors.subject && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.subject}</p>
                )}
                <p className="text-xs text-gray-400 mt-1 text-right">{formData.subject.length}/200</p>
              </div>
              <div>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Pesan Anda..."
                  rows={4}
                  disabled={!isLoggedIn && isLoadingUser}
                  className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-sm resize-none ${fieldErrors.message ? 'border-2 border-red-500' : ''} ${!isLoggedIn && !isLoadingUser ? 'opacity-50' : ''}`}
                />
                {fieldErrors.message && (
                  <p className="text-xs text-red-500 mt-1">{fieldErrors.message}</p>
                )}
              </div>
              <button
                type="submit"
                disabled={sending || !isLoggedIn}
                className="w-full py-3 bg-blue-500 text-white rounded-xl font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {sending ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Mengirim...
                  </>
                ) : !isLoggedIn ? (
                  <>
                    <AlertCircle className="w-4 h-4" />
                    Login Diperlukan
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Kirim Pesan
                  </>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Social Media */}
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Ikuti Kami</h3>
          <div className="flex gap-3">
            {socialMedia.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              >
                <social.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
