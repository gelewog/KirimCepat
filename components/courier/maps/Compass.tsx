'use client'

import { motion } from 'framer-motion'

interface CompassProps {
  heading: number | null | undefined // heading in degrees (0-360)
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function Compass({ heading, className = '', size = 'md' }: CompassProps) {
  // Normalize heading to 0-360
  const normalizedHeading = heading ? ((heading % 360) + 360) % 360 : 0
  
  // Get cardinal direction
  const getCardinalDirection = (degrees: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    const index = Math.round(degrees / 45) % 8
    return directions[index]
  }
  
  // Size configurations
  const sizeConfig = {
    sm: { container: 'w-12 h-12', text: 'text-[8px]', arrow: 'w-1.5 h-3' },
    md: { container: 'w-16 h-16', text: 'text-[10px]', arrow: 'w-2 h-4' },
    lg: { container: 'w-20 h-20', text: 'text-xs', arrow: 'w-2.5 h-5' }
  }
  
  const config = sizeConfig[size]
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`relative ${config.container} ${className}`}
    >
      {/* Compass Circle */}
      <div className="absolute inset-0 rounded-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-md shadow-lg border-2 border-slate-200 dark:border-slate-700">
        {/* Degree Markings */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((degree) => {
          const isCardinal = degree % 90 === 0
          return (
            <div
              key={degree}
              className="absolute w-full h-full"
              style={{ transform: `rotate(${degree}deg)` }}
            >
              <div 
                className={`absolute top-0.5 left-1/2 -translate-x-1/2 ${
                  isCardinal ? 'w-0.5 h-1.5 bg-red-500' : 'w-px h-1 bg-slate-400'
                }`}
              />
            </div>
          )
        })}
        
        {/* Cardinal Letters */}
        <div className="absolute inset-0">
          <span className={`absolute top-0.5 left-1/2 -translate-x-1/2 ${config.text} font-bold text-red-500`}>N</span>
          <span className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 ${config.text} font-medium text-slate-600 dark:text-slate-400`}>S</span>
          <span className={`absolute left-0.5 top-1/2 -translate-y-1/2 ${config.text} font-medium text-slate-600 dark:text-slate-400`}>W</span>
          <span className={`absolute right-0.5 top-1/2 -translate-y-1/2 ${config.text} font-medium text-slate-600 dark:text-slate-400`}>E</span>
        </div>
      </div>
      
      {/* Rotating Arrow Container */}
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        animate={{ rotate: normalizedHeading }}
        transition={{ type: 'spring', stiffness: 150, damping: 15 }}
      >
        {/* Arrow */}
        <div className="relative flex flex-col items-center">
          {/* North Arrow (Red) */}
          <div className={`${config.arrow} bg-gradient-to-t from-red-600 to-red-400 rounded-t-sm`} 
               style={{ clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)' }} />
          {/* South Arrow (Gray) */}
          <div className={`${config.arrow} bg-gradient-to-b from-slate-400 to-slate-600 rounded-b-sm`} 
               style={{ clipPath: 'polygon(0% 0%, 100% 0%, 50% 100%)' }} />
        </div>
      </motion.div>
      
      {/* Center Dot */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-1.5 h-1.5 rounded-full bg-slate-800 dark:bg-slate-200" />
      </div>
      
      {/* Heading Display (only for lg size) */}
      {size === 'lg' && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
            {Math.round(normalizedHeading)}° {getCardinalDirection(normalizedHeading)}
          </span>
        </div>
      )}
    </motion.div>
  )
}

// Compact compass for status bar
export function CompassCompact({ heading, className = '' }: Omit<CompassProps, 'size'>) {
  const normalizedHeading = heading ? ((heading % 360) + 360) % 360 : 0
  const cardinalDirection = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(normalizedHeading / 45) % 8]
  
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <motion.div
        animate={{ rotate: normalizedHeading }}
        transition={{ type: 'spring', stiffness: 150, damping: 15 }}
        className="relative w-5 h-5"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-r-[3px] border-b-[6px] border-l-transparent border-r-transparent border-b-red-500" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[3px] border-r-[3px] border-t-[6px] border-l-transparent border-r-transparent border-t-slate-400" />
      </motion.div>
      <div className="flex flex-col">
        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{cardinalDirection}</span>
        <span className="text-[9px] text-slate-500">{Math.round(normalizedHeading)}°</span>
      </div>
    </div>
  )
}
