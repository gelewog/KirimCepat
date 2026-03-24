'use client'

import { useState, useEffect } from 'react'

interface BatteryInfo {
  level: number
  charging: boolean
  supported: boolean
}

interface BatteryState extends BatteryInfo {
  lastUpdate: Date | null
}

/**
 * Hook untuk mendapatkan informasi baterai real-time
 * Menggunakan Battery Status API jika tersedia
 * Fallback ke simulasi jika tidak tersedia
 */
export function useBattery() {
  const [battery, setBattery] = useState<BatteryState>({
    level: 100,
    charging: false,
    supported: false,
    lastUpdate: null,
  })

  useEffect(() => {
    // Default fallback - simulasi jika API tidak tersedia
    const defaultBattery: BatteryState = {
      level: 100,
      charging: false,
      supported: false,
      lastUpdate: new Date(),
    }

    // Cek apakah Battery API tersedia
    if ('getBattery' in navigator) {
      const getBattery = (navigator as any).getBattery

      getBattery()
        .then((batteryManager: any) => {
          const updateBattery = () => {
            const level = Math.round(batteryManager.level * 100)
            const charging = batteryManager.charging || false

            setBattery({
              level,
              charging,
              supported: true,
              lastUpdate: new Date(),
            })
          }

          // Update pertama kali
          updateBattery()

          // Add event listeners untuk perubahan
          batteryManager.addEventListener('levelchange', updateBattery)
          batteryManager.addEventListener('chargingchange', updateBattery)

          // Cleanup
          return () => {
            batteryManager.removeEventListener('levelchange', updateBattery)
            batteryManager.removeEventListener('chargingchange', updateBattery)
          }
        })
        .catch(() => {
          // Battery API error, gunakan fallback
          setBattery(defaultBattery)
        })
    } else {
      // Battery API tidak didukung, gunakan fallback
      setBattery(defaultBattery)
    }
  }, [])

  return battery
}

/**
 * Hook untuk mendapatkan status online/offline koneksi internet
 */
export function useNetworkStatus() {
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    // Set initial value
    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return isOnline
}
