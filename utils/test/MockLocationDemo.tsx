'use client'

import { useState, useEffect } from 'react'
import { Play, Pause, Square, SkipForward, Gauge, MapPin } from 'lucide-react'
import { useMockLocation, isMockLocationEnabled, getMockLocationConfigFromURL } from './mockLocation'

// Demo route - Jakarta to nearby areas
const DEMO_ROUTE: [number, number][] = [
  [-6.2088, 106.8456], // Jakarta
  [-6.2100, 106.8470],
  [-6.2115, 106.8490],
  [-6.2130, 106.8510],
  [-6.2150, 106.8530],
  [-6.2170, 106.8550],
  [-6.2190, 106.8570],
  [-6.2210, 106.8590],
  [-6.2230, 106.8610],
  [-6.2250, 106.8630],
  [-6.2270, 106.8650],
  [-6.2290, 106.8670],
]

interface MockLocationDemoProps {
  // Optional: custom route
  route?: [number, number][]
  // Optional: speed in km/h
  speed?: number
  // Callback when location updates
  onLocationUpdate?: (location: { lat: number; lng: number; heading: number; speed: number }) => void
  // External mockLocation instance - if provided, uses this instead of creating internal one
  mockLocationInstance?: ReturnType<typeof useMockLocation>
}

export function MockLocationDemo({ 
  route = DEMO_ROUTE,
  speed: initialSpeed = 40,
  onLocationUpdate,
  mockLocationInstance
}: MockLocationDemoProps) {
  const [speed, setSpeed] = useState(initialSpeed)
  const [showControls, setShowControls] = useState(true)
  
  // Use external instance if provided, otherwise create internal one
  const useInternalInstance = !mockLocationInstance
  
  const internalState = useMockLocation({
    route,
    speed,
    updateInterval: 800,
    addDeviation: true,
    deviationRange: 15
  })
  
  // Use either external or internal instance
  const state = mockLocationInstance || internalState
  
  // Notify parent of location updates
  useEffect(() => {
    if (state.currentLocation && onLocationUpdate) {
      onLocationUpdate({
        lat: state.currentLocation.lat,
        lng: state.currentLocation.lng,
        heading: state.currentLocation.heading,
        speed: state.currentLocation.speed
      })
    }
  }, [state.currentLocation, onLocationUpdate])
  
  // Handle speed change
  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed)
    state.setSpeed(newSpeed)
  }
  
  // Jump to percentage
  const jumpToPercent = (percent: number) => {
    const index = Math.floor((percent / 100) * state.fullRoute.length)
    state.jumpTo(index)
  }

  return (
    <div className="fixed bottom-20 left-4 z-[1001] bg-white dark:bg-slate-800 rounded-xl shadow-lg p-4 w-72">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-blue-500" />
          <span className="font-medium text-sm dark:text-white">Test GPS</span>
        </div>
        <button 
          onClick={() => setShowControls(!showControls)}
          className="text-xs text-gray-500 hover:text-gray-700"
        >
          {showControls ? 'Sembunyikan' : 'Tampilkan'}
        </button>
      </div>
      
      {/* Status */}
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-2 h-2 rounded-full ${state.isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
        <span className="text-xs text-gray-600 dark:text-gray-400">
          {state.isPlaying ? 'Simulasi Berjalan' : 'Simulasi Berhenti'}
        </span>
      </div>
      
      {/* Progress */}
      <div className="mb-3">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>Progress</span>
          <span>{state.progress.toFixed(1)}%</span>
        </div>
        <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-500 transition-all duration-300"
            style={{ width: `${state.progress}%` }}
          />
        </div>
      </div>
      
      {showControls && (
        <>
          {/* Speed Control */}
          <div className="mb-3">
            <div className="flex items-center gap-2 mb-1">
              <Gauge className="w-3 h-3 text-gray-500" />
              <span className="text-xs text-gray-500">Kecepatan: {speed} km/h</span>
            </div>
            <input
              type="range"
              min="10"
              max="80"
              value={speed}
              onChange={(e) => handleSpeedChange(parseInt(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
          </div>
          
          {/* Playback Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={state.isPlaying ? state.pause : state.play}
              className={`flex-1 py-2 rounded-lg flex items-center justify-center gap-1 text-sm font-medium ${
                state.isPlaying 
                  ? 'bg-yellow-500 text-white hover:bg-yellow-600' 
                  : 'bg-green-500 text-white hover:bg-green-600'
              }`}
            >
              {state.isPlaying ? (
                <>
                  <Pause className="w-4 h-4" />
                  Jeda
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Mulai
                </>
              )}
            </button>
            
            <button
              onClick={state.stop}
              className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              title="Berhenti"
            >
              <Square className="w-4 h-4" />
            </button>
            
            <button
              onClick={() => jumpToPercent(50)}
              className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              title="Loncat ke 50%"
            >
              <SkipForward className="w-4 h-4" />
            </button>
          </div>
          
          {/* Quick Jump */}
          <div className="mt-3 flex gap-1">
            {[0, 25, 50, 75, 100].map((percent) => (
              <button
                key={percent}
                onClick={() => jumpToPercent(percent)}
                className="flex-1 py-1 text-xs bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
              >
                {percent}%
              </button>
            ))}
          </div>
        </>
      )}
      
      {/* Current Location Display */}
      {state.currentLocation && (
        <div className="mt-3 p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-xs text-blue-600 dark:text-blue-400 font-mono">
            {state.currentLocation.lat.toFixed(5)}, {state.currentLocation.lng.toFixed(5)}
          </p>
        </div>
      )}
    </div>
  )
}

// Check if mock location is enabled from URL
export function useMockLocationFromURL() {
  const [isEnabled, setIsEnabled] = useState(false)
  const [config, setConfig] = useState<any>(null)
  
  useEffect(() => {
    const enabled = isMockLocationEnabled()
    setIsEnabled(enabled)
    
    if (enabled) {
      const urlConfig = getMockLocationConfigFromURL()
      setConfig(urlConfig)
    }
  }, [])
  
  return { isEnabled, config }
}

export default MockLocationDemo
