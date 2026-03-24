'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Check, AlertCircle, Info } from 'lucide-react'

interface NotificationToastProps {
  show: boolean
  message: string
  type: 'success' | 'error' | 'info'
}

export default function NotificationToast({ show, message, type }: NotificationToastProps) {
  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500'

  const Icon = type === 'success' ? Check : type === 'error' ? AlertCircle : Info

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-xl shadow-lg ${bgColor} text-white flex items-center gap-2`}
        >
          <Icon className="w-5 h-5" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
