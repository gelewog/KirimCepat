'use client'

import { motion } from 'framer-motion'
import { Gauge } from 'lucide-react'

interface SpeedometerProps {
  speed: number | null | undefined // speed in m/s
  className?: string
}

export function Speedometer({ speed, className = '' }: SpeedometerProps) {
  // Convert m/s to km/h
  const speedKmh = speed ? Math.round(speed * 3.6) : 0
  
  // Determine color based on speed
  const getSpeedColor = (speed: number) => {
    if (speed === 0) return 'text-slate-400'
    if (speed < 20) return 'text-green-500'
    if (speed < 40) return 'text-yellow-500'
    if (speed < 60) return 'text-orange-500'
    return 'text-red-500'
  }
  
  // Calculate gauge percentage (max 120 km/h)
  const maxSpeed = 120
  const gaugePercentage = Math.min((speedKmh / maxSpeed) * 100, 100)
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 p-3 ${className}`}
    >
      <div className="flex items-center gap-3">
        {/* Gauge Icon with rotation based on speed */}
        <div className="relative">
          <motion.div
            animate={{ rotate: (gaugePercentage * 1.8) - 90 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
          >
            <Gauge className={`w-8 h-8 ${getSpeedColor(speedKmh)}`} />
          </motion.div>
        </div>
        
        {/* Speed Display */}
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1">
            <motion.span
              key={speedKmh}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`text-2xl font-bold ${getSpeedColor(speedKmh)}`}
            >
              {speedKmh}
            </motion.span>
            <span className="text-xs text-slate-500 dark:text-slate-400">km/h</span>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Kecepatan
          </span>
        </div>
      </div>
      
      {/* Speed bar */}
      <div className="mt-2 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            speedKmh === 0 ? 'bg-slate-400' :
            speedKmh < 20 ? 'bg-green-500' :
            speedKmh < 40 ? 'bg-yellow-500' :
            speedKmh < 60 ? 'bg-orange-500' : 'bg-red-500'
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${gaugePercentage}%` }}
          transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        />
      </div>
    </motion.div>
  )
}
