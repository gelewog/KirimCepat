// components/ui/ModernHeader.tsx
'use client'

import { useState } from 'react'

export default function ModernHeader({ userName, userRole, notificationCount, children }) {
  const [searchOpen, setSearchOpen] = useState(false)

  return (
    <header className="fixed top-0 right-0 left-72 z-30 bg-white/80 dark:bg-gray-900/80 
      backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 shadow-sm">
      
      <div className="flex items-center justify-between h-20 px-8">
        {/* Search Bar */}
        <div className="flex-1 max-w-2xl">
          <div className="relative">
            <input
              type="text"
              placeholder="Search anything... (⌘K)"
              className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-800/50 
                border border-gray-200 dark:border-gray-700 rounded-2xl 
                focus:outline-none focus:ring-2 focus:ring-indigo-500 
                focus:border-transparent transition-all"
              onFocus={() => setSearchOpen(true)}
              onBlur={() => setSearchOpen(false)}
            />
            <svg className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" 
              fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center space-x-6">
          {/* Quick Actions */}
          {children}

          {/* Notifications */}
          <button className="relative p-2 text-gray-600 dark:text-gray-300 
            hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            {notificationCount > 0 && (
              <span className="absolute top-1 right-1 w-5 h-5 bg-red-500 
                text-white text-xs flex items-center justify-center rounded-full 
                animate-pulse">
                {notificationCount}
              </span>
            )}
          </button>

          {/* Profile Dropdown */}
          <button className="flex items-center space-x-3 p-2 hover:bg-gray-100 
            dark:hover:bg-gray-800 rounded-xl transition-colors">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {userName}
            </span>
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" 
              viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}