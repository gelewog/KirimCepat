// components/ui/BreadcrumbNav.tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface BreadcrumbItem {
  label: string
  href?: string
}

interface BreadcrumbNavProps {
  className?: string
}

export default function BreadcrumbNav({ className = '' }: BreadcrumbNavProps) {
  const pathname = usePathname()
  
  // Generate breadcrumbs from pathname
  const pathSegments = pathname.split('/').filter(Boolean)
  
  const breadcrumbs: BreadcrumbItem[] = pathSegments.map((segment, index) => {
    const href = '/' + pathSegments.slice(0, index + 1).join('/')
    const label = segment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ')
    
    return {
      label,
      href: index < pathSegments.length - 1 ? href : undefined
    }
  })

  // Add Home breadcrumb
  const allBreadcrumbs = [
    { label: 'Home', href: '/admin' },
    ...breadcrumbs
  ]

  return (
    <nav className={`flex items-center space-x-2 text-sm ${className}`}>
      {allBreadcrumbs.map((crumb, index) => (
        <div key={index} className="flex items-center">
          {index > 0 && (
            <svg 
              className="w-4 h-4 mx-2 text-gray-400" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M9 5l7 7-7 7" 
              />
            </svg>
          )}
          
          {crumb.href ? (
            <Link 
              href={crumb.href}
              className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 
                dark:hover:text-indigo-400 transition-colors font-medium"
            >
              {crumb.label}
            </Link>
          ) : (
            <span className="text-gray-900 dark:text-white font-semibold">
              {crumb.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  )
}
