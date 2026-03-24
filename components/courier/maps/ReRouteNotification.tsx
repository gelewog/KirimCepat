'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { MapPin, RefreshCw, AlertTriangle, X } from 'lucide-react'

interface ReRouteNotificationProps {
  isVisible: boolean
  isOffRoute: boolean
  distanceFromRoute: number
  isRecalculating: boolean
  onRecalculate: () => void
  onDismiss: () => void
  onAcknowledge: () => void
}

export function ReRouteNotification({
  isVisible,
  isOffRoute,
  distanceFromRoute,
  isRecalculating,
  onRecalculate,
  onDismiss,
  onAcknowledge
}: ReRouteNotificationProps) {
  if (!isVisible) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -100 }}
        className="absolute top-24 left-4 right-4 z-[1001]"
      >
        <div className="bg-amber-500 text-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-amber-600">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              <span className="font-semibold">Menyimpang dari Rute</span>
            </div>
            <button
              onClick={onDismiss}
              className="p-1 hover:bg-amber-700 rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <p className="text-white/90 text-sm">
                  Anda berada <span className="font-bold">{Math.round(distanceFromRoute)} meter</span> dari rute yang direncanakan.
                </p>
                <p className="text-white/70 text-xs mt-1">
                  {isRecalculating 
                    ? 'Menghitung rute baru...' 
                    : 'Ingin menghitung ulang rute?'}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 mt-4">
              <button
                onClick={onRecalculate}
                disabled={isRecalculating}
                className="flex-1 flex items-center justify-center gap-2 bg-white text-amber-600 px-4 py-2.5 rounded-xl font-medium hover:bg-white/90 transition-colors disabled:opacity-50"
              >
                {isRecalculating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Menghitung...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Hitung Ulang Rute</span>
                  </>
                )}
              </button>
              <button
                onClick={onAcknowledge}
                disabled={isRecalculating}
                className="px-4 py-2.5 bg-amber-600 text-white rounded-xl font-medium hover:bg-amber-700 transition-colors disabled:opacity-50"
              >
                Lanjutkan
              </button>
            </div>
          </div>

          {/* Progress bar for recalculation */}
          {isRecalculating && (
            <div className="h-1 bg-amber-700">
              <motion.div
                className="h-full bg-white"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
