// components/ui/ModernSidebar.tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function ModernSidebar({ role, userName, userEmail, userAvatar }) {
  const [collapsed, setCollapsed] = useState(false)
  const pathname = usePathname()

  const menuItems = [
    { 
      name: 'Dashboard', 
      icon: '📊', 
      href: '/admin',
      roles: ['ADMIN', 'SUPER_ADMIN']
    },
    { 
      name: 'Analytics', 
      icon: '📈', 
      href: '/admin/analytics',
      roles: ['ADMIN', 'SUPER_ADMIN']
    },
    { 
      name: 'Users', 
      icon: '👥', 
      href: '/admin/users',
      roles: ['SUPER_ADMIN']
    },
    // ... more menu items
  ]

  const filteredMenu = menuItems.filter(item => 
    item.roles.includes(role)
  )

  return (
    <aside className={`fixed left-0 top-0 h-full bg-white dark:bg-gray-900 
      border-r border-gray-200 dark:border-gray-800 transition-all duration-300
      ${collapsed ? 'w-20' : 'w-72'} z-40 shadow-xl`}>
      
      {/* Logo Area */}
      <div className={`h-20 flex items-center ${collapsed ? 'justify-center' : 'px-6'}`}>
        {collapsed ? (
          <span className="text-2xl font-bold text-indigo-600">A</span>
        ) : (
          <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 
            bg-clip-text text-transparent">AdminPanel</span>
        )}
      </div>

      {/* User Profile */}
      <div className={`mb-8 ${collapsed ? 'px-4' : 'px-6'}`}>
        <div className={`flex ${collapsed ? 'justify-center' : 'items-center space-x-4'}`}>
          <div className="relative">
            {userAvatar ? (
              <img src={userAvatar} alt={userName} 
                className="w-10 h-10 rounded-full ring-2 ring-indigo-500 ring-offset-2" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 
                to-purple-500 flex items-center justify-center text-white font-bold">
                {userName.charAt(0)}
              </div>
            )}
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 
              border-2 border-white rounded-full" />
          </div>
          
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {userName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {userEmail}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-4">
        {filteredMenu.map((item) => {
          const isActive = pathname === item.href
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center px-4 py-3 mb-2 rounded-xl transition-all
                ${isActive 
                  ? 'bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 text-indigo-600 dark:text-indigo-400 shadow-md' 
                  : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'
                }
                ${collapsed ? 'justify-center' : 'space-x-4'}
              `}
            >
              <span className="text-xl">{item.icon}</span>
              {!collapsed && (
                <span className="font-medium">{item.name}</span>
              )}
              {isActive && !collapsed && (
                <span className="ml-auto w-1.5 h-8 bg-indigo-600 rounded-full" />
              )}
            </Link>
          )
        })}
      </nav>

      {/* Collapse Button */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 bg-white dark:bg-gray-800 border 
          border-gray-200 dark:border-gray-700 rounded-full p-1.5 
          hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-lg"
      >
        <svg className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`} 
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
            d="M15 19l-7-7 7-7" />
        </svg>
      </button>
    </aside>
  )
}