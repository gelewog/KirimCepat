'use client'

import { useState, useEffect } from 'react'
import { signIn, useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence, Variants } from 'framer-motion'
import Link from 'next/link'

// Types
type AuthMode = 'login' | 'register'
type UserRole = 'COURIER' | 'CUSTOMER'
type VehicleType = 'MOTOR' | 'MOBIL' | 'PICKUP'

interface RegisterData {
  // Step 1 - Account Data
  name: string
  email: string
  password: string
  confirmPassword: string
  // Step 2 - Personal Data
  phone: string
  address: string
  dateOfBirth: string
  // Step 3 - Courier Data
  vehicleType: VehicleType
  licensePlate: string
  simNumber: string
  vehicleDocument?: File | null
  profileImage?: File | null
}

interface FormErrors {
  [key: string]: string
}

export default function AuthPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()

  // Auth mode state
  const [mode, setMode] = useState<AuthMode>('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Register step state (1, 2, 3)
  const [currentStep, setCurrentStep] = useState(1)
  const [errors, setErrors] = useState<FormErrors>({})

  // Login form state
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  })
  const [showPassword, setShowPassword] = useState(false)

  // Register form state (multi-step data)
  const [registerData, setRegisterData] = useState<RegisterData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    vehicleType: 'MOTOR',
    licensePlate: '',
    simNumber: '',
    vehicleDocument: null,
    profileImage: null,
  })
  const [registerRole, setRegisterRole] = useState<UserRole>('COURIER')

  // Redirect if already logged in
  useEffect(() => {
    if (session?.user && session.user.role) {
      const role = (session.user.role as string).toUpperCase().trim()
      let redirectUrl = '/dashboard'

      if (role === 'COURIER') {
        redirectUrl = '/courier/dashboard'
      } else if (role === 'CUSTOMER') {
        redirectUrl = '/dashboard'
      } else if (role === 'ADMIN') {
        redirectUrl = '/admin/dashboard'
      } else if (role === 'SUPER_ADMIN') {
        redirectUrl = '/super-admin/dashboard'
      }

      router.push(redirectUrl)
    }
  }, [session, router])

  // Check URL params for mode and role
  useEffect(() => {
    const modeParam = searchParams.get('mode')
    const roleParam = searchParams.get('role')
    
    if (modeParam === 'register') {
      setMode('register')
    }
    
    if (roleParam === 'courier') {
      setRegisterRole('COURIER')
    } else if (roleParam === 'customer') {
      setRegisterRole('CUSTOMER')
    }
  }, [searchParams])

  // Check URL params for OAuth Error
  useEffect(() => {
    const errorParam = searchParams.get('error')
    if (errorParam) {
      if (errorParam === 'OAuthAccountNotLinked') {
         setError('Email sudah terdaftar menggunakan otentikasi konvensional.')
      } else {
         setError('Login dengan Google dibatalkan atau terjadi kesalahan.')
      }
    }
  }, [searchParams])

  // ============ LOGIN HANDLERS ============
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await signIn('credentials', {
        email: loginForm.email,
        password: loginForm.password,
        redirect: false,
      })

      if (result?.error) {
        setError(result.error)
      } else if (result?.ok) {
        // Login successful - refresh to trigger middleware redirect
        router.refresh()
      }
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  // ============ REGISTER VALIDATION ============
  const validateStep = (step: number): boolean => {
    const newErrors: FormErrors = {}
    let isValid = true

    if (step === 1) {
      // Step 1 - Account Data Validation
      if (!registerData.name.trim()) {
        newErrors.name = 'Nama lengkap wajib diisi'
        isValid = false
      }
      if (!registerData.email.trim()) {
        newErrors.email = 'Email wajib diisi'
        isValid = false
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(registerData.email)) {
        newErrors.email = 'Format email tidak valid'
        isValid = false
      }
      if (!registerData.password) {
        newErrors.password = 'Password wajib diisi'
        isValid = false
      } else if (registerData.password.length < 6) {
        newErrors.password = 'Password minimal 6 karakter'
        isValid = false
      }
      if (registerData.password !== registerData.confirmPassword) {
        newErrors.confirmPassword = 'Password tidak cocok'
        isValid = false
      }
      if (!registerData.confirmPassword) {
        newErrors.confirmPassword = 'Konfirmasi password wajib diisi'
        isValid = false
      }
    }

    if (step === 2) {
      // Step 2 - Personal Data Validation
      if (!registerData.phone.trim()) {
        newErrors.phone = 'Nomor HP wajib diisi'
        isValid = false
      } else if (!/^[0-9]{10,15}$/.test(registerData.phone.replace(/[^0-9]/g, ''))) {
        newErrors.phone = 'Format nomor HP tidak valid'
        isValid = false
      }
      if (!registerData.address.trim()) {
        newErrors.address = 'Alamat wajib diisi'
        isValid = false
      }
      // Validasi tanggal lahir (minimal 17 tahun)
      if (!registerData.dateOfBirth) {
        newErrors.dateOfBirth = 'Tanggal lahir wajib diisi'
        isValid = false
      } else {
        const birthDate = new Date(registerData.dateOfBirth)
        const today = new Date()
        let age = today.getFullYear() - birthDate.getFullYear()
        const monthDiff = today.getMonth() - birthDate.getMonth()
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--
        }
        if (age < 17) {
          newErrors.dateOfBirth = 'Minimal usia 17 tahun'
          isValid = false
        }
      }
    }

    if (step === 3 && registerRole === 'COURIER') {
      // Step 3 - Courier Data Validation
      if (!registerData.licensePlate.trim()) {
        newErrors.licensePlate = 'Plat nomor wajib diisi'
        isValid = false
      }
      if (!registerData.simNumber.trim()) {
        newErrors.simNumber = 'No. SIM wajib diisi'
        isValid = false
      }
    }

    setErrors(newErrors)
    return isValid
  }

  // ============ REGISTER NAVIGATION ============
  const handleNextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1)
      setErrors({})
    }
  }

  const handlePrevStep = () => {
    setCurrentStep((prev) => prev - 1)
    setErrors({})
  }

  const handleRegisterSubmit = async () => {
    // Validate final step
    if (!validateStep(currentStep)) {
      return
    }

    setError('')
    setSuccessMessage('')
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('name', registerData.name)
      formData.append('email', registerData.email)
      formData.append('password', registerData.password)
      formData.append('phone', registerData.phone)
      formData.append('address', registerData.address)
      formData.append('dateOfBirth', registerData.dateOfBirth)
      formData.append('role', registerRole)
      formData.append('vehicleType', registerData.vehicleType)
      formData.append('licensePlate', registerData.licensePlate)
      formData.append('simNumber', registerData.simNumber)
      if (registerData.vehicleDocument) {
        formData.append('vehicleDocument', registerData.vehicleDocument)
      }
      if (registerData.profileImage) {
        formData.append('profileImage', registerData.profileImage)
      }

      const response = await fetch('/api/auth/register', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || 'Registrasi gagal')
      } else {
        setSuccessMessage(
          registerRole === 'COURIER'
            ? 'Registrasi berhasil! Akun kurir Anda menunggu verifikasi admin.'
            : 'Registrasi berhasil! Silakan login.'
        )
        
        // Reset form and switch to login
        setTimeout(() => {
          setMode('login')
          setCurrentStep(1)
          setRegisterData({
            name: '',
            email: '',
            password: '',
            confirmPassword: '',
            phone: '',
            address: '',
            dateOfBirth: '',
            vehicleType: 'MOTOR',
            licensePlate: '',
            simNumber: '',
            vehicleDocument: null,
            profileImage: null,
          })
          setLoginForm({ email: registerData.email, password: '' })
          setSuccessMessage('')
        }, 2000)
      }
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode)
    setError('')
    setSuccessMessage('')
    setCurrentStep(1)
    setErrors({})
  }

  // ============ ANIMATION VARIANTS ============
  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, ease: 'easeOut' as const }
    }
  }

  const slideIn: Variants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 }
  }

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  // ============ STEP INDICATOR ============
  const StepIndicator = () => (
    <div className="flex items-center justify-center mb-8">
      {[1, 2, 3].map((step, index) => (
        <div key={step} className="flex items-center">
          <div className="flex flex-col items-center">
            <motion.div
              initial={false}
              animate={{
                backgroundColor: currentStep >= step ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                borderColor: currentStep >= step ? '#3b82f6' : 'rgba(255,255,255,0.2)',
              }}
              className={`w-10 h-10 rounded-full flex items-center justify-center border-2 font-semibold text-sm transition-colors ${
                currentStep >= step ? 'text-white' : 'text-slate-400'
              }`}
            >
              {currentStep > step ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                step
              )}
            </motion.div>
            <span className="text-xs mt-2 text-slate-400 hidden sm:block">
              {step === 1 && 'Akun'}
              {step === 2 && 'Pribadi'}
              {step === 3 && (registerRole === 'CUSTOMER' ? 'Selesai' : 'Kurir')}
            </span>
          </div>
          {index < 2 && (
            <div 
              className={`w-12 sm:w-20 h-0.5 mx-2 transition-colors ${
                currentStep > step ? 'bg-blue-500' : 'bg-slate-700'
              }`}
            />
          )}
        </div>
      ))}
    </div>
  )

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex">
      {/* LEFT SECTION - Branding (Desktop Only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 p-12 flex-col justify-between relative overflow-hidden">
        {/* Animated Background Elements */}
        <div className="absolute inset-0">
          <motion.div 
            animate={{ 
              y: [-30, 30, -30],
              x: [-30, 30, -30],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-10 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ 
              y: [30, -30, 30],
              x: [30, -30, 30],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-10 right-10 w-96 h-96 bg-cyan-400/20 rounded-full blur-3xl"
          />
          
          {/* Grid Pattern */}
          <div className="absolute inset-0 bg-[url('/grid.svg')] bg-center opacity-10" />
        </div>

        {/* Brand Content */}
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="relative z-10"
        >
          <motion.div variants={fadeInUp} className="flex items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <span className="text-3xl">📦</span>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">KirimCepat</h1>
              <p className="text-blue-200 text-sm">Solusi Pengiriman Modern</p>
            </div>
          </motion.div>

          <motion.h2 variants={fadeInUp} className="text-4xl font-bold text-white mb-4 leading-tight">
            Kirim Barang Jadi<br/>
            <span className="text-cyan-200">Lebih Mudah & Cepat</span>
          </motion.h2>
          
          <motion.p variants={fadeInUp} className="text-blue-100 text-lg mb-8 max-w-md">
            Platform logistik terpercaya untuk kebutuhan pengiriman barang bisnis dan personal Anda.
          </motion.p>

          {/* Features List */}
          <motion.div variants={fadeInUp} className="space-y-4">
            {[
              { icon: '⚡', title: 'Cepat', desc: 'Pengiriman dalam hari yang sama' },
              { icon: '🛡️', title: 'Aman', desc: 'Perlindungan barang terjamin' },
              { icon: '📍', title: 'Terlacak', desc: 'Real-time tracking pengiriman' },
            ].map((feature, i) => (
              <motion.div 
                key={i}
                variants={fadeInUp}
                className="flex items-center gap-4 bg-white/10 backdrop-blur-sm rounded-xl p-4"
              >
                <span className="text-2xl">{feature.icon}</span>
                <div>
                  <h3 className="text-white font-semibold">{feature.title}</h3>
                  <p className="text-blue-200 text-sm">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Footer Brand */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="relative z-10 mt-8"
        >
          <p className="text-blue-200 text-sm">© 2026 KirimCepat. All rights reserved.</p>
        </motion.div>
      </div>

      {/* RIGHT SECTION - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 overflow-y-auto">
        <motion.div 
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="w-full max-w-md"
        >
          {/* Mobile Logo */}
          <motion.div variants={fadeInUp} className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl mb-3 shadow-lg">
              <span className="text-3xl">📦</span>
            </div>
            <h1 className="text-2xl font-bold text-white">KirimCepat</h1>
            <p className="text-slate-400 text-sm">Solusi Pengiriman Modern</p>
          </motion.div>

          {/* Auth Card */}
          <motion.div 
            variants={fadeInUp}
            className="bg-slate-800/50 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden"
          >
            {/* Tab Switcher */}
            <div className="flex p-2 bg-slate-900/50 rounded-t-3xl">
              <motion.button
                type="button"
                onClick={() => switchMode('login')}
                className={`flex-1 py-3.5 text-center font-medium rounded-xl transition-all text-sm ${
                  mode === 'login'
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Masuk
              </motion.button>
              <motion.button
                type="button"
                onClick={() => switchMode('register')}
                className={`flex-1 py-3.5 text-center font-medium rounded-xl transition-all text-sm ${
                  mode === 'register'
                    ? 'bg-gradient-to-r from-blue-500 to-cyan-400 text-white shadow-lg'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Daftar
              </motion.button>
            </div>

            {/* Messages */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mx-6 mt-6 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{error}</span>
                  </div>
                </motion.div>
              )}

              {successMessage && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="mx-6 mt-6 bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-3 rounded-xl text-sm"
                >
                  <div className="flex items-center gap-2">
                    <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{successMessage}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* LOGIN FORM */}
            <AnimatePresence mode="wait">
              {mode === 'login' && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                  onSubmit={handleLogin}
                  className="p-6 sm:p-8 space-y-5"
                >
                  <div>
                    <label htmlFor="login-email" className="block text-sm font-medium text-slate-300 mb-2">
                      Email
                    </label>
                    <input
                      id="login-email"
                      type="email"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="w-full px-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 transition-all"
                      placeholder="nama@email.com"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="login-password" className="block text-sm font-medium text-slate-300 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        value={loginForm.password}
                        onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                        className="w-full px-4 py-3.5 pr-12 bg-slate-900/50 border border-white/10 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 transition-all"
                        placeholder="••••••••"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                      >
                        {showPassword ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-end">
                    <Link
                      href="/forgot-password"
                      className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      Lupa password?
                    </Link>
                  </div>

                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Memuat...</span>
                      </>
                    ) : (
                      'Masuk'
                    )}
                  </motion.button>

                  {/* Google Login Button - Hanya untuk Login atau Register Customer */}
                  {(mode === 'login' || (mode === 'register' && registerRole === 'CUSTOMER')) && (
                    <>
                      {/* Divider */}
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-white/10"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                          <span className="px-4 bg-slate-800 text-slate-400">atau</span>
                        </div>
                      </div>

                      <motion.button
                        type="button"
                        onClick={() => { setLoading(true); signIn('google'); }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full bg-white text-gray-700 font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        {mode === 'login' ? 'Masuk dengan Google' : 'Daftar dengan Google'}
                      </motion.button>
                    </>
                  )}

                  {/* Login CTA */}
                  <p className="text-center text-slate-400 text-sm">
                    Belum punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                    >
                      Daftar sekarang
                    </button>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>

            {/* REGISTER FORM (Multi-Step) */}
            <AnimatePresence mode="wait">
              {mode === 'register' && (
                <motion.div
                  key="register"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="p-6 sm:p-8"
                >
                  {/* Role Selection (only show in step 1) */}
                  {currentStep === 1 && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mb-6"
                    >
                      <label className="block text-sm font-medium text-slate-300 mb-3">
                        Daftar sebagai
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <motion.button
                          type="button"
                          onClick={() => setRegisterRole('COURIER')}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`relative p-4 rounded-2xl border-2 transition-all text-center ${
                            registerRole === 'COURIER'
                              ? 'border-blue-500 bg-gradient-to-br from-blue-500/20 to-cyan-500/20'
                              : 'border-white/10 hover:border-white/30 bg-slate-900/30'
                          }`}
                        >
                          <div className="text-2xl mb-1">🏍️</div>
                          <div className="font-semibold text-white text-sm">Kurir</div>
                          <div className="text-xs text-slate-400">Pengantar barang</div>
                        </motion.button>
                        
                        <motion.button
                          type="button"
                          onClick={() => setRegisterRole('CUSTOMER')}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className={`relative p-4 rounded-2xl border-2 transition-all text-center ${
                            registerRole === 'CUSTOMER'
                              ? 'border-blue-500 bg-gradient-to-br from-blue-500/20 to-cyan-500/20'
                              : 'border-white/10 hover:border-white/30 bg-slate-900/30'
                          }`}
                        >
                          <div className="text-2xl mb-1">📦</div>
                          <div className="font-semibold text-white text-sm">Pelanggan</div>
                          <div className="text-xs text-slate-400">Pengirim barang</div>
                        </motion.button>
                      </div>
                    </motion.div>
                  )}

                  {/* Step Indicator */}
                  <StepIndicator />

                  {/* STEP 1: Account Data */}
                  {currentStep === 1 && (
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <div>
                        <label htmlFor="register-name" className="block text-sm font-medium text-slate-300 mb-2">
                          {registerRole === 'CUSTOMER' ? 'Nama Lengkap' : 'Nama Penanggung Jawab'}
                        </label>
                        <input
                          id="register-name"
                          type="text"
                          value={registerData.name}
                          onChange={(e) => setRegisterData({ ...registerData, name: e.target.value })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.name ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder={registerRole === 'CUSTOMER' ? 'John Doe' : 'John Doe'}
                        />
                        {errors.name && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.name}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="register-email" className="block text-sm font-medium text-slate-300 mb-2">
                          Email
                        </label>
                        <input
                          id="register-email"
                          type="email"
                          value={registerData.email}
                          onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.email ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder="nama@email.com"
                        />
                        {errors.email && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="register-password" className="block text-sm font-medium text-slate-300 mb-2">
                          Password
                        </label>
                        <input
                          id="register-password"
                          type="password"
                          value={registerData.password}
                          onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.password ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder="••••••••"
                        />
                        {errors.password && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.password}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="register-confirmPassword" className="block text-sm font-medium text-slate-300 mb-2">
                          Konfirmasi Password
                        </label>
                        <input
                          id="register-confirmPassword"
                          type="password"
                          value={registerData.confirmPassword}
                          onChange={(e) => setRegisterData({ ...registerData, confirmPassword: e.target.value })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.confirmPassword ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder="••••••••"
                        />
                        {errors.confirmPassword && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.confirmPassword}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 2: Personal Data */}
                  {currentStep === 2 && (
                    <motion.div
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <div>
                        <label htmlFor="register-phone" className="block text-sm font-medium text-slate-300 mb-2">
                          Nomor HP
                        </label>
                        <input
                          id="register-phone"
                          type="tel"
                          value={registerData.phone}
                          onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.phone ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder="08123456789"
                        />
                        {errors.phone && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.phone}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="register-address" className="block text-sm font-medium text-slate-300 mb-2">
                          Alamat
                        </label>
                        <textarea
                          id="register-address"
                          value={registerData.address}
                          onChange={(e) => setRegisterData({ ...registerData, address: e.target.value })}
                          rows={3}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none ${
                            errors.address ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder="Jl. Raya No. 123, Jakarta"
                        />
                        {errors.address && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.address}
                          </p>
                        )}
                      </div>

                      {/* Tanggal Lahir */}
                      <div>
                        <label htmlFor="register-dateOfBirth" className="block text-sm font-medium text-slate-300 mb-2">
                          Tanggal Lahir
                        </label>
                        <input
                          id="register-dateOfBirth"
                          type="date"
                          value={registerData.dateOfBirth}
                          onChange={(e) => setRegisterData({ ...registerData, dateOfBirth: e.target.value })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.dateOfBirth ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                        />
                        {errors.dateOfBirth && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.dateOfBirth}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-slate-500">
                          Minimal usia 17 tahun
                        </p>
                      </div>

                      {/* Foto Profil */}
                      <div>
                        <label htmlFor="profileImage" className="block text-sm font-medium text-slate-300 mb-2">
                          Foto Profil (Opsional)
                        </label>
                        <div className="relative">
                          <input
                            id="profileImage"
                            type="file"
                            accept="image/*"
                            onChange={(e) => setRegisterData({ ...registerData, profileImage: e.target.files?.[0] || null })}
                            className="w-full px-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30 transition-all cursor-pointer"
                          />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Upload foto profil Anda (max 5MB)
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {/* STEP 3: Courier Data (only for COURIER role) */}
                  {currentStep === 3 && registerRole === 'COURIER' && (
                    <motion.div
                      key="step3"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4"
                    >
                      <div>
                        <label htmlFor="vehicleType" className="block text-sm font-medium text-slate-300 mb-2">
                          Jenis Kendaraan
                        </label>
                        <select
                          id="vehicleType"
                          value={registerData.vehicleType}
                          onChange={(e) => setRegisterData({ ...registerData, vehicleType: e.target.value as VehicleType })}
                          className="w-full px-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/30 transition-all"
                        >
                          <option value="MOTOR" className="bg-slate-800">🏍️ Motor</option>
                          <option value="MOBIL" className="bg-slate-800">🚗 Mobil</option>
                          <option value="PICKUP" className="bg-slate-800">🚛 Pickup</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="licensePlate" className="block text-sm font-medium text-slate-300 mb-2">
                          Plat Nomor
                        </label>
                        <input
                          id="licensePlate"
                          type="text"
                          value={registerData.licensePlate}
                          onChange={(e) => setRegisterData({ ...registerData, licensePlate: e.target.value.toUpperCase() })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.licensePlate ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder="B 1234 XYZ"
                        />
                        {errors.licensePlate && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.licensePlate}
                          </p>
                        )}
                      </div>

                      {/* No. SIM */}
                      <div>
                        <label htmlFor="simNumber" className="block text-sm font-medium text-slate-300 mb-2">
                          No. SIM <span className="text-red-400">*</span>
                        </label>
                        <input
                          id="simNumber"
                          type="text"
                          value={registerData.simNumber}
                          onChange={(e) => setRegisterData({ ...registerData, simNumber: e.target.value.toUpperCase() })}
                          className={`w-full px-4 py-3.5 bg-slate-900/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
                            errors.simNumber ? 'border-red-500/50' : 'border-white/10 focus:border-blue-500/30'
                          }`}
                          placeholder="1234567890123456"
                        />
                        {errors.simNumber && (
                          <p className="mt-1 text-xs text-red-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                            {errors.simNumber}
                          </p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="vehicleDocument" className="block text-sm font-medium text-slate-300 mb-2">
                          Upload Dokumen (Opsional)
                        </label>
                        <div className="relative">
                          <input
                            id="vehicleDocument"
                            type="file"
                            accept="image/*,.pdf"
                            onChange={(e) => setRegisterData({ ...registerData, vehicleDocument: e.target.files?.[0] || null })}
                            className="w-full px-4 py-3.5 bg-slate-900/50 border border-white/10 rounded-xl text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-500/20 file:text-blue-400 hover:file:bg-blue-500/30 transition-all cursor-pointer"
                          />
                        </div>
                        <p className="mt-1 text-xs text-slate-500">
                          Upload STNK atau dokumen kendaraan lainnya (max 5MB)
                        </p>
                      </div>

                      {/* Info box */}
                      <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                        <div className="flex items-start gap-2">
                          <svg className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <p className="text-xs text-blue-300 leading-relaxed">
                            Akun kurir akan melalui proses verifikasi oleh admin sebelum dapat digunakan. 
                            Pastikan data yang Anda masukkan valid untuk mempercepat proses verifikasi.
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex gap-3 mt-8">
                    {currentStep > 1 && (
                      <motion.button
                        type="button"
                        onClick={handlePrevStep}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 py-3.5 bg-slate-700/50 hover:bg-slate-700 text-white font-medium rounded-xl transition-all border border-white/10"
                      >
                        <span className="flex items-center justify-center gap-2">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                          </svg>
                          Kembali
                        </span>
                      </motion.button>
                    )}
                    
                    {currentStep < (registerRole === 'CUSTOMER' ? 2 : 3) ? (
                      <motion.button
                        type="button"
                        onClick={handleNextStep}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 py-3.5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all"
                      >
                        <span className="flex items-center justify-center gap-2">
                          Lanjut
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </span>
                      </motion.button>
                    ) : (
                      <motion.button
                        type="button"
                        onClick={handleRegisterSubmit}
                        disabled={loading}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 py-3.5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-semibold rounded-xl shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                      >
                        {loading ? (
                          <>
                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>Memuat...</span>
                          </>
                        ) : (
                          <>
                            Daftar
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                          </>
                        )}
                      </motion.button>
                    )}
                  </div>

                  {/* Login CTA for Register */}
                  <p className="text-center text-slate-400 text-sm mt-6">
                    Sudah punya akun?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="text-blue-400 hover:text-blue-300 font-medium transition-colors"
                    >
                      Masuk sekarang
                    </button>
                  </p>

                  {/* Google Register for Customer - at bottom */}
                  {registerRole === 'CUSTOMER' && (
                    <div className="mt-4 pt-4 border-t border-white/10">
                      <p className="text-center text-slate-400 text-sm mb-4">
                        Atau daftar langsung dengan
                      </p>
                      <motion.button
                        type="button"
                        onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full bg-white text-gray-700 font-semibold py-3 rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                        Daftar dengan Google
                      </motion.button>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Mobile Footer */}
          <motion.p 
            variants={fadeInUp}
            className="lg:hidden text-center text-sm text-slate-500 mt-6"
          >
            © 2026 KirimCepat. All rights reserved.
          </motion.p>
        </motion.div>
      </div>
    </div>
  )
}
