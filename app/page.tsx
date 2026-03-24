'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'

export default function LandingPage() {
  const [mounted, setMounted] = useState(false)
  const [trackingCode, setTrackingCode] = useState('')
  const heroRef = useRef<HTMLDivElement>(null)
  
  // Initialize with default values
  const [heroOpacity, setHeroOpacity] = useState(1)
  const [heroScale, setHeroScale] = useState(1)

  useEffect(() => {
    setMounted(true)
    
    // Set up scroll listener after mount
    const handleScroll = () => {
      if (heroRef.current) {
        const rect = heroRef.current.getBoundingClientRect()
        const windowHeight = window.innerHeight
        const elementHeight = rect.height
        
        // Calculate scroll progress safely
        let scrollProgress = 0
        if (elementHeight > windowHeight) {
          scrollProgress = Math.max(0, Math.min(1, -rect.top / (elementHeight - windowHeight)))
        }
        
        const newOpacity = 1 - scrollProgress * 0.7
        const newScale = 1 - scrollProgress * 0.05
        
        // Ensure we don't have NaN or invalid values
        setHeroOpacity(isNaN(newOpacity) ? 1 : newOpacity)
        setHeroScale(isNaN(newScale) ? 1 : newScale)
      }
    }
    
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll() // Initial calculation
    
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const fadeInUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.8, ease: [0.6, -0.05, 0.01, 0.99] }
    }
  }

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3
      }
    }
  }

  const floatAnimation = {
    y: [-20, 20, -20],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }

  const handleTrackDelivery = (e: React.FormEvent) => {
    e.preventDefault()
    if (trackingCode.trim()) {
      window.location.href = `/tracking?code=${trackingCode}`
    }
  }

  if (!mounted) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Modern Navigation with Glassmorphism */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl bg-slate-900/40 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
        <div className="px-8 py-4 flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3"
          >
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/30">
                <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse" />
            </div>
            <div>
              <span className="text-2xl font-bold text-white tracking-tight">Kirim<span className="text-blue-400">Cepat</span></span>
              <span className="block text-xs text-slate-400">Professional Courier Service</span>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center gap-3"
          >
            <Link href="/login">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2.5 text-white font-medium rounded-xl border border-white/20 hover:bg-white/10 transition-all duration-300"
              >
                Masuk
              </motion.button>
            </Link>
            <Link href="/register/courier">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-blue-500/40 transition-all duration-300"
              >
                Daftar Kurir
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section with Parallax */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center px-6 overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          {/* Gradient Orbs */}
          <motion.div 
            animate={floatAnimation}
            className="absolute top-40 left-20 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ ...floatAnimation, transition: { ...floatAnimation.transition, delay: 2 } }}
            className="absolute bottom-40 right-20 w-[600px] h-[600px] bg-purple-600/20 rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ ...floatAnimation, transition: { ...floatAnimation.transition, delay: 4 } }}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-600/10 rounded-full blur-3xl"
          />
          
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-20" />
          
          {/* Floating Particles */}
          {[...Array(20)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-white/30 rounded-full"
              initial={{
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
              }}
              animate={{
                y: [null, -30, 30, -30],
                x: [null, 30, -30, 30],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                ease: "linear"
              }}
            />
          ))}
        </div>

        <div 
          style={{ opacity: heroOpacity, transform: `scale(${heroScale})` }}
          className="relative z-10 max-w-6xl mx-auto text-center"
        >
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            {/* Badge */}
            <motion.div variants={fadeInUp} className="mb-8">
              <span className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border border-blue-400/20 rounded-full">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                <span className="text-blue-300 text-sm font-medium tracking-wide">TRUSTED BY 10,000+ BUSINESSES</span>
              </span>
            </motion.div>

            {/* Main Heading */}
            <motion.h1 
              variants={fadeInUp}
              className="text-6xl md:text-8xl font-bold text-white mb-6 leading-[1.1] tracking-tight"
            >
              Revolutionizing
              <span className="block bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Delivery Management
              </span>
            </motion.h1>

            <motion.p 
              variants={fadeInUp}
              className="text-xl md:text-2xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed"
            >
              Experience seamless package delivery with real-time tracking, 
              professional courier management, and comprehensive analytics.
            </motion.p>

            {/* Tracking Input Section - NEW FEATURE */}
            <motion.div 
              variants={fadeInUp}
              className="max-w-2xl mx-auto mb-12"
            >
              <form onSubmit={handleTrackDelivery} className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-300" />
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={trackingCode}
                    onChange={(e) => setTrackingCode(e.target.value)}
                    placeholder="Masukkan nomor resi / tracking code"
                    className="w-full px-6 py-5 bg-slate-900/90 border border-white/10 rounded-2xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-400/50 transition-all pr-36"
                  />
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="absolute right-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-blue-500/30 transition-all"
                  >
                    Lacak Paket
                  </motion.button>
                </div>
              </form>
              <p className="text-sm text-slate-500 mt-3">
                Contoh: KC-123456789 • Masukkan nomor resi untuk melacak kiriman Anda
              </p>
            </motion.div>

            {/* CTA Buttons */}
            <motion.div 
              variants={fadeInUp}
              className="flex flex-col sm:flex-row gap-5 justify-center"
            >
              <Link href="/register/business">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="group relative px-8 py-5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-2xl text-lg shadow-2xl shadow-blue-500/25 hover:shadow-blue-500/40 transition-all overflow-hidden"
                >
                  <span className="relative z-10">Mulai Bisnis Anda</span>
                  <motion.div 
                    className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-500"
                    initial={{ x: '100%' }}
                    whileHover={{ x: 0 }}
                    transition={{ duration: 0.3 }}
                  />
                </motion.button>
              </Link>
              <Link href="/register/courier">
                <motion.button 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="px-8 py-5 bg-white/5 backdrop-blur-sm border border-white/20 text-white font-semibold rounded-2xl text-lg hover:bg-white/10 transition-all"
                >
                  Gabung Jadi Kurir
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center">
            <div className="w-1 h-2 bg-white/60 rounded-full mt-2" />
          </div>
        </motion.div>
      </section>

      {/* Live Tracking Preview - NEW SECTION */}
      <section className="py-20 px-6 relative">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-slate-800/50 via-slate-900/50 to-slate-800/50 backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-2xl"
          >
            <div className="flex flex-col lg:flex-row items-center gap-8">
              <div className="lg:w-1/2">
                <h3 className="text-3xl font-bold text-white mb-4">Live Tracking System</h3>
                <p className="text-slate-300 mb-6">Pantau perjalanan paket Anda secara real-time dengan sistem tracking canggih kami.</p>
                <div className="space-y-4">
                  {[
                    { status: 'Paket Diterima', time: '09:30', completed: true },
                    { status: 'Dalam Perjalanan', time: '10:45', completed: true },
                    { status: 'Sortir Cabang', time: '11:20', completed: false },
                    { status: 'Sedang Dikirim', time: 'Estimasi 14:00', completed: false },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${item.completed ? 'bg-green-500' : 'bg-slate-700'}`}>
                        {item.completed ? '✓' : '○'}
                      </div>
                      <div className="flex-1">
                        <p className="text-white font-medium">{item.status}</p>
                        <p className="text-sm text-slate-400">{item.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="lg:w-1/2">
                <div className="bg-slate-800/50 rounded-2xl p-6 border border-white/5">
                  <div className="aspect-video bg-gradient-to-br from-slate-700 to-slate-800 rounded-xl flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                        <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                        </svg>
                      </div>
                      <p className="text-white font-medium">Interactive Map Preview</p>
                      <p className="text-sm text-slate-400">Real-time courier tracking</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: '10K+', label: 'Pengiriman per Hari', icon: '📦' },
              { value: '500+', label: 'Kurir Profesional', icon: '👥' },
              { value: '50+', label: 'Kota Tersebar', icon: '🏙️' },
              { value: '98%', label: 'Tingkat Kepuasan', icon: '⭐' },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center p-6 bg-slate-800/30 rounded-2xl border border-white/5 backdrop-blur-sm"
              >
                <div className="text-4xl mb-3">{stat.icon}</div>
                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6 bg-gradient-to-b from-slate-900/50 to-transparent">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-blue-400 font-semibold text-sm tracking-wider uppercase mb-3 block">Fitur Unggulan</span>
            <h2 className="text-5xl font-bold text-white mb-4">Solusi Lengkap untuk</h2>
            <p className="text-xl text-slate-300">Bisnis Pengiriman Modern</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: '⚡',
                title: 'Smart Routing',
                desc: 'Optimasi rute pengiriman dengan AI untuk efisiensi maksimal',
                gradient: 'from-amber-500 to-orange-500'
              },
              {
                icon: '🔒',
                title: 'Blockchain Security',
                desc: 'Keamanan data terenkripsi dengan teknologi blockchain',
                gradient: 'from-blue-500 to-cyan-500'
              },
              {
                icon: '📱',
                title: 'Mobile-First Platform',
                desc: 'Akses penuh melalui web dan mobile app',
                gradient: 'from-purple-500 to-pink-500'
              },
              {
                icon: '🤖',
                title: 'AI Predictions',
                desc: 'Prediksi waktu pengiriman akurat berbasis machine learning',
                gradient: 'from-green-500 to-emerald-500'
              },
              {
                icon: '📊',
                title: 'Advanced Analytics',
                desc: 'Dashboard analitik real-time untuk pengambilan keputusan',
                gradient: 'from-red-500 to-rose-500'
              },
              {
                icon: '🌐',
                title: 'Global Coverage',
                desc: 'Jaringan pengiriman nasional dan internasional',
                gradient: 'from-indigo-500 to-blue-500'
              }
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
                className="group relative bg-slate-800/30 backdrop-blur-sm rounded-2xl p-8 border border-white/5 hover:border-white/10 transition-all"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 rounded-2xl transition-opacity`} />
                <div className="relative">
                  <div className={`text-4xl mb-5 w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-white font-bold text-xl mb-3">{feature.title}</h3>
                  <p className="text-slate-400 leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-blue-400 font-semibold text-sm tracking-wider uppercase mb-3 block">Testimonial</span>
            <h2 className="text-5xl font-bold text-white mb-4">Apa Kata Mereka</h2>
            <p className="text-xl text-slate-300">Dipercaya oleh ribuan bisnis dan kurir profesional</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'Budi Santoso',
                role: 'CEO, TokoSaya',
                content: 'Pengiriman jadi lebih efisien dengan sistem tracking real-time. Customer puas!',
                rating: 5,
                image: '👨‍💼'
              },
              {
                name: 'Rina Wijaya',
                role: 'Kurir Professional',
                content: 'Platformnya user-friendly, pembayaran cepat, dan support responsif. Recommended!',
                rating: 5,
                image: '👩‍💼'
              },
              {
                name: 'Ahmad Hidayat',
                role: 'Owner, FashionHub',
                content: 'Laporan detail dan analitik membantu kami mengoptimalkan rute pengiriman.',
                rating: 5,
                image: '👨‍💻'
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-8 border border-white/5"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center text-3xl">
                    {testimonial.image}
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg">{testimonial.name}</h4>
                    <p className="text-sm text-slate-400">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-slate-300 mb-4">"{testimonial.content}"</p>
                <div className="flex gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <span key={i} className="text-yellow-400">★</span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-3xl blur-2xl opacity-30" />
          <div className="relative bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-16 border border-white/10 text-center overflow-hidden">
            <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
            <div className="relative z-10">
              <h2 className="text-5xl font-bold text-white mb-4">Siap Transformasi Bisnis Anda?</h2>
              <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto">
                Bergabung dengan ribuan bisnis dan kurir profesional yang sudah menggunakan KirimCepat
              </p>
              <div className="flex flex-col sm:flex-row gap-5 justify-center">
                <Link href="/register/business">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-10 py-5 bg-white text-slate-900 font-bold rounded-xl text-lg hover:bg-slate-100 transition-all shadow-2xl"
                  >
                    Daftar Sekarang
                  </motion.button>
                </Link>
                <Link href="/contact">
                  <motion.button 
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="px-10 py-5 bg-transparent border-2 border-white/20 text-white font-bold rounded-xl text-lg hover:bg-white/5 transition-all"
                  >
                    Hubungi Sales
                  </motion.button>
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Modern Footer */}
      <footer className="py-12 px-6 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-xl font-bold text-white">KirimCepat</span>
              </div>
              <p className="text-sm text-slate-400">Professional courier service for modern businesses.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/features" className="hover:text-blue-400 transition">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-blue-400 transition">Pricing</Link></li>
                <li><Link href="/api" className="hover:text-blue-400 transition">API</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/about" className="hover:text-blue-400 transition">About</Link></li>
                <li><Link href="/blog" className="hover:text-blue-400 transition">Blog</Link></li>
                <li><Link href="/careers" className="hover:text-blue-400 transition">Careers</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-slate-400">
                <li><Link href="/help" className="hover:text-blue-400 transition">Help Center</Link></li>
                <li><Link href="/contact" className="hover:text-blue-400 transition">Contact</Link></li>
                <li><Link href="/faq" className="hover:text-blue-400 transition">FAQ</Link></li>
              </ul>
            </div>
          </div>
          <div className="text-center pt-8 border-t border-white/10">
            <p className="text-sm text-slate-500">© 2024 KirimCepat. All rights reserved. Made with ❤️ for modern logistics.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}