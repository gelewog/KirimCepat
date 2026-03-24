'use client'

import { useEffect, useState } from 'react'

interface ChartData {
  label: string
  value: number
  color: string
}

interface DonutChartProps {
  data: ChartData[]
  title?: string
}

export function DonutChart({ data, title }: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-48 flex items-center justify-center">Memuat...</div>
  }

  if (total === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-500">
        Tidak ada data
      </div>
    )
  }

  let cumulativePercent = 0
  const radius = 40

  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent)
    const y = Math.sin(2 * Math.PI * percent)
    return [x, y]
  }

  return (
    <div className="flex flex-col items-center">
      {title && <h3 className="text-sm font-medium text-gray-600 mb-4">{title}</h3>}
      <div className="relative w-40 h-40">
        <svg viewBox="-50 -50 100 100" className="transform -rotate-90">
          {data.map((item, index) => {
            const percent = item.value / total
            const [startX, startY] = getCoordinatesForPercent(cumulativePercent)
            cumulativePercent += percent
            const [endX, endY] = getCoordinatesForPercent(cumulativePercent)
            
            const largeArcFlag = percent > 0.5 ? 1 : 0
            
            const pathData = [
              `M ${startX * radius} ${startY * radius}`,
              `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${endX * radius} ${endY * radius}`,
            ].join(' ')

            return (
              <path
                key={index}
                d={pathData}
                fill="transparent"
                stroke={item.color}
                strokeWidth="20"
                className="transition-all duration-300 hover:opacity-80"
              />
            )
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold text-gray-800">{total}</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-1">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs text-gray-600">
              {item.label} ({item.value})
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

interface BarChartProps {
  data: ChartData[]
  title?: string
}

export function BarChart({ data, title }: BarChartProps) {
  const [mounted, setMounted] = useState(false)
  const maxValue = Math.max(...data.map(d => d.value), 1)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-48 flex items-center justify-center">Memuat...</div>
  }

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-500">
        Tidak ada data
      </div>
    )
  }

  return (
    <div>
      {title && <h3 className="text-sm font-medium text-gray-600 mb-4">{title}</h3>}
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <span className="w-20 text-xs text-gray-600 truncate">{item.label}</span>
            <div className="flex-1 h-6 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-500"
                style={{ 
                  width: `${(item.value / maxValue) * 100}%`,
                  backgroundColor: item.color 
                }}
              />
            </div>
            <span className="w-8 text-xs text-gray-600 text-right">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

interface LineChartProps {
  data: { label: string; value: number }[]
  title?: string
}

export function LineChart({ data, title }: LineChartProps) {
  const [mounted, setMounted] = useState(false)
  const maxValue = Math.max(...data.map(d => d.value), 1)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return <div className="h-48 flex items-center justify-center">Memuat...</div>
  }

  if (data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-500">
        Tidak ada data
      </div>
    )
  }

  const points = data.map((item, index) => {
    const x = (index / (data.length - 1 || 1)) * 100
    const y = 100 - (item.value / maxValue) * 100
    return `${x},${y}`
  }).join(' ')

  return (
    <div>
      {title && <h3 className="text-sm font-medium text-gray-600 mb-4">{title}</h3>}
      <div className="h-40 relative">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
          <line x1="0" y1="25" x2="100" y2="25" stroke="#e5e7eb" strokeWidth="0.5" />
          <line x1="0" y1="50" x2="100" y2="50" stroke="#e5e7eb" strokeWidth="0.5" />
          <line x1="0" y1="75" x2="100" y2="75" stroke="#e5e7eb" strokeWidth="0.5" />
          
          <polyline
            points={points}
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          
          {data.map((item, index) => {
            const x = (index / (data.length - 1 || 1)) * 100
            const y = 100 - (item.value / maxValue) * 100
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="2"
                fill="#3b82f6"
              />
            )
          })}
        </svg>
      </div>
      <div className="flex justify-between mt-2">
        {data.map((item, index) => (
          <span key={index} className="text-xs text-gray-500">{item.label}</span>
        ))}
      </div>
    </div>
  )
}
