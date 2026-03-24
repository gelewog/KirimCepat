'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion, useAnimation } from 'framer-motion'
import { useInView } from 'react-intersection-observer'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { 
  Users, 
  Package, 
  MapPin, 
  Star, 
  Award, 
  TrendingUp,
  Shield,
  Clock,
  Truck,
  Globe,
  ChevronRight,
  Quote,
  Linkedin,
  Twitter,
  Mail,
  Building2,
  Rocket,
  Target,
  Zap,
  Sparkles
} from 'lucide-react'

// Statistik dengan icon dan animasi counter
const stats = [
  { 
    value: 10000, 
    label: 'Pengiriman per Hari', 
    suffix: '+',
    icon: Package,
    color: 'from-blue-500 to-cyan-400'
  },
  { 
    value: 500, 
    label: 'Kurir Profesional', 
    suffix: '+',
    icon: Users,
    color: 'from-purple-500 to-pink-400'
  },
  { 
    value: 50, 
    label: 'Kota Tersebar', 
    suffix: '+',
    icon: MapPin,
    color: 'from-green-500 to-emerald-400'
  },
  { 
    value: 98, 
    label: 'Tingkat Kepuasan', 
    suffix: '%',
    icon: Star,
    color: 'from-yellow-500 to-orange-400'
  }
]

// Tim dengan informasi lebih detail
const team = [
  { 
    name: 'Ahmad Wijaya', 
    role: 'CEO & Co-Founder', 
    image: '/team/ahmad.jpg',
    bio: 'Mantan Head of Logistics di Gojek dengan pengalaman 10+ tahun di industri logistik',
    social: { linkedin: '#', twitter: '#', email: 'ahmad@kirimcepat.com' }
  },
  { 
    name: 'Siti Rahayu', 
    role: 'CTO & Co-Founder', 
    image: '/team/siti.jpg',
    bio: 'Ex-Senior Engineer di Google, ahli dalam AI dan optimasi rute pengiriman',
    social: { linkedin: '#', twitter: '#', email: 'siti@kirimcepat.com' }
  },
  { 
    name: 'Budi Santoso', 
    role: 'Head of Operations', 
    image: '/team/budi.jpg',
    bio: 'Berpengalaman mengelola operasi ribuan kurir di berbagai kota besar',
    social: { linkedin: '#', twitter: '#', email: 'budi@kirimcepat.com' }
  },
  { 
    name: 'Rina Permata', 
    role: 'Head of Product', 
    image: '/team/rina.jpg',
    bio: 'Product leader dengan portofolio aplikasi dengan jutaan pengguna aktif',
    social: { linkedin: '#', twitter: '#', email: 'rina@kirimcepat.com' }
  }
]

// Nilai-nilai perusahaan
const values = [
  {
    title: 'Inovasi Berkelanjutan',
    description: 'Terus mengembangkan teknologi untuk efisiensi pengiriman maksimal',
    icon: Rocket,
    color: 'from-blue-500 to-cyan-400'
  },
  {
    title: 'Integritas Tinggi',
    description: 'Menjamin keamanan dan kepercayaan dalam setiap pengiriman',
    icon: Shield,
    color: 'from-purple-500 to-pink-400'
  },
  {
    title: 'Kecepatan Respons',
    description: 'Pelayanan cepat dan tanggap 24/7 untuk kebutuhan Anda',
    icon: Zap,
    color: 'from-yellow-500 to-orange-400'
  },
  {
    title: 'Kepuasan Pelanggan',
    description: 'Fokus pada pengalaman terbaik untuk setiap pelanggan',
    icon: Sparkles,
    color: 'from-green-500 to-emerald-400'
  }
]

// Timeline perjalanan perusahaan
const timeline = [
  {
    year: '2020',
    title: 'Awal Perjalanan',
    description: 'KirimCepat didirikan dengan visi merevolusi logistik Indonesia',
    icon: Rocket
  },
  {
    year: '2021',
    title: 'Ekspansi Pertama',
    description: 'Hadir di 10 kota besar dengan 100 kurir profesional',
    icon: Building2
  },
  {
    year: '2022',
    title: 'Terobosan Teknologi',
    description: 'Meluncurkan fitur AI untuk optimasi rute pengiriman',
    icon: TrendingUp
  },
  {
    year: '2023',
    title: 'Skala Nasional',
    description: 'Melayani 50+ kota dengan ribuan pengiriman setiap hari',
    icon: Globe
  }
]

// Testimoni mitra
const testimonials = [
  {
    quote: 'KirimCepat telah mengubah cara kami mengelola logistik. Pengiriman lebih cepat dan tracking real-time sangat membantu.',
    author: 'PT Maju Bersama',
    position: 'E-commerce Partner',
    rating: 5
  },
  {
    quote: 'Layanan yang sangat profesional dan responsif. Tim support selalu siap membantu 24/7.',
    author: 'UD Sumber Rejeki',
    position: 'UMKM Partner',
    rating: 5
  }
]

// Komponen Counter Animation
const Counter = ({ value, suffix = '' }: { value: number; suffix?: string }) => {
  const [count, setCount] = useState(0)
  const controls = useAnimation()
  const [ref, inView] = useInView()

  useEffect(() => {
    if (inView) {
      let start = 0
      const end = value
      const duration = 2000
      const increment = end / (duration / 16)

      const timer = setInterval(() => {
        start += increment
        if (start < end) {
          setCount(Math.floor(start))
        } else {
          setCount(end)
          clearInterval(timer)
        }
      }, 16)

      return () => clearInterval(timer)
    }
  }, [inView, value])

  return (
    <span ref={ref} className="text-4xl font-bold text-white mx-2">
      {count.toLocaleString()}{suffix}
    </span>
  )
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <Header />

      {/* Hero Section with Parallax */}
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
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Inovasi Logistik Modern
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Tentang{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              KirimCepat
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Kami menghubungkan bisnis dengan jutaan kurir profesional melalui teknologi mutakhir, 
            menciptakan ekosistem logistik yang efisien dan terpercaya di seluruh Indonesia.
          </p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex flex-wrap gap-4 justify-center"
          >
            <Link
              href="/register"
              className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
            >
              Mulai Sekarang
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 backdrop-blur-sm"
            >
              Hubungi Tim
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* Stats Section dengan Animasi Counter */}
      <section className="py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1, duration: 0.5 }}
                  viewport={{ once: true }}
                  className="group relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="relative p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 hover:border-white/10 transition-all duration-300">
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${stat.color} bg-opacity-10 mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <Counter value={stat.value} suffix={stat.suffix} />
                    <div className="text-slate-400 mt-2">{stat.label}</div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Mission & Vision dengan Desain Modern */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-3xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500" />
              <div className="relative p-8 bg-slate-800/40 backdrop-blur-sm rounded-3xl border border-white/5 h-full">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-xl">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-white">Misi Kami</h2>
                </div>
                <p className="text-slate-300 leading-relaxed text-lg">
                  Menyederhanakan logistik pengiriman barang di Indonesia dengan teknologi mutakhir. 
                  Kami percaya setiap bisnis, besar maupun kecil, berhak mendapatkan akses ke layanan 
                  pengiriman yang andal, efisien, dan terjangkau.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl">
                    <div className="text-2xl font-bold text-white">100%</div>
                    <div className="text-sm text-slate-400">Transparansi</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl">
                    <div className="text-2xl font-bold text-white">24/7</div>
                    <div className="text-sm text-slate-400">Dukungan</div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative group"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-400 rounded-3xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500" />
              <div className="relative p-8 bg-slate-800/40 backdrop-blur-sm rounded-3xl border border-white/5 h-full">
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-400 rounded-xl">
                    <Rocket className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-3xl font-bold text-white">Visi Kami</h2>
                </div>
                <p className="text-slate-300 leading-relaxed text-lg">
                  Menjadi platform pengiriman nomor satu di Indonesia yang memberdayakan bisnis 
                  untuk berkembang dan memberikan pengalaman pengiriman terbaik bagi setiap pelanggan, 
                  dengan standar internasional.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-xl">
                    <div className="text-2xl font-bold text-white">#1</div>
                    <div className="text-sm text-slate-400">di Indonesia</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl">
                    <div className="text-2xl font-bold text-white">2025</div>
                    <div className="text-sm text-slate-400">Target Global</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section dengan Cards Interaktif */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Nilai-Nilai Kami</h2>
            <p className="text-slate-400 text-lg">Prinsip yang memandu setiap langkah kami</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="group relative"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${value.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className="relative p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 group-hover:border-white/10 transition-all duration-300 h-full">
                    <div className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${value.color} bg-opacity-10 mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">{value.title}</h3>
                    <p className="text-slate-400 text-sm">{value.description}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Perjalanan Kami</h2>
            <p className="text-slate-400 text-lg">Dari awal hingga menjadi platform terpercaya</p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-6">
            {timeline.map((item, index) => {
              const Icon = item.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="relative mb-4">
                      <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center">
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      {index < timeline.length - 1 && (
                        <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-blue-500/50 to-cyan-400/50" />
                      )}
                    </div>
                    <div className="text-2xl font-bold text-white mb-2">{item.year}</div>
                    <h3 className="text-lg font-semibold text-white mb-2">{item.title}</h3>
                    <p className="text-sm text-slate-400">{item.description}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Team Section dengan Profile Cards */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Tim Eksekutif</h2>
            <p className="text-slate-400 text-lg">Para profesional di balik kesuksesan KirimCepat</p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {team.map((member, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group relative"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500" />
                <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center group-hover:border-white/10 transition-all duration-300">
                  <div className="relative mb-4">
                    <div className="w-24 h-24 mx-auto bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center text-4xl">
                      {member.name.charAt(0)}
                    </div>
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <a href={member.social.linkedin} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                        <Linkedin className="w-4 h-4 text-white" />
                      </a>
                      <a href={member.social.twitter} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                        <Twitter className="w-4 h-4 text-white" />
                      </a>
                      <a href={`mailto:${member.social.email}`} className="p-2 bg-white/10 rounded-lg hover:bg-white/20 transition-colors">
                        <Mail className="w-4 h-4 text-white" />
                      </a>
                    </div>
                  </div>
                  <h3 className="text-white font-semibold mb-1">{member.name}</h3>
                  <p className="text-cyan-400 text-sm mb-2">{member.role}</p>
                  <p className="text-slate-400 text-xs">{member.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Apa Kata Mitra</h2>
            <p className="text-slate-400 text-lg">Kepercayaan yang telah kami bangun</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative p-6 bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5">
                  <Quote className="w-8 h-8 text-cyan-400 mb-4 opacity-50" />
                  <p className="text-slate-300 mb-4">{testimonial.quote}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">{testimonial.author}</div>
                      <div className="text-sm text-slate-400">{testimonial.position}</div>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section dengan Desain Menarik */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-3xl blur-2xl opacity-20" />
          <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-12 text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Bergabung dengan{' '}
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                KirimCepat
              </span>
            </h2>
            <p className="text-xl text-slate-300 mb-8">
              Mari bersama merevolusi industri pengiriman di Indonesia
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                href="/register"
                className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
              >
                Daftar Sekarang
                <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/contact"
                className="px-8 py-4 bg-white/10 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/20 transition-all duration-300 backdrop-blur-sm"
              >
                Hubungi Kami
              </Link>
            </div>
          </div>
        </motion.div>
      </section>

      <Footer />
    </div>
  )
}