'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { 
  Package, 
  MapPin, 
  Navigation,
  Route,
  ChevronUp
} from 'lucide-react'
import type { DeliveryData, RouteInfo } from '@/hooks/types/courier-maps'

interface BottomCardProps {
  isVisible: boolean
  showRouteSelector: boolean
  job: DeliveryData | null
  routeInfo: RouteInfo | null
  remainingDistance: number
  remainingTime: number
  onShowRouteSelector: () => void
  onHide: () => void
  onShow: () => void
}

export function BottomCard({
  isVisible,
  showRouteSelector,
  job,
  routeInfo,
  remainingDistance,
  remainingTime,
  onShowRouteSelector,
  onHide,
  onShow
}: BottomCardProps) {
  if (showRouteSelector) return null

  return (
    <>
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[calc(100%-16px)] max-w-md z-[1000]"
          >
            <div className="bg-white/95 left-1/2 -translate-x-1/2 dark:bg-slate-800/95 backdrop-blur-sm rounded-xl lg:rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 p-2.5 lg:p-4 max-w-full lg:w-[90%] lg:max-w-md">
              {/* Drag Handle */}
              <div
                onClick={onHide}
                className="flex items-center justify-center -mt-1 mb-2 cursor-pointer touch-manipulation select-none"
              >
                <div className="w-12 h-1 bg-slate-300 dark:bg-slate-600 rounded-full" />
              </div>
              
              <div className="space-y-2 lg:space-y-3">
                {/* Pickup to Destination */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 lg:gap-2 flex-1 min-w-0">
                    <div className="w-7 h-7 lg:w-10 lg:h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0">
                      <Package className="w-4 h-4 lg:w-5 lg:h-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400">Pickup</p>
                      <p className="text-xs lg:text-sm font-medium text-slate-900 dark:text-white truncate">{job?.senderAddress || 'Alamat Pickup'}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-center px-1.5 lg:px-3">
                    <Navigation className="w-3 h-3 lg:w-4 lg:h-4 text-blue-500" />
                    <div className="w-6 lg:w-12 h-0.5 bg-blue-500 rounded-full mt-0.5 lg:mt-1" />
                  </div>
                  <div className="flex items-center gap-1.5 lg:gap-2 flex-1 min-w-0">
                    <div className="flex-1 min-w-0 text-right">
                      <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400">Tujuan</p>
                      <p className="text-xs lg:text-sm font-medium text-slate-900 dark:text-white truncate">{job?.destinationAddress}</p>
                    </div>
                    <div className="w-7 h-7 lg:w-10 lg:h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
                      <MapPin className="w-4 h-4 lg:w-5 lg:h-5 text-red-600 dark:text-red-400" />
                    </div>
                  </div>
                </div>
                
                {/* Stats & Actions */}
                <div className="flex items-center justify-center gap-2 lg:gap-4 pt-1.5 lg:pt-2 border-t border-slate-200 dark:border-slate-700">
                  <div className="text-center">
                    <p className="text-sm lg:text-lg font-bold text-slate-900 dark:text-white">
                      {routeInfo ? (routeInfo.distance / 1000).toFixed(1) : remainingDistance.toFixed(1)} <span className="text-[10px] lg:text-sm font-normal text-slate-500">km</span>
                    </p>
                    <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400">Jarak</p>
                  </div>
                  <div className="w-px h-6 lg:h-10 bg-slate-200 dark:bg-slate-700" />
                  <div className="text-center">
                    <p className="text-sm lg:text-lg font-bold text-slate-900 dark:text-white">
                      {routeInfo ? Math.round(routeInfo.duration / 60) : Math.round(remainingTime)} <span className="text-[10px] lg:text-sm font-normal text-slate-500">menit</span>
                    </p>
                    <p className="text-[10px] lg:text-xs text-slate-500 dark:text-slate-400">Estimasi</p>
                  </div>
                  <div className="w-px h-6 lg:h-10 bg-slate-200 dark:bg-slate-700" />
                  <button
                    onClick={onShowRouteSelector}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-medium transition-colors"
                  >
                    <Route className="w-3.5 h-3.5" />
                    <span>Ganti Rute</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pull Up Handle - Show when card is hidden */}
      {!isVisible && !showRouteSelector && (
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          onClick={onShow}
          className="fixed bottom-0 inset-x-0 mx-auto w-fit z-[1000] bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm rounded-t-xl shadow-xl border-t border-x border-slate-200 dark:border-slate-700 px-6 py-2 whitespace-nowrap"
        >
          <div className="flex flex-col items-center gap-1">
            <ChevronUp className="w-4 h-4 text-slate-400" />
          </div>
        </motion.button>
      )}
    </>
  )
}