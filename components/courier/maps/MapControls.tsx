'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { 
  Layers, 
  RotateCw, 
  Navigation, 
  Navigation2,
  LocateFixed,
  MapPin,
  Route,
  Compass,
  Target
} from 'lucide-react'

interface MapControlsProps {
  showMapControls: boolean
  mapLayer: 'default' | 'satellite' | 'terrain'
  showTraffic: boolean
  showWaypoints: boolean
  followMode?: boolean
  rotateMap?: boolean
  onToggleMapControls: () => void
  onRefreshMap: () => void
  onOpenGoogleMaps: () => void
  onOpenWaze: () => void
  onCenterToLocation: () => void
  onCenterToRoute?: () => void
  onToggleFollowMode?: () => void
  onToggleRotateMap?: () => void
  onSetMapLayer: (layer: 'default' | 'satellite' | 'terrain') => void
  onToggleTraffic: () => void
  onToggleWaypoints: () => void
}

export function MapControls({
  showMapControls,
  mapLayer,
  showTraffic,
  showWaypoints,
  followMode = false,
  rotateMap = false,
  onToggleMapControls,
  onRefreshMap,
  onOpenGoogleMaps,
  onOpenWaze,
  onCenterToLocation,
  onCenterToRoute,
  onToggleFollowMode,
  onToggleRotateMap,
  onSetMapLayer,
  onToggleTraffic,
  onToggleWaypoints
}: MapControlsProps) {
  return (
    <>
      {/* Navigation Control Buttons - Bottom Right Stack */}
      <div className="absolute bottom-[100px] right-[11px] z-[1001] flex flex-col gap-2">
        {/* Center to Route Button */}
        {onCenterToRoute && (
          <button
            onClick={onCenterToRoute}
            className="w-[34px] h-[34px] bg-white dark:bg-slate-800 backdrop-blur-lg rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-lg"
            title="Lihat Seluruh Rute"
          >
            <Route className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </button>
        )}
        
        {/* Follow Mode Button */}
        {onToggleFollowMode && (
          <button
            onClick={onToggleFollowMode}
            className={`w-[34px] h-[34px] backdrop-blur-lg rounded-lg flex items-center justify-center border shadow-lg transition-colors ${
              followMode 
                ? 'bg-blue-500 border-blue-400' 
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
            title={followMode ? 'Matikan Ikuti Posisi' : 'Ikuti Posisi Otomatis'}
          >
            <Target className={`w-4 h-4 ${followMode ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`} />
          </button>
        )}
        
        {/* Rotate Map Button */}
        {onToggleRotateMap && (
          <button
            onClick={onToggleRotateMap}
            className={`w-[34px] h-[34px] backdrop-blur-lg rounded-lg flex items-center justify-center border shadow-lg transition-colors ${
              rotateMap 
                ? 'bg-purple-500 border-purple-400' 
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700'
            }`}
            title={rotateMap ? 'Matikan Rotasi Peta' : 'Aktifkan Rotasi Peta'}
          >
            <Compass className={`w-4 h-4 ${rotateMap ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`} />
          </button>
        )}
        
        {/* Center Location Button */}
        <button
          onClick={onCenterToLocation}
          className="w-[34px] h-[34px] bg-white dark:bg-slate-800 backdrop-blur-lg rounded-lg flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-lg"
          title="Lokasi Saya"
        >
          <LocateFixed className="w-4 h-4 text-slate-700 dark:text-slate-200" />
        </button>
      </div>

      {/* Map Controls - Floating Right */}
      <div className="absolute top-20 right-4 z-[1001] flex flex-col gap-1.5">
        <button
          onClick={onToggleMapControls}
          className="w-9 h-9 bg-black/50 backdrop-blur-lg rounded-xl flex items-center justify-center border border-white/10"
        >
          <Layers className="w-4 h-4 text-white" />
        </button>

        <button
          onClick={onRefreshMap}
          className="w-9 h-9 bg-black/50 backdrop-blur-lg rounded-xl flex items-center justify-center border border-white/10"
        >
          <RotateCw className="w-4 h-4 text-white" />
        </button>

        <button
          onClick={onOpenGoogleMaps}
          className="w-9 h-9 bg-blue-500 backdrop-blur-lg rounded-xl flex items-center justify-center border border-white/10"
          title="Google Maps"
        >
          <Navigation className="w-4 h-4 text-white" />
        </button>

        <button
          onClick={onOpenWaze}
          className="w-9 h-9 bg-blue-400 backdrop-blur-lg rounded-xl flex items-center justify-center border border-white/10"
          title="Waze"
        >
          <Navigation2 className="w-4 h-4 text-white" />
        </button>

        <AnimatePresence>
          {showMapControls && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="absolute right-11 top-5 bg-white dark:bg-slate-900 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden"
            >
              <button
                onClick={() => onSetMapLayer('default')}
                className={`w-full px-4 py-3 text-left text-sm ${
                  mapLayer === 'default' 
                    ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' 
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Default
              </button>
              <button
                onClick={() => onSetMapLayer('satellite')}
                className={`w-full px-4 py-3 text-left text-sm border-t border-slate-200 dark:border-slate-700 ${
                  mapLayer === 'satellite' 
                    ? 'bg-blue-50 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400' 
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                Satellite
              </button>
        <button
          onClick={onToggleTraffic}
          className="w-full px-4 py-3 text-left text-sm border-t border-slate-200 dark:border-slate-700 flex items-center justify-between"
        >
          <span className="text-slate-700 dark:text-slate-300">Traffic</span>
          <div className={`w-2 h-2 rounded-full ${showTraffic ? 'bg-green-500' : 'bg-slate-300'}`} />
        </button>
        <button
          onClick={onToggleWaypoints}
          className="w-full px-4 py-3 text-left text-sm border-t border-slate-200 dark:border-slate-700 flex items-center justify-between"
        >
          <span className="text-slate-700 dark:text-slate-300">Titik Rute</span>
          <div className={`w-2 h-2 rounded-full ${showWaypoints ? 'bg-purple-500' : 'bg-slate-300'}`} />
        </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}