'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Check, AlertCircle, Info } from 'lucide-react'

interface NotificationProps {
  show: boolean
  message: string
  type: 'success' | 'error' | 'info'
}

export default function Notification({ show, message, type }: NotificationProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className={`fixed top-20 right-4 z-50 px-4 py-3 rounded-xl shadow-lg ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' : 'bg-blue-500'
          } text-white flex items-center gap-2`}
        >
          {type === 'success' && <Check className="w-5 h-5" />}
          {type === 'error' && <AlertCircle className="w-5 h-5" />}
          {type === 'info' && <Info className="w-5 h-5" />}
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
