'use client'

import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react'

// Types
export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  type: ToastType
  message: string
  duration?: number
}

interface ToastContextType {
  toasts: Toast[]
  showToast: (message: string, type?: ToastType, duration?: number) => void
  showSuccess: (message: string) => void
  showError: (message: string) => void
  showWarning: (message: string) => void
  showInfo: (message: string) => void
  removeToast: (id: string) => void
}

const ToastContext = createContext<ToastContextType | undefined>(undefined)

// Icons mapping
const getToastIcon = (type: ToastType) => {
  switch (type) {
    case 'success':
      return CheckCircle
    case 'error':
      return AlertCircle
    case 'warning':
      return AlertTriangle
    case 'info':
    default:
      return Info
  }
}

// Colors mapping
const getToastColors = (type: ToastType) => {
  switch (type) {
    case 'success':
      return {
        bg: 'bg-green-50 dark:bg-green-900/20',
        border: 'border-green-200 dark:border-green-800',
        icon: 'text-green-500',
        text: 'text-green-800 dark:text-green-200'
      }
    case 'error':
      return {
        bg: 'bg-red-50 dark:bg-red-900/20',
        border: 'border-red-200 dark:border-red-800',
        icon: 'text-red-500',
        text: 'text-red-800 dark:text-red-200'
      }
    case 'warning':
      return {
        bg: 'bg-yellow-50 dark:bg-yellow-900/20',
        border: 'border-yellow-200 dark:border-yellow-800',
        icon: 'text-yellow-500',
        text: 'text-yellow-800 dark:text-yellow-200'
      }
    case 'info':
    default:
      return {
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        border: 'border-blue-200 dark:border-blue-800',
        icon: 'text-blue-500',
        text: 'text-blue-800 dark:text-blue-200'
      }
  }
}

// Toast Item Component
function ToastItem({ toast, onRemove }: { toast: Toast; onRemove: () => void }) {
  const Icon = getToastIcon(toast.type)
  const colors = getToastColors(toast.type)

  return (
    <motion.div
      initial={{ opacity: 0, y: -50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -50, scale: 0.9 }}
      className={`
        flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg
        ${colors.bg} ${colors.border}
      `}
    >
      <Icon className={`w-5 h-5 flex-shrink-0 ${colors.icon}`} />
      <p className={`flex-1 text-sm font-medium ${colors.text}`}>
        {toast.message}
      </p>
      <button
        onClick={onRemove}
        className={`p-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors ${colors.icon}`}
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  )
}

// Provider Component
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, type: ToastType = 'info', duration: number = 4000) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      
      setToasts((prev) => [...prev, { id, type, message, duration }])

      // Auto remove after duration
      if (duration > 0) {
        setTimeout(() => {
          removeToast(id)
        }, duration)
      }
    },
    [removeToast]
  )

  const showSuccess = useCallback(
    (message: string) => showToast(message, 'success'),
    [showToast]
  )

  const showError = useCallback(
    (message: string) => showToast(message, 'error', 6000),
    [showToast]
  )

  const showWarning = useCallback(
    (message: string) => showToast(message, 'warning', 5000),
    [showToast]
  )

  const showInfo = useCallback(
    (message: string) => showToast(message, 'info'),
    [showToast]
  )

  return (
    <ToastContext.Provider
      value={{
        toasts,
        showToast,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        removeToast,
      }}
    >
      {children}
      
      {/* Toast Container - Fixed Position */}
      <div className="fixed top-4 left-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {toasts.map((toast) => (
            <div key={toast.id} className="pointer-events-auto max-w-md mx-auto w-full">
              <ToastItem toast={toast} onRemove={() => removeToast(toast.id)} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

// Hook to use toast
export function useToast() {
  const context = useContext(ToastContext)
  
  // Memoize no-op functions to prevent infinite loops in dependent components
  const noop = useCallback(() => {}, [])
  const noopWithArg = useCallback((_message: string) => {}, [])
  
  if (!context) {
    // Return memoized no-op functions if used outside provider
    return {
      toasts: [],
      showToast: noopWithArg,
      showSuccess: noopWithArg,
      showError: noopWithArg,
      showWarning: noopWithArg,
      showInfo: noopWithArg,
      removeToast: noop,
    }
  }
  return context
}

export default ToastProvider
