// components/ui/QuickActions.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'

interface QuickActionsProps {
  role: 'ADMIN' | 'SUPER_ADMIN'
}

export default function QuickActions({ role }: QuickActionsProps) {
  const [isOpen, setIsOpen] = useState(false)

  const adminActions = [
    { 
      label: 'Create Delivery', 
      icon: '📦',
      href: '/admin/deliveries/create',
      color: 'bg-blue-500 hover:bg-blue-600'
    },
    { 
      label: 'Add Courier', 
      icon: '🚴',
      href: '/admin/couriers?action=add',
      color: 'bg-green-500 hover:bg-green-600'
    },
    { 
      label: 'View Reports', 
      icon: '📊',
      href: '/admin/reports',
      color: 'bg-purple-500 hover:bg-purple-600'
    },
    { 
      label: 'Track GPS', 
      icon: '🗺️',
      href: '/admin/gps-tracking',
      color: 'bg-orange-500 hover:bg-orange-600'
    }
  ]

  const superAdminActions = [
    ...adminActions,
    { 
      label: 'Manage Users', 
      icon: '👥',
      href: '/admin/users',
      color: 'bg-indigo-500 hover:bg-indigo-600'
    },
    { 
      label: 'System Settings', 
      icon: '⚙️',
      href: '/admin/settings',
      color: 'bg-gray-500 hover:bg-gray-600'
    }
  ]

  const actions = role === 'SUPER_ADMIN' ? superAdminActions : adminActions

  return (
    <div className="relative">
      {/* Dropdown Toggle */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-indigo-600 
          to-purple-600 text-white rounded-xl hover:from-indigo-700 hover:to-purple-700 
          transition-all duration-300 shadow-md hover:shadow-lg"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
            d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
        <span className="font-medium">Quick Actions</span>
        <svg 
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={() => setIsOpen(false)}
          />
          
          {/* Menu */}
          <div className="absolute right-0 mt-3 w-56 bg-white dark:bg-gray-800 
            rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 
            py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
            <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700">
              <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Quick Actions
              </p>
            </div>
            
            {actions.map((action, index) => (
              <Link
                key={index}
                href={action.href}
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-3 px-4 py-3 text-gray-700 
                  dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 
                  transition-colors"
              >
                <span className={`flex items-center justify-center w-8 h-8 
                  ${action.color} text-white rounded-lg text-sm`}>
                  {action.icon}
                </span>
                <span className="font-medium">{action.label}</span>
              </Link>
            ))}
            
            <div className="border-t border-gray-200 dark:border-gray-700 mt-2 pt-2">
              <Link
                href="/admin/help"
                onClick={() => setIsOpen(false)}
                className="flex items-center space-x-3 px-4 py-2 text-gray-600 
                  dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 
                  transition-colors text-sm"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Help & Support</span>
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
