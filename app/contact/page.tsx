'use client'

import { useState, FormEvent, useEffect } from 'react'
import Link from 'next/link'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { motion } from 'framer-motion'
import { 
  Phone,
  Mail,
  MapPin,
  Clock,
  Send,
  CheckCircle,
  AlertCircle,
  MessageCircle,
  Headphones,
  Building2,
  Users,
  Globe,
  Shield,
  HelpCircle,
  ChevronRight,
  Sparkles,
  Copy,
  Check,
  Calendar,
  User,
  FileText,
  MessageSquare,
  Send as SendIcon,
  Instagram,
  Twitter,
  Linkedin,
  Facebook,
  Youtube,
  MessageCircle as WhatsApp,
  Paperclip,
  Upload,
  X,
  Download
} from 'lucide-react'

// Contact information with more details
const contactInfo = [
  {
    icon: Phone,
    title: 'Telepon',
    value: '+62 21 1234 5678',
    subvalue: 'Senin - Jumat, 08:00 - 20:00',
    action: 'tel:+622112345678',
    bgColor: 'from-blue-500 to-cyan-400',
    description: 'Hubungi tim support kami'
  },
  {
    icon: Mail,
    title: 'Email',
    value: 'support@kirimcepat.com',
    subvalue: 'sales@kirimcepat.com',
    action: 'mailto:support@kirimcepat.com',
    bgColor: 'from-green-500 to-emerald-400',
    description: 'Respon dalam 24 jam'
  },
  {
    icon: MapPin,
    title: 'Kantor Pusat',
    value: 'Jakarta Selatan',
    subvalue: 'Indonesia, 12190',
    action: '#',
    bgColor: 'from-purple-500 to-pink-400',
    description: 'Kunjungi kantor kami'
  },
  {
    icon: Clock,
    title: 'Jam Operasional',
    value: '24/7 Support',
    subvalue: 'Senin - Minggu',
    bgColor: 'from-yellow-500 to-orange-400',
    description: 'Siap membantu kapanpun'
  }
]

// Office locations
const offices = [
  {
    city: 'Jakarta',
    address: 'Jl. Sudirman No. 123, Jakarta Selatan',
    phone: '+62 21 1234 5678',
    email: 'jakarta@kirimcepat.com',
    coordinates: '-6.2088, 106.8456'
  },
  {
    city: 'Surabaya',
    address: 'Jl. Tunjungan No. 45, Surabaya',
    phone: '+62 31 5678 1234',
    email: 'surabaya@kirimcepat.com',
    coordinates: '-7.2575, 112.7521'
  },
  {
    city: 'Bandung',
    address: 'Jl. Asia Afrika No. 67, Bandung',
    phone: '+62 22 3456 7890',
    email: 'bandung@kirimcepat.com',
    coordinates: '-6.9175, 107.6191'
  }
]

// FAQ data
const faqs = [
  {
    question: 'Bagaimana cara melacak pengiriman?',
    answer: 'Anda dapat melacak pengiriman melalui fitur tracking di website atau aplikasi KirimCepat menggunakan nomor resi.'
  },
  {
    question: 'Berapa lama proses pengiriman?',
    answer: 'Estimasi pengiriman bervariasi tergantung lokasi. Rata-rata 1-3 hari kerja untuk dalam kota, 3-7 hari untuk antar kota.'
  },
  {
    question: 'Bagaimana jika barang rusak?',
    answer: 'Kami memiliki asuransi pengiriman. Silakan hubungi customer service untuk proses klaim dengan melampirkan bukti.'
  },
  {
    question: 'Apakah bisa merubah alamat tujuan?',
    answer: 'Ya, selama paket belum sampai di alamat tujuan. Hubungi support kami segera untuk bantuan.'
  }
]

// Social media links
const socialLinks = [
  { icon: Instagram, href: '#', label: 'Instagram', color: 'from-pink-500 to-purple-500' },
  { icon: Twitter, href: '#', label: 'Twitter', color: 'from-blue-400 to-cyan-400' },
  { icon: Linkedin, href: '#', label: 'LinkedIn', color: 'from-blue-600 to-blue-700' },
  { icon: Facebook, href: '#', label: 'Facebook', color: 'from-blue-500 to-indigo-500' },
  { icon: Youtube, href: '#', label: 'YouTube', color: 'from-red-500 to-red-600' },
  { icon: WhatsApp, href: '#', label: 'WhatsApp', color: 'from-green-500 to-green-600' }
]

// Subject options with icons
const subjectOptions = [
  { value: 'sales', label: 'Pertanyaan Sales', icon: Building2 },
  { value: 'support', label: 'Bantuan Teknis', icon: Headphones },
  { value: 'partnership', label: 'Kerjasama', icon: Users },
  { value: 'billing', label: 'Pembayaran', icon: FileText },
  { value: 'feedback', label: 'Feedback', icon: MessageSquare },
  { value: 'others', label: 'Lainnya', icon: HelpCircle }
]

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
    file: null
  })
  
  const [formStatus, setFormStatus] = useState({
    submitted: false,
    success: false,
    message: ''
  })

  const [copied, setCopied] = useState({
    phone: false,
    email: false
  })

  const [activeOffice, setActiveOffice] = useState(0)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [selectedFile, setSelectedFile] = useState(null)
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [preferredContact, setPreferredContact] = useState('email')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setFormStatus({ submitted: true, success: false, message: 'Mengirim pesan...' })
    
    // Simulasi pengiriman form
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    setFormStatus({
      submitted: true,
      success: true,
      message: 'Pesan Anda telah terkirim! Tim kami akan menghubungi Anda segera.'
    })
    
    // Reset form setelah sukses
    setTimeout(() => {
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
        file: null
      })
      setFormStatus({ submitted: false, success: false, message: '' })
    }, 3000)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      // Simulasi upload progress
      let progress = 0
      const interval = setInterval(() => {
        progress += 10
        setUploadProgress(progress)
        if (progress >= 100) {
          clearInterval(interval)
        }
      }, 200)
    }
  }

  const copyToClipboard = (type: 'phone' | 'email', text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(prev => ({ ...prev, [type]: true }))
    setTimeout(() => setCopied(prev => ({ ...prev, [type]: false })), 2000)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <Header />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-white/10 mb-8"
          >
            <Headphones className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Support 24/7
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Hubungi{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Kami
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Punya pertanyaan? Tim kami siap membantu Anda 24/7. 
            Hubungi kami melalui berbagai saluran yang tersedia.
          </p>

          {/* Quick Stats */}
          <div className="flex flex-wrap justify-center gap-8 text-sm">
            <div className="flex items-center gap-2 text-slate-400">
              <CheckCircle className="w-4 h-4 text-green-400" />
              Respon &lt; 5 menit
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Users className="w-4 h-4 text-blue-400" />
              50+ Support Team
            </div>
            <div className="flex items-center gap-2 text-slate-400">
              <Globe className="w-4 h-4 text-cyan-400" />
              Nasional Coverage
            </div>
          </div>
        </motion.div>
      </section>

      {/* Contact Info Cards */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactInfo.map((item, index) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${item.bgColor} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 h-full">
                    <div className={`inline-flex p-3 bg-gradient-to-r ${item.bgColor} rounded-xl mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">{item.title}</h3>
                    <p className="text-cyan-400 text-sm mb-1">{item.value}</p>
                    <p className="text-slate-400 text-xs mb-3">{item.subvalue}</p>
                    <p className="text-slate-500 text-xs">{item.description}</p>
                    
                    {item.action && (
                      <div className="mt-4 pt-4 border-t border-white/5">
                        {item.title === 'Telepon' && (
                          <div className="flex items-center gap-2">
                            <a 
                              href={item.action}
                              className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                            >
                              Hubungi Sekarang
                            </a>
                            <button
                              onClick={() => copyToClipboard('phone', item.value)}
                              className="p-1 hover:bg-white/10 rounded transition-colors"
                            >
                              {copied.phone ? (
                                <Check className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3 text-slate-400" />
                              )}
                            </button>
                          </div>
                        )}
                        {item.title === 'Email' && (
                          <div className="flex items-center gap-2">
                            <a 
                              href={item.action}
                              className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors"
                            >
                              Kirim Email
                            </a>
                            <button
                              onClick={() => copyToClipboard('email', item.value)}
                              className="p-1 hover:bg-white/10 rounded transition-colors"
                            >
                              {copied.email ? (
                                <Check className="w-3 h-3 text-green-400" />
                              ) : (
                                <Copy className="w-3 h-3 text-slate-400" />
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Main Contact Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-3xl blur-xl" />
              <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-xl">
                    <MessageCircle className="w-5 h-5 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white">Kirim Pesan</h2>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Name Input */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Nama Lengkap <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition-colors"
                          placeholder="John Doe"
                          required
                        />
                      </div>
                    </div>

                    {/* Email Input */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Email <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition-colors"
                          placeholder="john@example.com"
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Phone Input */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Nomor Telepon
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({...formData, phone: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition-colors"
                          placeholder="+62 812 3456 7890"
                        />
                      </div>
                    </div>

                    {/* Subject Select */}
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Subjek <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 z-10" />
                        <select
                          value={formData.subject}
                          onChange={(e) => setFormData({...formData, subject: e.target.value})}
                          className="w-full pl-10 pr-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white appearance-none focus:outline-none focus:border-cyan-400/50 transition-colors"
                          required
                        >
                          <option value="">Pilih Subjek</option>
                          {subjectOptions.map((option) => {
                            const Icon = option.icon
                            return (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            )
                          })}
                        </select>
                        <ChevronRight className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400 rotate-90" />
                      </div>
                    </div>
                  </div>

                  {/* Preferred Contact Method */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Metode Kontak Pilihan
                    </label>
                    <div className="flex gap-4">
                      {['email', 'phone', 'whatsapp'].map((method) => (
                        <label key={method} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="contact-method"
                            value={method}
                            checked={preferredContact === method}
                            onChange={(e) => setPreferredContact(e.target.value)}
                            className="w-4 h-4 text-cyan-400 bg-slate-900 border-white/20 focus:ring-cyan-400/20"
                          />
                          <span className="text-sm text-slate-300 capitalize">{method}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Message Textarea */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Pesan <span className="text-red-400">*</span>
                    </label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => setFormData({...formData, message: e.target.value})}
                      rows={5}
                      className="w-full px-4 py-3 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400/50 transition-colors resize-none"
                      placeholder="Tulis pesan Anda di sini..."
                      required
                    />
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Lampiran (Opsional)
                    </label>
                    <div className="relative">
                      <input
                        type="file"
                        onChange={handleFileUpload}
                        className="hidden"
                        id="file-upload"
                      />
                      <label
                        htmlFor="file-upload"
                        className="flex items-center justify-center gap-2 w-full p-4 border-2 border-dashed border-white/10 rounded-xl cursor-pointer hover:border-cyan-400/50 transition-colors"
                      >
                        <Upload className="w-5 h-5 text-slate-400" />
                        <span className="text-slate-400">Klik untuk upload atau drag & drop</span>
                        <span className="text-xs text-slate-500">(Max 10MB)</span>
                      </label>
                      {selectedFile && (
                        <div className="mt-2 p-2 bg-white/5 rounded-lg flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Paperclip className="w-4 h-4 text-cyan-400" />
                            <span className="text-sm text-white">{selectedFile.name}</span>
                          </div>
                          {uploadProgress < 100 ? (
                            <div className="w-20 h-1 bg-white/10 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-blue-500 to-cyan-400"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                          ) : (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Terms Agreement */}
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={agreeTerms}
                      onChange={(e) => setAgreeTerms(e.target.checked)}
                      className="mt-1 w-4 h-4 text-cyan-400 bg-slate-900 border-white/20 rounded focus:ring-cyan-400/20"
                      required
                    />
                    <label htmlFor="terms" className="text-sm text-slate-400">
                      Saya setuju dengan kebijakan privasi dan setuju untuk dihubungi oleh tim KirimCepat
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={!agreeTerms || formStatus.submitted}
                    className={`w-full py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center justify-center gap-2 ${
                      (!agreeTerms || formStatus.submitted) && 'opacity-50 cursor-not-allowed'
                    }`}
                  >
                    {formStatus.submitted ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        {formStatus.message}
                      </>
                    ) : (
                      <>
                        <SendIcon className="w-4 h-4" />
                        Kirim Pesan
                      </>
                    )}
                  </button>

                  {/* Success Message */}
                  {formStatus.success && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-green-500/20 border border-green-500/20 rounded-xl flex items-center gap-3"
                    >
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <p className="text-green-400 text-sm">{formStatus.message}</p>
                    </motion.div>
                  )}
                </form>
              </div>
            </motion.div>

            {/* Right Column - Map & Info */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              {/* Live Chat CTA */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-400 rounded-2xl blur-xl opacity-20" />
                <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-400 rounded-xl">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-white font-semibold">Live Chat Support</h3>
                      <p className="text-slate-400 text-sm">Respon cepat dalam 5 menit</p>
                    </div>
                    <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-400 text-white rounded-xl text-sm font-medium hover:shadow-lg transition-all">
                      Mulai Chat
                    </button>
                  </div>
                </div>
              </div>

              {/* Office Locations */}
              <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Kantor Kami</h3>
                <div className="space-y-4">
                  {offices.map((office, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-xl cursor-pointer transition-all duration-300 ${
                        activeOffice === index 
                          ? 'bg-gradient-to-r from-blue-500/20 to-cyan-400/20 border border-cyan-400/20' 
                          : 'hover:bg-white/5'
                      }`}
                      onClick={() => setActiveOffice(index)}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="text-white font-medium mb-1">{office.city}</h4>
                          <p className="text-slate-400 text-xs mb-2">{office.address}</p>
                          <div className="flex items-center gap-4 text-xs">
                            <a href={`tel:${office.phone}`} className="text-cyan-400 hover:text-cyan-300">
                              {office.phone}
                            </a>
                            <a href={`mailto:${office.email}`} className="text-cyan-400 hover:text-cyan-300">
                              Email
                            </a>
                          </div>
                        </div>
                        {activeOffice === index && (
                          <MapPin className="w-5 h-5 text-cyan-400" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQ Preview */}
              <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-white">FAQ</h3>
                  <Link href="/faq" className="text-cyan-400 text-sm hover:text-cyan-300 flex items-center gap-1">
                    Lihat Semua <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="space-y-3">
                  {faqs.slice(0, 3).map((faq, index) => (
                    <div key={index} className="group cursor-pointer">
                      <h4 className="text-white text-sm font-medium group-hover:text-cyan-400 transition-colors">
                        {faq.question}
                      </h4>
                      <p className="text-slate-400 text-xs mt-1 line-clamp-2">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Social Media */}
              <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Ikuti Kami</h3>
                <div className="grid grid-cols-3 gap-3">
                  {socialLinks.map((social, index) => {
                    const Icon = social.icon
                    return (
                      <a
                        key={index}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group flex flex-col items-center gap-2 p-3 bg-white/5 rounded-xl hover:bg-gradient-to-r ${social.color} hover:bg-opacity-10 transition-all duration-300`}
                      >
                        <Icon className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                        <span className="text-xs text-slate-400 group-hover:text-white transition-colors">
                          {social.label}
                        </span>
                      </a>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative h-[400px] bg-slate-800/40 backdrop-blur-sm rounded-3xl border border-white/5 overflow-hidden"
          >
            {/* Placeholder for actual map */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="w-12 h-12 text-cyan-400 mx-auto mb-4" />
                <p className="text-slate-400">Integrasi Google Maps akan ditampilkan di sini</p>
                <p className="text-sm text-slate-500">Jakarta, Surabaya, Bandung</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-3xl blur-2xl opacity-20" />
            <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-12">
              <h2 className="text-3xl font-bold text-white mb-4">
                Butuh Bantuan Lebih Cepat?
              </h2>
              <p className="text-lg text-slate-300 mb-8">
                Tim support kami siap membantu Anda melalui WhatsApp
              </p>
              <Link
                href="https://wa.me/6281212345678"
                className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-green-500/25 transition-all duration-300"
              >
                <WhatsApp className="w-5 h-5" />
                Chat WhatsApp
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}