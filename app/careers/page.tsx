'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import Header from '@/components/ui/Header'
import Footer from '@/components/ui/Footer'
import { 
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Users,
  TrendingUp,
  Heart,
  Shield,
  Zap,
  Award,
  Coffee,
  Home,
  BookOpen,
  Gift,
  Plane,
  Laptop,
  Smartphone,
  Globe,
  Mail,
  ChevronRight,
  Search,
  Filter,
  Building2,
  Sparkles,
  Rocket,
  Target,
  Star,
  CheckCircle,
  MessageCircle,
  Calendar,
  GraduationCap,
  Users2,
  Network,
  Cpu,
  Palette,
  BarChart3,
  Headphones,
  Truck
} from 'lucide-react'

// Enhanced jobs data with more details
const jobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Engineering',
    workMode: 'Hybrid',
    experience: '5+ years',
    salary: 'Rp 15-25 Juta',
    description: 'Membangun dan mengoptimalkan aplikasi web dengan React, Next.js, dan teknologi modern.',
    requirements: [
      'Pengalaman 5+ tahun dengan React dan TypeScript',
      'Memahami Next.js dan server-side rendering',
      'Pengalaman dengan state management (Redux/Zustand)',
      'Memahami CSS-in-JS dan Tailwind CSS'
    ],
    benefits: [
      'Gaji kompetitif',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Asuransi kesehatan tambahan',
      'Work from home allowance'
    ],
    skills: ['React', 'TypeScript', 'Next.js', 'Tailwind'],
    posted: '2 days ago',
    urgent: true,
    remote: true
  },
  {
    id: 2,
    title: 'Backend Developer (Node.js)',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Engineering',
    workMode: 'Hybrid',
    experience: '3+ years',
    salary: 'Rp 12-20 Juta',
    description: 'Mengembangkan API dan microservices untuk mendukung platform pengiriman kami.',
    requirements: [
      'Pengalaman 3+ tahun dengan Node.js',
      'Memahami arsitektur microservices',
      'Pengalaman dengan PostgreSQL dan MongoDB',
      'Memahami Docker dan Kubernetes'
    ],
    benefits: [
      'Gaji kompetitif',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Asuransi kesehatan tambahan',
      'Work from home allowance'
    ],
    skills: ['Node.js', 'Express', 'PostgreSQL', 'Docker'],
    posted: '3 days ago',
    urgent: true,
    remote: false
  },
  {
    id: 3,
    title: 'Product Manager',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Product',
    workMode: 'Onsite',
    experience: '4+ years',
    salary: 'Rp 20-30 Juta',
    description: 'Memimpin pengembangan produk dan roadmap untuk platform KirimCepat.',
    requirements: [
      'Pengalaman 4+ tahun sebagai Product Manager',
      'Memahami agile methodologies',
      'Pengalaman dengan produk B2B dan B2C',
      'Analytical thinking dan data-driven'
    ],
    benefits: [
      'Gaji kompetitif',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Asuransi kesehatan tambahan',
      'Annual bonus'
    ],
    skills: ['Product Strategy', 'Agile', 'Analytics', 'Leadership'],
    posted: '1 week ago',
    urgent: false,
    remote: false
  },
  {
    id: 4,
    title: 'Customer Support Specialist',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Operations',
    workMode: 'Shift',
    experience: '1+ years',
    salary: 'Rp 5-8 Juta',
    description: 'Memberikan dukungan terbaik kepada pelanggan KirimCepat.',
    requirements: [
      'Pengalaman 1+ tahun di customer service',
      'Komunikasi yang baik',
      'Problem solving skills',
      'Bersedia bekerja dalam shift'
    ],
    benefits: [
      'Gaji kompetitif',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Shift allowance',
      'Training opportunities'
    ],
    skills: ['Communication', 'Problem Solving', 'Empathy'],
    posted: '5 days ago',
    urgent: true,
    remote: false
  },
  {
    id: 5,
    title: 'Sales Executive',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Sales',
    workMode: 'Onsite',
    experience: '2+ years',
    salary: 'Rp 8-15 Juta + Komisi',
    description: 'Mengembangkan bisnis dan mendapatkan klien baru untuk KirimCepat.',
    requirements: [
      'Pengalaman 2+ tahun di sales B2B',
      'Target oriented',
      'Network yang luas',
      'Kemampuan negosiasi yang baik'
    ],
    benefits: [
      'Gaji kompetitif',
      'Komisi tidak terbatas',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Car allowance'
    ],
    skills: ['Sales', 'Negotiation', 'Networking'],
    posted: '1 week ago',
    urgent: false,
    remote: false
  },
  {
    id: 6,
    title: 'UI/UX Designer',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Product',
    workMode: 'Hybrid',
    experience: '3+ years',
    salary: 'Rp 12-18 Juta',
    description: 'Mendesain pengalaman pengguna yang intuitif untuk aplikasi KirimCepat.',
    requirements: [
      'Pengalaman 3+ tahun sebagai UI/UX Designer',
      'Portofolio yang kuat',
      'Menguasai Figma dan design tools',
      'Memahami user research'
    ],
    benefits: [
      'Gaji kompetitif',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Asuransi kesehatan tambahan',
      'Design tools subscription'
    ],
    skills: ['Figma', 'UI Design', 'UX Research', 'Prototyping'],
    posted: '4 days ago',
    urgent: true,
    remote: true
  },
  {
    id: 7,
    title: 'Data Analyst',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Data',
    workMode: 'Hybrid',
    experience: '2+ years',
    salary: 'Rp 10-16 Juta',
    description: 'Menganalisis data untuk mendukung pengambilan keputusan bisnis.',
    requirements: [
      'Pengalaman 2+ tahun sebagai Data Analyst',
      'Menguasai SQL dan Python',
      'Pengalaman dengan visualization tools',
      'Statistical analysis skills'
    ],
    benefits: [
      'Gaji kompetitif',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Asuransi kesehatan tambahan',
      'Training budget'
    ],
    skills: ['SQL', 'Python', 'Tableau', 'Statistics'],
    posted: '6 days ago',
    urgent: false,
    remote: false
  },
  {
    id: 8,
    title: 'DevOps Engineer',
    type: 'Full Time',
    location: 'Jakarta',
    department: 'Engineering',
    workMode: 'Remote',
    experience: '3+ years',
    salary: 'Rp 15-25 Juta',
    description: 'Mengelola infrastruktur dan CI/CD pipeline untuk aplikasi KirimCepat.',
    requirements: [
      'Pengalaman 3+ tahun sebagai DevOps',
      'Menguasai AWS/GCP',
      'Pengalaman dengan Kubernetes',
      'Memahami Infrastructure as Code'
    ],
    benefits: [
      'Gaji kompetitif',
      'BPJS Kesehatan & Ketenagakerjaan',
      'Asuransi kesehatan tambahan',
      'Remote work setup'
    ],
    skills: ['AWS', 'Kubernetes', 'Terraform', 'CI/CD'],
    posted: '1 week ago',
    urgent: false,
    remote: true
  }
]

// Departments with counts
const departments = [
  { name: 'All Departments', count: jobs.length, icon: Building2 },
  { name: 'Engineering', count: jobs.filter(j => j.department === 'Engineering').length, icon: Cpu },
  { name: 'Product', count: jobs.filter(j => j.department === 'Product').length, icon: Palette },
  { name: 'Data', count: jobs.filter(j => j.department === 'Data').length, icon: BarChart3 },
  { name: 'Sales', count: jobs.filter(j => j.department === 'Sales').length, icon: TrendingUp },
  { name: 'Operations', count: jobs.filter(j => j.department === 'Operations').length, icon: Truck }
]

// Work modes
const workModes = ['All', 'Remote', 'Hybrid', 'Onsite', 'Shift']

// Benefits and perks
const benefits = [
  { icon: DollarSign, title: 'Gaji Kompetitif', description: 'Di atas rata-rata industri' },
  { icon: Heart, title: 'Asuransi Kesehatan', description: 'BPJS + tambahan' },
  { icon: Home, title: 'Work Flexibility', description: 'Remote & hybrid options' },
  { icon: Coffee, title: 'Snacks & Drinks', description: 'Stocked pantry' },
  { icon: BookOpen, title: 'Learning Budget', description: 'Rp 5J/tahun' },
  { icon: Gift, title: 'Bonus Tahunan', description: 'Performance based' },
  { icon: Plane, title: 'Annual Retreat', description: 'Company gathering' },
  { icon: Laptop, title: 'MacBook Pro', description: 'For all engineers' }
]

// Company values
const values = [
  {
    title: 'Innovation First',
    description: 'Kami selalu mencari cara baru untuk meningkatkan layanan',
    icon: Rocket,
    color: 'from-blue-500 to-cyan-400'
  },
  {
    title: 'Customer Obsessed',
    description: 'Kepuasan pelanggan adalah prioritas utama kami',
    icon: Heart,
    color: 'from-red-500 to-pink-400'
  },
  {
    title: 'Integrity',
    description: 'Kami menjunjung tinggi kejujuran dan transparansi',
    icon: Shield,
    color: 'from-green-500 to-emerald-400'
  },
  {
    title: 'Teamwork',
    description: 'Bekerja sama untuk mencapai tujuan bersama',
    icon: Users,
    color: 'from-purple-500 to-indigo-400'
  }
]

// Employee testimonials
const testimonials = [
  {
    name: 'Ahmad Wijaya',
    role: 'Senior Developer',
    avatar: '👨‍💻',
    text: 'Bekerja di KirimCepat memberi saya kesempatan untuk berkembang dan belajar teknologi terbaru setiap hari.',
    years: '2 years'
  },
  {
    name: 'Siti Rahayu',
    role: 'Product Manager',
    avatar: '👩‍💼',
    text: 'Budaya kerja yang supportive dan tim yang solid membuat saya betah bekerja di sini.',
    years: '3 years'
  },
  {
    name: 'Budi Santoso',
    role: 'Sales Executive',
    avatar: '👨‍💼',
    text: 'Komisi tidak terbatas dan kesempatan karir yang jelas menjadi nilai plus.',
    years: '1.5 years'
  }
]

// Hiring process
const hiringProcess = [
  {
    step: 1,
    title: 'Apply',
    description: 'Kirim CV dan portfolio melalui form online',
    icon: Mail
  },
  {
    step: 2,
    title: 'Initial Screening',
    description: 'HR interview untuk mengenal kamu lebih jauh',
    icon: Users
  },
  {
    step: 3,
    title: 'Technical Test',
    description: 'Tes kemampuan sesuai posisi yang dilamar',
    icon: Cpu
  },
  {
    step: 4,
    title: 'Final Interview',
    description: 'Interview dengan user dan hiring manager',
    icon: Users2
  },
  {
    step: 5,
    title: 'Offer',
    description: 'Penawaran dan negosiasi kontrak',
    icon: Gift
  }
]

// FAQ data
const faqs = [
  {
    question: 'Bagaimana cara melamar pekerjaan?',
    answer: 'Anda dapat melamar melalui form di website ini atau mengirim CV ke careers@kirimcepat.com'
  },
  {
    question: 'Apakah ada program magang?',
    answer: 'Ya, kami membuka program magang setiap semester. Silakan cek halaman ini untuk update.'
  },
  {
    question: 'Berapa lama proses rekrutmen?',
    answer: 'Proses rekrutmen biasanya memakan waktu 2-3 minggu tergantung posisi.'
  },
  {
    question: 'Apakah ada tes kesehatan?',
    answer: 'Ya, setelah lolos interview akan ada medical check-up yang ditanggung perusahaan.'
  }
]

export default function CareersPage() {
  const [selectedDepartment, setSelectedDepartment] = useState('All Departments')
  const [selectedWorkMode, setSelectedWorkMode] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedJob, setSelectedJob] = useState(null)
  const [showRemoteOnly, setShowRemoteOnly] = useState(false)
  const [showUrgentOnly, setShowUrgentOnly] = useState(false)

  const filteredJobs = jobs.filter(job => {
    const matchesDepartment = selectedDepartment === 'All Departments' || job.department === selectedDepartment
    const matchesWorkMode = selectedWorkMode === 'All' || job.workMode === selectedWorkMode
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesRemote = !showRemoteOnly || job.remote
    const matchesUrgent = !showUrgentOnly || job.urgent
    return matchesDepartment && matchesWorkMode && matchesSearch && matchesRemote && matchesUrgent
  })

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
            <Rocket className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Join Our Mission
            </span>
          </motion.div>

          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Karir di{' '}
            <span className="bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400 bg-clip-text text-transparent">
              KirimCepat
            </span>
          </h1>
          
          <p className="text-xl text-slate-300 mb-8 max-w-2xl mx-auto">
            Bergabunglah dengan tim yang passionate dalam merevolusi industri logistik Indonesia. 
            Kami mencari talenta terbaik untuk tumbuh bersama.
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              href="#jobs"
              className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
            >
              Lihat Lowongan
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="#culture"
              className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 backdrop-blur-sm flex items-center gap-2"
            >
              <Heart className="w-4 h-4" />
              Kenali Kami
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center"
            >
              <div className="text-3xl font-bold text-white mb-2">150+</div>
              <div className="text-slate-400">Employees</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center"
            >
              <div className="text-3xl font-bold text-white mb-2">8</div>
              <div className="text-slate-400">Departments</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center"
            >
              <div className="text-3xl font-bold text-white mb-2">4.8</div>
              <div className="text-slate-400">Glassdoor Rating</div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              viewport={{ once: true }}
              className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center"
            >
              <div className="text-3xl font-bold text-white mb-2">92%</div>
              <div className="text-slate-400">Employee Satisfaction</div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why Join Us */}
      <section id="culture" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Why Join KirimCepat?</h2>
            <p className="text-slate-400 text-lg">Lebih dari sekadar pekerjaan, kami menawarkan karir dan pengembangan diri</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 hover:border-white/10 transition-all duration-300"
                >
                  <div className="inline-flex p-3 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-xl mb-4">
                    <Icon className="w-6 h-6 text-cyan-400" />
                  </div>
                  <h3 className="text-white font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-slate-400 text-sm">{benefit.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Company Values */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Our Values</h2>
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
                  className="relative group"
                >
                  <div className={`absolute inset-0 bg-gradient-to-r ${value.color} rounded-2xl blur-xl opacity-0 group-hover:opacity-20 transition-opacity duration-500`} />
                  <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center">
                    <div className={`inline-flex p-3 bg-gradient-to-r ${value.color} rounded-xl mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">{value.title}</h3>
                    <p className="text-slate-400 text-sm">{value.description}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Hiring Process */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Hiring Process</h2>
            <p className="text-slate-400 text-lg">Langkah-langkah menuju karir impian di KirimCepat</p>
          </motion.div>

          <div className="grid md:grid-cols-5 gap-4">
            {hiringProcess.map((step, index) => {
              const Icon = step.icon
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="relative"
                >
                  <div className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6 text-center">
                    <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full text-white font-bold mb-4">
                      {step.step}
                    </div>
                    <Icon className="w-8 h-8 text-cyan-400 mx-auto mb-3" />
                    <h3 className="text-white font-semibold mb-2">{step.title}</h3>
                    <p className="text-slate-400 text-xs">{step.description}</p>
                  </div>
                  {index < hiringProcess.length - 1 && (
                    <div className="hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 bg-gradient-to-r from-blue-500/50 to-cyan-400/50" />
                  )}
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Employee Testimonials */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">What Our Team Says</h2>
            <p className="text-slate-400 text-lg">Cerita dari karyawan yang bekerja di KirimCepat</p>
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
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-2xl">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h3 className="text-white font-semibold">{testimonial.name}</h3>
                    <p className="text-slate-400 text-sm">{testimonial.role}</p>
                  </div>
                </div>
                <p className="text-slate-300 mb-4">"{testimonial.text}"</p>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock className="w-3 h-3" />
                  {testimonial.years} di KirimCepat
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Job Search Section */}
      <section id="jobs" className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Open Positions</h2>
            <p className="text-slate-400 text-lg">Temukan posisi yang sesuai dengan keahlian Anda</p>
          </motion.div>

          {/* Search and Filters */}
          <div className="mb-8 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari posisi atau deskripsi pekerjaan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 bg-slate-800/40 border border-white/5 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400/50 transition-colors"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowRemoteOnly(!showRemoteOnly)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                    showRemoteOnly
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  <Laptop className="w-4 h-4" />
                  Remote Only
                </button>
                <button
                  onClick={() => setShowUrgentOnly(!showUrgentOnly)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 flex items-center gap-2 ${
                    showUrgentOnly
                      ? 'bg-gradient-to-r from-yellow-500 to-orange-400 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  <Zap className="w-4 h-4" />
                  Urgent
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {departments.map((dept) => {
                  const Icon = dept.icon
                  return (
                    <button
                      key={dept.name}
                      onClick={() => setSelectedDepartment(dept.name)}
                      className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-300 flex items-center gap-2 ${
                        selectedDepartment === dept.name
                          ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                          : 'bg-white/5 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {dept.name} ({dept.count})
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex gap-2">
              {workModes.map((mode) => (
                <button
                  key={mode}
                  onClick={() => setSelectedWorkMode(mode)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300 ${
                    selectedWorkMode === mode
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white'
                      : 'bg-white/5 text-slate-400 hover:bg-white/10'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Jobs List */}
          <div className="space-y-4">
            {filteredJobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                viewport={{ once: true }}
                className="relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-cyan-400/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 overflow-hidden">
                  <div className="p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">
                            {job.title}
                          </h3>
                          {job.urgent && (
                            <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-xs font-medium flex items-center gap-1">
                              <Zap className="w-3 h-3" />
                              Urgent
                            </span>
                          )}
                          {job.remote && (
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium flex items-center gap-1">
                              <Laptop className="w-3 h-3" />
                              Remote
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-4 mb-3">
                          <span className="text-slate-400 text-sm flex items-center gap-1">
                            <Building2 className="w-4 h-4" />
                            {job.department}
                          </span>
                          <span className="text-slate-400 text-sm flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {job.location}
                          </span>
                          <span className="text-slate-400 text-sm flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {job.workMode}
                          </span>
                          <span className="text-slate-400 text-sm flex items-center gap-1">
                            <Briefcase className="w-4 h-4" />
                            {job.type}
                          </span>
                          <span className="text-slate-400 text-sm flex items-center gap-1">
                            <GraduationCap className="w-4 h-4" />
                            {job.experience}
                          </span>
                          <span className="text-green-400 text-sm flex items-center gap-1">
                            <DollarSign className="w-4 h-4" />
                            {job.salary}
                          </span>
                        </div>

                        <p className="text-slate-300 text-sm mb-3">
                          {job.description}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {job.skills.map((skill, i) => (
                            <span
                              key={i}
                              className="px-3 py-1 bg-white/5 rounded-lg text-xs text-slate-300"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-4 text-xs">
                          <span className="text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Posted {job.posted}
                          </span>
                        </div>
                      </div>

                      <Link
                        href={`/careers/${job.id}`}
                        className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300 whitespace-nowrap"
                      >
                        Apply Now
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6 bg-slate-900/50">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Frequently Asked Questions</h2>
            <p className="text-slate-400 text-lg">Pertanyaan yang sering diajukan tentang karir di KirimCepat</p>
          </motion.div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-800/40 backdrop-blur-sm rounded-2xl border border-white/5 p-6"
              >
                <h3 className="text-white font-semibold mb-2">{faq.question}</h3>
                <p className="text-slate-400">{faq.answer}</p>
              </motion.div>
            ))}
          </div>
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
                Tidak Menemukan Posisi yang Sesuai?
              </h2>
              <p className="text-lg text-slate-300 mb-8">
                Kirimkan CV Anda ke tim rekrutmen kami. Kami akan menghubungi jika ada posisi yang sesuai.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Link
                  href="mailto:careers@kirimcepat.com"
                  className="group px-8 py-4 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-blue-500/25 transition-all duration-300 flex items-center gap-2"
                >
                  <Mail className="w-4 h-4" />
                  careers@kirimcepat.com
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/contact"
                  className="px-8 py-4 bg-white/5 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  Hubungi HR
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  )
}