'use client'

import { useRouter } from 'next/navigation'
import { 
  ChevronLeft,
  Package,
  Truck,
  Shield,
  Clock,
  Heart,
  Star,
  Instagram,
  Twitter,
  Facebook,
  Youtube,
  Mail,
  Phone,
  MapPin,
  Loader2
} from 'lucide-react'

export default function AboutPage() {
  const router = useRouter()
  
  const appVersion = '1.0.0'
  const buildNumber = '2024.01.15'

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
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">Tentang Aplikasi</h1>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* App Logo and Info */}
        <div className="text-center py-8">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl mx-auto mb-4 flex items-center justify-center shadow-lg">
            <Truck className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            Kirim Cepat
          </h2>
          <p className="text-gray-500 dark:text-gray-400">
            Aplikasi Pengiriman Terpercaya
          </p>
          <div className="flex items-center justify-center gap-2 mt-2">
            <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 text-sm font-medium rounded-full">
              v{appVersion}
            </span>
            <span className="text-gray-400 text-sm">
              ({buildNumber})
            </span>
          </div>
        </div>

        {/* Features */}
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Fitur Utama
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Package, label: 'Lacak Paket', desc: '实时追踪您的包裹' },
              { icon: Truck, label: 'Pengiriman Cepat', desc: 'Layanan ekspres' },
              { icon: Shield, label: 'Aman & Terjamin', desc: 'Perlindungan penuh' },
              { icon: Clock, label: 'Pengiriman Tepat Waktu', desc: 'Jaminan on-time' }
            ].map((feature, index) => (
              <div 
                key={index}
                className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm"
              >
                <feature.icon className="w-6 h-6 text-blue-500 mb-2" />
                <p className="font-medium text-gray-900 dark:text-white text-sm">
                  {feature.label}
                </p>
                <p className="text-xs text-gray-500">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-2xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Rating Aplikasi</p>
              <p className="text-3xl font-bold">4.8</p>
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star} 
                    className="w-4 h-4 fill-yellow-400 text-yellow-400" 
                  />
                ))}
              </div>
            </div>
            <Heart className="w-16 h-16 text-blue-300" />
          </div>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Hubungi Kami
          </h3>
          <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm">
            {[
              { icon: Mail, label: 'Email', value: 'support@kirimcepat.com' },
              { icon: Phone, label: 'Telepon', value: '+62 21 1234 5678' },
              { icon: MapPin, label: 'Alamat', value: 'Jakarta Selatan, Indonesia' }
            ].map((contact, index) => (
              <div 
                key={index}
                className={`flex items-center gap-4 p-4 ${
                  index < 2 ? 'border-b border-gray-100 dark:border-gray-700' : ''
                }`}
              >
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-xl flex items-center justify-center">
                  <contact.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
                </div>
                <div>
                  <p className="text-xs text-gray-500">{contact.label}</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {contact.value}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Social Media */}
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Sosial Media
          </h3>
          <div className="flex justify-center gap-4">
            {[
              { icon: Instagram, label: 'Instagram' },
              { icon: Twitter, label: 'Twitter' },
              { icon: Facebook, label: 'Facebook' },
              { icon: Youtube, label: 'Youtube' }
            ].map((social, index) => (
              <button
                key={index}
                className="w-12 h-12 bg-gray-100 dark:bg-gray-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 rounded-xl flex items-center justify-center transition-colors"
              >
                <social.icon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
            ))}
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center pt-4">
          <p className="text-sm text-gray-500">
            © 2024 Kirim Cepat. All rights reserved.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Dibuat dengan ❤️ untuk Indonesia
          </p>
        </div>
      </div>
    </div>
  )
}
