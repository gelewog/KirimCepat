'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { 
  Truck, 
  Bike, 
  X, 
  MapPin,
  Navigation,
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  CircleDot,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import type { RouteOption, RouteInstruction, DeliveryData } from '@/hooks/types/courier-maps'

interface RouteDetailModalProps {
  isOpen: boolean
  route: RouteOption | null
  job: DeliveryData | null
  onClose: () => void
  onUseRoute: (routeId: string) => void
  onInstructionClick: (instruction: RouteInstruction) => void
}

const getInstructionIcon = (type: number) => {
  switch (type) {
    case 0: return <Navigation className="w-5 h-5" />
    case 1: return <ArrowUp className="w-5 h-5" />
    case 2: return <CornerUpLeft className="w-5 h-5" />
    case 3: return <CornerUpRight className="w-5 h-5" />
    case 4: return <CornerUpLeft className="w-5 h-5" />
    case 5: return <CornerUpRight className="w-5 h-5" />
    case 6: return <CornerUpLeft className="w-5 h-5" />
    case 7: return <CornerUpRight className="w-5 h-5" />
    case 8: return <RotateCw className="w-5 h-5" />
    case 9: return <CircleDot className="w-5 h-5" />
    case 10: return <CircleDot className="w-5 h-5" />
    case 11: return <ChevronLeft className="w-5 h-5" />
    case 12: return <ChevronRight className="w-5 h-5" />
    default: return <ArrowUp className="w-5 h-5" />
  }
}

const formatDistance = (meters: number) => {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`
  }
  return `${Math.round(meters)} m`
}

export function RouteDetailModal({
  isOpen,
  route,
  job,
  onClose,
  onUseRoute,
  onInstructionClick
}: RouteDetailModalProps) {
  return (
    <AnimatePresence>
      {isOpen && route && (
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed inset-0 z-[1003] flex flex-col"
        >
        {/* Backdrop */}
        <div 
          className="flex-1 bg-black/50"
          onClick={onClose}
        />
        
        {/* Modal Content */}
        <div className="bg-white dark:bg-slate-900 max-h-[85vh] rounded-t-2xl shadow-2xl overflow-hidden flex flex-col">
          {/* Drag Handle */}
          <div
            onClick={onClose}
            className="flex items-center justify-center py-2 cursor-pointer bg-white dark:bg-slate-900"
          >
            <div className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full" />
          </div>
          
          {/* Header */}
          <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Detail Rute</h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
            </div>
            <div className="flex items-center gap-3 mt-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                route.type === 'car' 
                  ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600' 
                  : 'bg-green-100 dark:bg-green-900/30 text-green-600'
              }`}>
                {route.type === 'car' ? <Truck className="w-5 h-5" /> : <Bike className="w-5 h-5" />}
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900 dark:text-white">{route.duration} mnt</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{route.distance} km</p>
              </div>
            </div>
          </div>
          
          {/* Instructions List */}
          <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-900">
            {/* Start Point */}
            <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">Lokasi Pickup</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{job?.senderAddress || 'Titik Awal'}</p>
                </div>
              </div>
            </div>
            
            {/* Instructions */}
            {route.instructions && route.instructions.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {route.instructions.map((instruction, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => onInstructionClick(instruction)}
                    className="px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onInstructionClick(instruction)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center flex-shrink-0 mt-0.5">
                        {getInstructionIcon(instruction.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                          {instruction.instruction}
                        </p>
                        {instruction.name && (
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {instruction.name}
                          </p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                          {formatDistance(instruction.distance)}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="px-4 py-8 text-center">
                <AlertCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Instruksi rute tidak tersedia</p>
              </div>
            )}
            
            {/* End Point */}
            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-slate-900 dark:text-white">Tujuan</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">{job?.destinationAddress || 'Lokasi Tujuan'}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-green-600 dark:text-green-400">
                    Sampai!
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Footer Actions */}
          <div className="px-4 py-3 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <button
              onClick={() => {
                onClose()
                onUseRoute(route.id)
              }}
              className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors"
            >
              Gunakan Rute Ini
            </button>
          </div>
        </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}