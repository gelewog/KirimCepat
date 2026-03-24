'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut, useSession } from 'next-auth/react'

export default function Header() {
  const pathname = usePathname()
  const { data: session } = useSession()
  
  const isActive = (path: string) => pathname === path
  
  // Check if we're on a dashboard page
  const isDashboard = pathname.startsWith('/admin') || 
                      pathname.startsWith('/super-admin') || 
                      pathname.startsWith('/courier')
  
  // Navigation links for landing page
  const navLinks = [
    { href: '/features', label: 'Fitur' },
    { href: '/pricing', label: 'Harga' },
    { href: '/blog', label: 'Blog' },
    { href: '/about', label: 'Tentang' },
    { href: '/contact', label: 'Kontak' },
  ]

  // If on dashboard, don't render the landing page header
  if (isDashboard) {
    return null
  }

  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl bg-slate-900/40 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl">
      <div className="px-8 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-3">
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
        </Link>
        
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((linkItem) => (
            <Link 
              key={linkItem.href} 
              href={linkItem.href} 
              className={`transition ${
                isActive(linkItem.href) 
                  ? 'text-blue-400 font-medium' 
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {linkItem.label}
            </Link>
          ))}
        </nav>
        
        <div className="flex items-center gap-3">
          {session ? (
            <>
              <div className="flex items-center gap-2 mr-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full flex items-center justify-center text-sm overflow-hidden">
                  {session.user?.image ? (
                    <img 
                      src={session.user.image} 
                      alt={session.user.name || 'User'} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(session.user?.name || 'User')}`
                      }}
                    />
                  ) : (
                    <img 
                      src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(session.user?.name || 'User')}`}
                      alt={session.user?.name || 'User'}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <span className="text-white text-sm font-medium">{session.user?.name}</span>
              </div>
              <button 
                onClick={() => signOut({ callbackUrl: '/' })}
                className="px-4 py-2 text-white font-medium rounded-xl border border-white/20 hover:bg-white/10 transition-all duration-300"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link href="/login">
                <button className="px-6 py-2.5 text-white font-medium rounded-xl border border-white/20 hover:bg-white/10 transition-all duration-300">
                  Masuk
                </button>
              </Link>
              <Link href="/register">
                <button className="px-6 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-400 text-white font-medium rounded-xl hover:shadow-lg hover:shadow-blue-500/40 transition-all duration-300">
                  Daftar Kurir
                </button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
