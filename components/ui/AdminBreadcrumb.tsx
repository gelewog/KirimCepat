'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface BreadcrumbItem {
  label: string
  href?: string
}

// Page info for breadcrumbs
const getBreadcrumbs = (pathname: string): BreadcrumbItem[] => {
  const paths = pathname.split('/').filter(Boolean)
  const breadcrumbs: BreadcrumbItem[] = []
  
  // Add Home as first item
  breadcrumbs.push({ label: 'Beranda', href: '/admin/dashboard' })
  
  // Map paths to labels
  const pathLabels: Record<string, string> = {
    'admin': 'Admin',
    'super-admin': 'Super Admin',
    'dashboard': 'Dashboard',
    'deliveries': 'Pengiriman',
    'deliveries-create': 'Buat Pengiriman',
    'customers': 'Pelanggan',
    'items': 'Jenis Barang',
    'couriers': 'Kurir',
    'courier-reports': 'Laporan Kurir',
    'reports': 'Laporan',
    'gps-tracking': 'GPS Tracking',
    'profile': 'Profil',
    'settings': 'Pengaturan',
    'help': 'Bantuan',
    'users': 'Manajemen User',
    'audit': 'Audit Log',
    'config': 'Konfigurasi',
    'backup': 'Backup & Restore',
    'notifications': 'Notifikasi',
  }
  
  let currentPath = ''
  
  paths.forEach((path) => {
    // Skip 'admin' and 'super-admin' (use Home instead)
    if (path === 'admin' || path === 'super-admin') {
      currentPath += `/${path}`
      return
    }
    
    currentPath += `/${path}`
    
    // Check if this is a dynamic route segment (starts with [)
    if (path.startsWith('[')) {
      breadcrumbs.push({ 
        label: 'Detail',
        href: currentPath
      })
    } else {
      const label = pathLabels[path] || path.charAt(0).toUpperCase() + path.slice(1)
      breadcrumbs.push({ 
        label,
        href: currentPath
      })
    }
  })
  
  return breadcrumbs
}

export default function AdminBreadcrumb() {
  const pathname = usePathname()
  const breadcrumbs = getBreadcrumbs(pathname)
  
  // Get current page title from last breadcrumb
  const currentPage = breadcrumbs[breadcrumbs.length - 1]?.label || 'Dashboard'
  
  return (
    <div className="mb-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm">
        {breadcrumbs.map((crumb, index) => (
          <div key={index} className="flex items-center">
            {index > 0 && (
              <svg className="w-4 h-4 mx-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            )}
            {crumb.href && index < breadcrumbs.length - 1 ? (
              <Link 
                href={crumb.href} 
                className="text-gray-500 dark:text-gray-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium"
              >
                {crumb.label}
              </Link>
            ) : (
              <span className="text-gray-800 dark:text-white font-semibold">
                {crumb.label}
              </span>
            )}
          </div>
        ))}
      </nav>
    </div>
  )
}
