'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { RoleType } from '@/types'

interface SidebarProps {
  role: RoleType
}

interface NavItem {
  label: string
  href: string
  icon: string
}

const courierNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/courier/dashboard', icon: '📊' },
  { label: 'Job Saya', href: '/courier/jobs', icon: '📦' },
  { label: 'Riwayat', href: '/courier/history', icon: '📜' },
]

const adminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
  { label: 'Pengiriman', href: '/admin/deliveries', icon: '📦' },
  { label: 'Buat Pengiriman', href: '/admin/deliveries/create', icon: '➕' },
  { label: 'Pelanggan', href: '/admin/customers', icon: '👤' },
  { label: 'Jenis Barang', href: '/admin/items', icon: '📋' },
  { label: 'Kurir', href: '/admin/couriers', icon: '🏍️' },
  { label: 'Laporan Kurir', href: '/admin/courier-reports', icon: '👨‍🚒' },
  { label: 'Laporan', href: '/admin/reports', icon: '📈' },
  { label: 'GPS Tracking', href: '/admin/gps-tracking', icon: '🗺️' },
]

const superAdminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/super-admin/dashboard', icon: '📊' },
  { label: 'Manajemen User', href: '/super-admin/users', icon: '👥' },
  { label: 'Audit Log', href: '/super-admin/audit', icon: '📋' },
  { label: 'Konfigurasi', href: '/super-admin/config', icon: '⚙️' },
  { label: 'Backup & Restore', href: '/super-admin/backup', icon: '💾' },
]

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname()
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const getNavItems = () => {
    switch (role) {
      case 'COURIER':
        return courierNavItems
      case 'ADMIN':
        return adminNavItems
      case 'SUPER_ADMIN':
        return superAdminNavItems
      default:
        return []
    }
  }

  const navItems = getNavItems()

  const handleLogout = async () => {
    setIsLoggingOut(true)
    await signOut({ callbackUrl: '/login' })
  }

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white flex flex-col">
      {/* Logo */}
      <div className="p-4 border-b border-gray-700">
        <h1 className="text-xl font-bold">📦 Kirim Cepat</h1>
        <p className="text-xs text-gray-400 mt-1">Counter Pengantar Barang</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-300 hover:bg-gray-800'
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
        >
          <span>🚪</span>
          <span>{isLoggingOut ? 'Keluar...' : 'Logout'}</span>
        </button>
      </div>
    </div>
  )
}
