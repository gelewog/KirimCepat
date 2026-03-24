'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowUp, 
  ArrowRight, 
  ArrowLeft, 
  ArrowDown,
  CornerUpRight,
  CornerUpLeft,
  CornerDownRight,
  CornerDownLeft,
  RotateCcw,
  Flag,
  Navigation,
  Circle
} from 'lucide-react'
import type { RouteInstruction } from '@/hooks/types/courier-maps'

interface TurnByTurnOverlayProps {
  instruction?: RouteInstruction | null
  distanceToNext: number // in meters
  currentSpeed?: number | null // in m/s
  estimatedTime?: number // in minutes
  isVisible: boolean
  onDismiss?: () => void
}

// Map instruction types to icons and labels
const getInstructionIcon = (type: number) => {
  // OSRM instruction types
  // 0: Turn left, 1: Turn right, 2: Sharp left, 3: Sharp right
  // 4: Slight left, 5: Slight right, 6: Continue straight
  // 7: Enter roundabout, 8: Exit roundabout, 9: U-turn
  // 10: Reach destination, 11: Keep left, 12: Keep right
  
  switch (type) {
    case 0: // Turn left
      return { icon: CornerUpLeft, label: 'Belok Kiri' }
    case 1: // Turn right
      return { icon: CornerUpRight, label: 'Belok Kanan' }
    case 2: // Sharp left
      return { icon: CornerUpLeft, label: 'Belok Kiri Tajam' }
    case 3: // Sharp right
      return { icon: CornerUpRight, label: 'Belok Kanan Tajam' }
    case 4: // Slight left
      return { icon: ArrowLeft, label: 'Sedikit ke Kiri' }
    case 5: // Slight right
      return { icon: ArrowRight, label: 'Sedikit ke Kanan' }
    case 6: // Continue straight
      return { icon: ArrowUp, label: 'Lurus Terus' }
    case 7: // Enter roundabout
      return { icon: Circle, label: 'Masuk Bundaran' }
    case 8: // Exit roundabout
      return { icon: Circle, label: 'Keluar Bundaran' }
    case 9: // U-turn
      return { icon: RotateCcw, label: 'Putar Balik' }
    case 10: // Reach destination
      return { icon: Flag, label: 'Tujuan' }
    case 11: // Keep left
      return { icon: ArrowLeft, label: 'Tetap di Kiri' }
    case 12: // Keep right
      return { icon: ArrowRight, label: 'Tetap di Kanan' }
    default:
      return { icon: Navigation, label: 'Lanjutkan' }
  }
}

// Format distance for display
const formatDistance = (meters: number): string => {
  if (meters < 1000) {
    return `${Math.round(meters)} m`
  }
  return `${(meters / 1000).toFixed(1)} km`
}

// Format time for display
const formatTime = (minutes: number): string => {
  if (minutes < 60) {
    return `${Math.round(minutes)} menit`
  }
  const hours = Math.floor(minutes / 60)
  const mins = Math.round(minutes % 60)
  return `${hours} jam ${mins} menit`
}

export function TurnByTurnOverlay({
  instruction,
  distanceToNext,
  currentSpeed,
  estimatedTime,
  isVisible,
  onDismiss
}: TurnByTurnOverlayProps) {
  if (!isVisible || !instruction) return null

  const { icon: Icon, label } = getInstructionIcon(instruction.type)
  const distance = formatDistance(distanceToNext)
  const time = estimatedTime ? formatTime(estimatedTime) : null
  
  // Calculate progress bar based on distance
  // Assume max 500m for full bar
  const progressPercent = Math.min(100, Math.max(0, (distanceToNext / 500) * 100))

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -50, scale: 0.9 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="absolute top-20 left-4 right-4 z-[1000]"
      >
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
          {/* Progress bar */}
          <div className="h-1 bg-slate-200 dark:bg-slate-700">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600"
              initial={{ width: '100%' }}
              animate={{ width: `${100 - progressPercent}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>

          <div className="p-4">
            <div className="flex items-center gap-4">
              {/* Icon container */}
              <motion.div
                className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg"
                animate={{ 
                  scale: distanceToNext < 100 ? [1, 1.1, 1] : 1 
                }}
                transition={{ 
                  duration: 1, 
                  repeat: distanceToNext < 100 ? Infinity : 0 
                }}
              >
                <Icon className="w-8 h-8 text-white" />
              </motion.div>

              {/* Instruction details */}
              <div className="flex-1 min-w-0">
                <motion.h3
                  key={label}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-lg font-bold text-slate-900 dark:text-white"
                >
                  {label}
                </motion.h3>
                
                <p className="text-sm text-slate-600 dark:text-slate-400 truncate">
                  {instruction.name || 'Jalan tidak bernama'}
                </p>

                {/* Distance and time */}
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    {distance}
                  </span>
                  {time && (
                    <span className="text-sm text-slate-500 dark:text-slate-400">
                      ({time})
                    </span>
                  )}
                </div>
              </div>

              {/* Dismiss button */}
              {onDismiss && (
                <button
                  onClick={onDismiss}
                  className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"
                >
                  <ArrowDown className="w-5 h-5 text-slate-400" />
                </button>
              )}
            </div>

            {/* Speed indicator (if available) */}
            {currentSpeed !== null && currentSpeed !== undefined && (
              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Kecepatan saat ini
                </span>
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  {Math.round(currentSpeed * 3.6)} km/jam
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Distance warning for close turns */}
        {distanceToNext < 50 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-2 bg-amber-500 text-white px-4 py-2 rounded-xl text-center text-sm font-medium shadow-lg"
          >
            ⚠️ Segera {label.toLowerCase()}
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

// Compact version for bottom overlay
export function TurnByTurnCompact({
  instruction,
  distanceToNext,
  isVisible
}: Omit<TurnByTurnOverlayProps, 'currentSpeed' | 'estimatedTime' | 'onDismiss'>) {
  if (!isVisible || !instruction) return null

  const { icon: Icon, label } = getInstructionIcon(instruction.type)
  const distance = formatDistance(distanceToNext)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="bg-slate-900/90 backdrop-blur-md text-white px-4 py-3 rounded-2xl flex items-center gap-3 shadow-xl"
    >
      <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{label}</p>
        <p className="text-xs text-slate-300 truncate">{instruction.name}</p>
      </div>
      <div className="text-right">
        <p className="text-lg font-bold">{distance}</p>
      </div>
    </motion.div>
  )
}
