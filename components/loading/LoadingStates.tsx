'use client'

import { motion } from 'framer-motion'
import { ReactNode } from 'react'

// ============================================
// SKELETON LOADERS
// ============================================

// Basic Skeleton - for text placeholders
export function Skeleton({ 
  className = '', 
  variant = 'rect' 
}: { 
  className?: string
  variant?: 'rect' | 'circle' | 'text'
}) {
  const baseClasses = 'animate-pulse bg-gray-200 dark:bg-gray-700'
  
  const variantClasses = {
    rect: 'rounded-lg',
    circle: 'rounded-full',
    text: 'rounded h-4'
  }

  return (
    <div 
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
    />
  )
}

// Card Skeleton - for card placeholders
export function CardSkeleton({ 
  hasHeader = true,
  hasContent = true,
  contentLines = 3,
  hasFooter = true 
}: { 
  hasHeader?: boolean
  hasContent?: boolean
  contentLines?: number
  hasFooter?: boolean 
}) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 animate-pulse">
      {hasHeader && (
        <div className="flex items-start justify-between mb-3">
          <div className="space-y-2">
            <Skeleton className="w-24 h-4" />
            <Skeleton className="w-16 h-3" />
          </div>
          <Skeleton variant="circle" className="w-6 h-6" />
        </div>
      )}
      
      {hasContent && (
        <div className="space-y-2 mb-3">
          {Array.from({ length: contentLines }).map((_, i) => (
            <Skeleton 
              key={i} 
              className={`w-${i === contentLines - 1 ? '3/4' : 'full'} h-4`}
            />
          ))}
        </div>
      )}
      
      {hasFooter && (
        <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
          <Skeleton className="w-20 h-3" />
        </div>
      )}
    </div>
  )
}

// List Skeleton - for list item placeholders
export function ListSkeleton({ 
  count = 3,
  showAvatar = false 
}: { 
  count?: number 
  showAvatar?: boolean
}) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i} 
          className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-lg border border-gray-100 dark:border-gray-700"
        >
          {showAvatar && (
            <Skeleton variant="circle" className="w-10 h-10 flex-shrink-0" />
          )}
          <div className="flex-1 space-y-2">
            <Skeleton className="w-1/3 h-4" />
            <Skeleton className="w-2/3 h-3" />
          </div>
        </div>
      ))}
    </div>
  )
}

// Table Row Skeleton
export function TableRowSkeleton({ 
  columns = 4,
  count = 5 
}: { 
  columns?: number 
  count?: number 
}) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <div 
          key={i} 
          className="flex items-center gap-4 p-4 bg-white dark:bg-slate-800 rounded-lg border border-gray-100 dark:border-gray-700"
        >
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} className="flex-1 h-4" />
          ))}
        </div>
      ))}
    </div>
  )
}

// Profile Skeleton
export function ProfileSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-6 animate-pulse">
      <div className="flex items-center gap-4 mb-6">
        <Skeleton variant="circle" className="w-20 h-20" />
        <div className="space-y-2">
          <Skeleton className="w-32 h-5" />
          <Skeleton className="w-24 h-4" />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <Skeleton className="w-8 h-8 mx-auto mb-2" variant="circle" />
          <Skeleton className="w-12 h-6 mx-auto" />
          <Skeleton className="w-16 h-3 mx-auto mt-1" />
        </div>
        <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <Skeleton className="w-8 h-8 mx-auto mb-2" variant="circle" />
          <Skeleton className="w-12 h-6 mx-auto" />
          <Skeleton className="w-16 h-3 mx-auto mt-1" />
        </div>
        <div className="text-center p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
          <Skeleton className="w-8 h-8 mx-auto mb-2" variant="circle" />
          <Skeleton className="w-12 h-6 mx-auto" />
          <Skeleton className="w-16 h-3 mx-auto mt-1" />
        </div>
      </div>
    </div>
  )
}

// Stats Card Skeleton
export function StatsCardSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
      <div className="flex items-center gap-3 mb-3">
        <Skeleton variant="circle" className="w-10 h-10" />
        <Skeleton className="w-20 h-4" />
      </div>
      <Skeleton className="w-16 h-8 mb-1" />
      <Skeleton className="w-12 h-3" />
    </div>
  )
}

// Grid Skeleton - for grid layouts
export function GridSkeleton({ 
  count = 6,
  columns = 3 
}: { 
  count?: number 
  columns?: number 
}) {
  return (
    <div 
      className="grid gap-4"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  )
}

// ============================================
// LOADING INDICATORS
// ============================================

// Spinner Component
export function Spinner({ 
  size = 'md',
  className = '',
  label = 'Memuat...'
}: { 
  size?: 'sm' | 'md' | 'lg'
  className?: string
  label?: string
}) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  }

  return (
    <div className={`flex flex-col items-center justify-center gap-3 ${className}`}>
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className={`${sizeClasses[size]} border-2 border-gray-200 border-t-blue-500 rounded-full`}
      />
      {label && (
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      )}
    </div>
  )
}

// Full Page Loading
export function FullPageLoading({ 
  message = 'Memuat data...' 
}: { 
  message?: string 
}) {
  return (
    <div className="min-h-[400px] flex items-center justify-center">
      <div className="text-center">
        <Spinner size="lg" />
        <p className="mt-4 text-gray-500 dark:text-gray-400">{message}</p>
      </div>
    </div>
  )
}

// Inline Loading
export function InlineLoading({ 
  text = 'Memuat...' 
}: { 
  text?: string 
}) {
  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
        className="w-5 h-5 border-2 border-gray-200 border-t-blue-500 rounded-full"
      />
      <span className="text-sm text-gray-500 dark:text-gray-400">{text}</span>
    </div>
  )
}

// Button Loading State
export function ButtonLoading({ 
  children,
  loading = false,
  className = ''
}: { 
  children: ReactNode
  loading?: boolean
  className?: string
}) {
  return (
    <div className={`relative ${className}`}>
      <div className={loading ? 'opacity-0' : ''}>
        {children}
      </div>
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
          />
        </div>
      )}
    </div>
  )
}

// ============================================
// PROGRESS INDICATORS
// ============================================

// Progress Bar
export function LoadingBar({ 
  progress = 0,
  showPercentage = false,
  color = 'blue'
}: { 
  progress?: number
  showPercentage?: boolean
  color?: 'blue' | 'green' | 'red' | 'yellow'
}) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500'
  }

  return (
    <div className="w-full">
      <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className={`h-full ${colorClasses[color]} rounded-full`}
        />
      </div>
      {showPercentage && (
        <p className="text-xs text-gray-500 mt-1 text-right">{Math.round(progress)}%</p>
      )}
    </div>
  )
}

// Pulse Loading Dot
export function PulseDot({ 
  color = 'blue',
  size = 'md' 
}: { 
  color?: 'blue' | 'green' | 'red' | 'yellow'
  size?: 'sm' | 'md' | 'lg'
}) {
  const colorClasses = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500'
  }

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4'
  }

  return (
    <motion.div
      animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
      transition={{ repeat: Infinity, duration: 1.5 }}
      className={`${sizeClasses[size]} ${colorClasses[color]} rounded-full`}
    />
  )
}

// ============================================
// EMPTY STATES
// ============================================

// Empty State
export function EmptyState({ 
  icon: Icon,
  title = 'Tidak ada data',
  description = 'Belum ada data untuk ditampilkan',
  action = null,
  className = ''
}: { 
  icon?: any
  title?: string
  description?: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 ${className}`}>
      {Icon && (
        <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
          <Icon className="w-8 h-8 text-gray-400" />
        </div>
      )}
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
        {title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm mb-4">
        {description}
      </p>
      {action}
    </div>
  )
}

// Error State
export function ErrorState({ 
  title = 'Terjadi kesalahan',
  description = 'Tidak dapat memuat data. Silakan coba lagi.',
  onRetry = null,
  className = ''
}: { 
  title?: string
  description?: string
  onRetry?: () => void
  className?: string
}) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 ${className}`}>
      <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
        <svg className="w-8 h-8 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
        {title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm mb-4">
        {description}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-600 transition-colors"
        >
          Coba Lagi
        </button>
      )}
    </div>
  )
}

export default {
  Skeleton,
  CardSkeleton,
  ListSkeleton,
  TableRowSkeleton,
  ProfileSkeleton,
  StatsCardSkeleton,
  GridSkeleton,
  Spinner,
  FullPageLoading,
  InlineLoading,
  ButtonLoading,
  LoadingBar,
  PulseDot,
  EmptyState,
  ErrorState
}
