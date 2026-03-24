'use client'

import { useState } from 'react'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { 
  CheckCircle,
  HelpCircle,
  ArrowRight,
  Star,
  Zap,
  Shield,
  Users,
  Package,
  BarChart3,
  Globe,
  Headphones,
  Building2,
  Sparkles,
  Rocket,
  TrendingUp,
  Clock,
  CreditCard,
  MessageCircle,
  Mail,
  Phone,
  Download,
  ChevronRight,
  X,
  Check,
  Info,
  DollarSign,
  Percent,
  Calendar,
  Award,
  Target,
  Layers
} from 'lucide-react'

// Enhanced pricing plans with more details
const plans = [
  {
    name: 'Starter',
    price: 'Gratis',
    period: 'selamanya',
    description: 'Cocok untuk usaha kecil dan individu yang baru memulai',
    icon: Rocket,
    gradient: 'from-slate-500 to-zinc-400',
    features: [
      { name: 'Up to 50 pengiriman/bulan', included: true },
      { name: '1 Akun Admin', included: true },
      { name: 'Tracking Package', included: true },
      { name: 'Notifikasi Email', included: true },
      { name: 'Support via Email', included: true },
      { name: 'Advanced Analytics', included: false },
      { name: 'API Access', included: false },
      { name: 'Custom Branding', included: false },
      { name: 'Priority Support', included: false }
    ],
    cta: 'Mulai Gratis',
    ctaLink: '/register',
    popular: false,
    savings: null,
    highlighted: false
  },
  {
    name: 'Business',
    price: 'Rp 299.000',
    period: '/bulan',
    description: 'Untuk bisnis yang berkembang dengan kebutuhan lebih kompleks',
    icon: TrendingUp,
    gradient: 'from-blue-500 to-cyan-400',
    features: [
      { name: 'Unlimited pengiriman', included: true },
      { name: '5 Akun Admin', included: true },
      { name: 'Tracking Package', included: true },
      { name: 'Notifikasi WhatsApp & Email', included: true },
      { name: 'Priority Support', included: true },
      { name: 'Advanced Analytics', included: true },
      { name: 'API Access', included: true },
      { name: 'Custom Branding', included: true },
      { name: 'Dedicated Support', included: false }
    ],
    cta: 'Pilih Plan',
    ctaLink: '/register?plan=business',
    popular: true,
    savings: 'Hemat 20% dengan billing tahunan',
    highlighted: true
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: '',
    description: 'Solusi lengkap untuk enterprise dengan kebutuhan spesifik',
    icon: Building2,
    gradient: 'from-purple-500 to-pink-400',
    features: [
      { name: 'Semua fitur Business', included: true },
      { name: 'Unlimited Akun', included: true },
      { name: 'Dedicated Support', included: true },
      { name: 'Custom Integration', included: true },
      { name: 'SLA Guarantee', included: true },
      { name: 'On-premise Option', included: true },
      { name: 'Training & Onboarding', included: true },
      { name: 'Personal Account Manager', included: true },
      { name: 'Custom Contract', included: true }
    ],
    cta: 'Hubungi Sales',
    ctaLink: '/contact',
    popular: false,
    savings: null,
    highlighted: false
  }
]

// Add-ons
const addons = [
  { name: 'Additional Admin', price: 'Rp 50.000', period: '/bulan/akun' },
  { name: 'SMS Notification', price: 'Rp 250', period: '/sms' },
  { name: 'API Extra Calls', price: 'Rp 100.000', period: '/1000 calls' },
  { name: 'Extra Storage', price: 'Rp 100.000', period: '/10GB' }
]

// Feature comparison
const featureComparison = [
  {
    category: 'Pengiriman',
    features: [
      { name: 'Jumlah pengiriman per bulan', starter: '50', business: 'Unlimited', enterprise: 'Unlimited' },
      { name: 'Tracking real-time', starter: '✓', business: '✓', enterprise: '✓' },
      { name: 'Multi-drop route', starter: '-', business: '✓', enterprise: '✓' }
    ]
  },
  {
    category: 'Akun & Tim',
    features: [
      { name: 'Jumlah admin', starter: '1', business: '5', enterprise: 'Unlimited' },
      { name: 'Role management', starter: '-', business: '✓', enterprise: '✓' },
      { name: 'Aktivitas log', starter: '-', business: '✓', enterprise: '✓' }
    ]
  },
  {
    category: 'Notifikasi',
    features: [
      { name: 'Email notification', starter: '✓', business: '✓', enterprise: '✓' },
      { name: 'WhatsApp notification', starter: '-', business: '✓', enterprise: '✓' },
      { name: 'SMS notification', starter: '-', business: 'Optional', enterprise: '✓' }
    ]
  },
  {
    category: 'Analytics & API',
    features: [
      { name: 'Basic analytics', starter: '✓', business: '✓', enterprise: '✓' },
      { name: 'Advanced analytics', starter: '-', business: '✓', enterprise: '✓' },
      { name: 'API access', starter: '-', business: '✓', enterprise: '✓' }
    ]
  }
]

// Testimonials
const testimonials = [
  {
    name: 'PT Maju Jaya',
    role: 'E-commerce Manager',
    content: 'Business plan sangat cocok untuk kami. Fitur API dan analytics membantu optimasi operasional.',
    plan: 'Business',
    rating: 5
  },
  {
    name: 'UD Sumber Rejeki',
    role: 'Owner',
    content: 'Starter plan cukup untuk bisnis kecil kami. Sangat membantu dan gratis!',
    plan: 'Starter',
    rating: 5
  },
  {
    name: 'CV Karya Mandiri',
    role: 'Operations Director',
    content: 'Enterprise solution dengan dedicated support sangat membantu perusahaan kami.',
    plan: 'Enterprise',
    rating: 5
  }
]

// FAQ data
const faqs = [
  {
    question: 'Apakah ada biaya tersembunyi?',
    answer: 'Tidak ada biaya tersembunyi. Harga yang tertera sudah termasuk semua fitur yang disebutkan.',
    category: 'pricing'
  },
  {
    question: 'Bisakah upgrade plan?',
    answer: 'Ya, Anda dapat upgrade kapan saja. Biaya akan diprorata untuk sisa waktu berlangganan.',
    category: 'billing'
  },
  {
    question: 'Apakah ada diskon untuk annual?',
    answer: 'Ya, untuk pembayaran tahunan Anda mendapat diskon 20% untuk semua plan berbayar.',
    category: 'billing'
  },
  {
    question: 'Bagaimana cara refund?',
    answer: 'Kami menyediakan garansi 30 hari uang kembali untuk semua plan berbayar.',
    category: 'billing'
  }
]

// Metrics
const metrics = [
  { label: 'Pengguna Aktif', value: '10K+', icon: Users },
  { label: 'Pengiriman per Bulan', value: '500K+', icon: Package },
  { label: 'Kepuasan Pelanggan', value: '98%', icon: Star },
  { label: 'Uptime', value: '99.99%', icon: Shield }
]

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState('monthly')
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [showComparison, setShowComparison] = useState(false)
  const [showAnnualSavings, setShowAnnualSavings] = useState(true)

  const calculateAnnualPrice = (monthlyPrice) => {
    const price = parseInt(monthlyPrice.replace(/[^0-9]/g, ''))
    return (price * 12 * 0.8).toLocaleString() // 20% discount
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
            <DollarSign className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Harga Transparan, Tanpa Biaya Tersembunyi
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Harga{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              Terjangkau
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Pilih paket yang sesuai dengan kebutuhan bisnis Anda. 
            Semua paket dilengkapi garansi keamanan data dan support 24/7.
          </p>

          {/* Billing Toggle */}
          <div className="flex items-center justify-center gap-4 mb-8">
            <button
              onClick={() => setBillingCycle('monthly')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                billingCycle === 'monthly'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle('annual')}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
                billingCycle === 'annual'
                  ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                  : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}
            >
              Annual
              <span className="text-xs px-2 py-1 bg-green-500/20 text-green-400 rounded-full">
                Hemat 20%
              </span>
            </button>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-3xl mx-auto">
            {metrics.map((metric, index) => {
              const Icon = metric.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="bg-white/5 rounded-2xl p-4 backdrop-blur-sm border border-white/5"
                >
                  <Icon className="w-5 h-5 text-cyan-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{metric.value}</div>
                  <div className="text-xs text-slate-400">{metric.label}</div>
                </motion.div>
              )
            })}
          </div>
        </motion.div>
      </section>

      {/* Pricing Cards */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan, index) => {
              const Icon = plan.icon
              const monthlyPrice = parseInt(plan.price.replace(/[^0-9]/g, '')) || 0
              const annualPrice = calculateAnnualPrice(plan.price)
              
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${plan.gradient} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className={`relative bg-slate-800/40 backdrop-blur-sm rounded-2xl p-8 border ${
                    plan.popular ? 'border-blue-500/50' : 'border-white/5'
                  } hover:border-white/10 transition-all duration-300 h-full flex flex-col`}>
                    
                    {/* Popular Badge */}
                    {plan.popular && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-blue-500 to-cyan-400 text-white text-sm font-medium rounded-full flex items-center gap-1">
                        <Star className="w-3 h-3" />
                        Most Popular
                      </div>
                    )}

                    {/* Plan Header */}
                    <div className={`inline-flex p-3 bg-gradient-to-r ${plan.gradient} rounded-xl mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    
                    <h3 className="text-white font-bold text-xl mb-2">{plan.name}</h3>
                    
                    {/* Price */}
                    <div className="mb-4">
                      {billingCycle === 'monthly' ? (
                        <div>
                          <span className="text-4xl font-bold text-white">{plan.price}</span>
                          <span className="text-slate-400">{plan.period}</span>
                        </div>
                      ) : (
                        <div>
                          <span className="text-4xl font-bold text-white">
                            Rp {annualPrice}
                          </span>
                          <span className="text-slate-400">/tahun</span>
                          <div className="text-sm text-green-400 mt-1">
                            Hemat 20% (Rp {monthlyPrice * 12 - parseInt(annualPrice.replace(/,/g, ''))})
                          </div>
                        </div>
                      )}
                    </div>

                    <p className="text-slate-400 text-sm mb-6">{plan.description}</p>

                    {/* Savings Badge */}
                    {plan.savings && (
                      <div className="mb-4 p-2 bg-green-500/20 rounded-lg flex items-center gap-2">
                        <Percent className="w-4 h-4 text-green-400" />
                        <span className="text-xs text-green-400">{plan.savings}</span>
                      </div>
                    )}

                    {/* Features List */}
                    <ul className="space-y-3 mb-8 flex-1">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          {feature.included ? (
                            <CheckCircle className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                          ) : (
                            <X className="w-5 h-5 text-slate-500 mt-0.5 flex-shrink-0" />
                          )}
                          <span className={`text-sm ${feature.included ? 'text-slate-300' : 'text-slate-500'}`}>
                            {feature.name}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* CTA Button */}
                    <Link
                      href={plan.ctaLink}
                      className={`block w-full py-3 text-center rounded-xl font-medium transition-all duration-300 ${
                        plan.popular
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white hover:shadow-lg hover:shadow-blue-500/25'
                          : 'bg-white/5 border border-white/20 text-white hover:bg-white/10'
                      }`}
                    >
                      {plan.cta}
                    </Link>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Add-ons Section */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Add-ons & Ekstra</h2>
            <p className="text-slate-400">Tambahkan fitur sesuai kebutuhan spesifik bisnis Anda</p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6">
            {addons.map((addon, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-800/40 backdrop-blur-sm rounded-xl border border-white/5 p-6 text-center"
              >
                <h3 className="text-white font-semibold mb-2">{addon.name}</h3>
                <div className="text-2xl font-bold text-white mb-1">{addon.price}</div>
                <p className="text-xs text-slate-400 mb-4">{addon.period}</p>
                <button className="text-cyan-400 text-sm hover:text-cyan-300 transition-colors">
                  Tambahkan
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Comparison */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Bandingkan Fitur</h2>
            <p className="text-slate-400">Pilih plan yang paling sesuai dengan kebutuhan Anda</p>
          </motion.div>

          <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden">
            {featureComparison.map((section, idx) => (
              <div key={idx} className="border-b border-white/5 last:border-0">
                <div className="p-4 bg-white/5">
                  <h3 className="text-white font-semibold">{section.category}</h3>
                </div>
                {section.features.map((feature, i) => (
                  <div key={i} className="grid grid-cols-4 gap-4 p-4 hover:bg-white/5 transition-colors">
                    <div className="col-span-1 text-slate-300 text-sm">{feature.name}</div>
                    <div className="col-span-1 text-center text-sm">
                      {feature.starter === '✓' ? (
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      ) : (
                        <span className="text-slate-500">{feature.starter}</span>
                      )}
                    </div>
                    <div className="col-span-1 text-center text-sm">
                      {feature.business === '✓' ? (
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      ) : (
                        <span className="text-slate-500">{feature.business}</span>
                      )}
                    </div>
                    <div className="col-span-1 text-center text-sm">
                      {feature.enterprise === '✓' ? (
                        <Check className="w-4 h-4 text-green-400 mx-auto" />
                      ) : (
                        <span className="text-slate-500">{feature.enterprise}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Apa Kata Pelanggan</h2>
            <p className="text-slate-400">Bergabung dengan ribuan bisnis yang telah mempercayai KirimCepat</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-slate-300 mb-4">"{testimonial.content}"</p>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-medium">{testimonial.name}</p>
                    <p className="text-slate-400 text-sm">{testimonial.role}</p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-white/5 rounded-full text-cyan-400">
                    {testimonial.plan}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-white mb-4">Pertanyaan Umum</h2>
            <p className="text-slate-400">Temukan jawaban untuk pertanyaan seputar harga dan billing</p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-800/40 backdrop-blur-sm rounded-xl border border-white/5 p-6"
              >
                <div className="flex items-start gap-4">
                  <HelpCircle className="w-5 h-5 text-cyan-400 mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="text-white font-medium mb-2">{faq.question}</h3>
                    <p className="text-slate-400 text-sm">{faq.answer}</p>
                    <span className="text-xs text-slate-500 mt-2 inline-block">
                      Kategori: {faq.category}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              href="/faq"
              className="inline-flex items-center gap-2 text-cyan-400 hover:text-cyan-300 transition-colors"
            >
              Lihat Semua FAQ <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Money Back Guarantee */}
      <section className="py-12 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-blue-500/10 to-cyan-400/10 rounded-3xl p-8 border border-white/5 text-center"
          >
            <div className="inline-flex p-4 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl mb-6">
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Garansi 30 Hari Uang Kembali</h3>
            <p className="text-slate-300 mb-6 max-w-2xl mx-auto">
              Jika tidak puas dengan layanan kami dalam 30 hari pertama, 
              kami akan mengembalikan 100% uang Anda. Tanpa syarat dan tanpa pertanyaan.
            </p>
            <Link
              href="/terms"
              className="text-cyan-400 hover:text-cyan-300 text-sm flex items-center justify-center gap-1"
            >
              Baca Syarat & Ketentuan <ChevronRight className="w-3 h-3" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Contact CTA */}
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
              <h2 className="text-3xl font-bold text-white mb-4">Masih Bingung?</h2>
              <p className="text-lg text-slate-300 mb-8">
                Tim kami siap membantu Anda memilih plan yang tepat untuk bisnis Anda
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link
                  href="/contact"
                  className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
                >
                  <Headphones className="w-4 h-4" />
                  Konsultasi Gratis
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/schedule"
                  className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  Jadwalkan Demo
                </Link>
              </div>

              {/* Contact Options */}
              <div className="mt-8 pt-8 border-t border-white/10 flex flex-wrap justify-center gap-6">
                <a href="tel:+622112345678" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                  <Phone className="w-4 h-4" />
                  +62 21 1234 5678
                </a>
                <a href="mailto:sales@kirimcepat.com" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                  <Mail className="w-4 h-4" />
                  sales@kirimcepat.com
                </a>
                <a href="#" className="flex items-center gap-2 text-sm text-slate-400 hover:text-cyan-400 transition-colors">
                  <MessageCircle className="w-4 h-4" />
                  Live Chat
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}