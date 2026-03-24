'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { 
  Truck, 
  Bike, 
  CheckCircle2, 
  AlertCircle,
  X
} from 'lucide-react'
import type { RouteOption, DeliveryData } from '@/hooks/types/courier-maps'

interface RouteSelectorProps {
  isOpen: boolean
  job: DeliveryData | null
  routes: RouteOption[]
  selectedRouteId: string
  loadingRoutes: boolean
  onClose: () => void
  onSelectRoute: (routeId: string) => void
  onOpenDetail: (route: RouteOption) => void
  onOpenGoogleMaps: () => void
}

export function RouteSelector({
  isOpen,
  job,
  routes,
  selectedRouteId,
  loadingRoutes,
  onClose,
  onSelectRoute,
  onOpenDetail,
  onOpenGoogleMaps
}: RouteSelectorProps) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed bottom-0 left-0 right-0 z-[1002] max-h-[70vh]"
      >
        <div className="bg-white dark:bg-slate-900 rounded-t-2xl shadow-2xl border-t border-slate-200 dark:border-slate-700 overflow-hidden">
          {/* Drag Handle */}
          <div
            onClick={onClose}
            className="flex items-center justify-center py-2 cursor-pointer"
          >
            <div className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full" />
          </div>
          
          {/* Header */}
          <div className="px-4 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Pilih Rute</h3>
              <button
                onClick={onClose}
                className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {job?.senderAddress || 'Lokasi Pickup'} → {job?.destinationAddress}
            </p>
          </div>
          
          {/* Route Options */}
          <div className="overflow-y-auto max-h-[50vh]">
            {loadingRoutes ? (
              <div className="flex flex-col items-center justify-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-8 h-8 border-3 border-blue-200 dark:border-blue-900 border-t-blue-500 rounded-full mb-3"
                />
                <p className="text-sm text-slate-500 dark:text-slate-400">Memuat rute...</p>
              </div>
            ) : routes.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center px-4">
                <AlertCircle className="w-10 h-10 text-slate-400 mb-2" />
                <p className="text-sm text-slate-500 dark:text-slate-400">Tidak ada rute tersedia</p>
              </div>
            ) : (
              routes.map((route, index) => (
                <motion.div
                  key={route.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => onSelectRoute(route.id)}
                  className={`relative px-4 py-4 cursor-pointer transition-all ${
                    selectedRouteId === route.id 
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500' 
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50 border-l-4 border-transparent'
                  }`}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onSelectRoute(route.id)}
                >
                  {/* Vehicle Icon */}
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                      selectedRouteId === route.id 
                        ? 'bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300' 
                        : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}>
                      {route.type === 'car' ? (
                        <Truck className="w-5 h-5" />
                      ) : (
                        <Bike className="w-5 h-5" />
                      )}
                    </div>
                    
                    {/* Route Info */}
                    <div className="flex-1 min-w-0">
                      {/* Duration and Distance */}
                      <div className="flex items-center gap-3 mb-1">
                        <span className={`text-lg font-bold ${
                          selectedRouteId === route.id 
                            ? 'text-blue-700 dark:text-blue-300' 
                            : 'text-slate-900 dark:text-white'
                        }`}>
                          {route.duration} mnt
                        </span>
                        <span className="text-sm text-slate-500 dark:text-slate-400">
                          {route.distance} km
                        </span>
                      </div>
                      
                      {/* Description */}
                      <h4 className="text-sm font-medium text-slate-900 dark:text-white mb-1 line-clamp-2">
                        {route.description}
                      </h4>
                      
                      {/* Tags */}
                      {route.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {route.tags.map((tag, i) => (
                            <span
                              key={i}
                              className={`text-xs px-2 py-0.5 rounded-full ${
                                route.isRecommended
                                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      
                      {/* Warnings */}
                      {route.warnings && route.warnings.length > 0 && (
                        <div className="space-y-1">
                          {route.warnings.map((warning, i) => (
                            <div key={i} className="flex items-start gap-1.5">
                              <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                              <span className="text-xs text-slate-600 dark:text-slate-400">{warning}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      
                      {/* Action Buttons */}
                      <div className="flex gap-2 mt-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onOpenDetail(route)
                          }}
                          className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                        >
                          Detail
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            onOpenGoogleMaps()
                          }}
                          className="text-xs px-3 py-1.5 rounded-lg bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors"
                        >
                          Pratinjau
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Selected Indicator */}
                  {selectedRouteId === route.id && (
                    <div className="absolute top-4 right-4">
                      <CheckCircle2 className="w-5 h-5 text-blue-500" />
                    </div>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}