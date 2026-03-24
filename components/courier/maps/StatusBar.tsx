'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { 
  ArrowLeft, 
  MoreVertical, 
  AlertCircle, 
  Camera, 
  Phone 
} from 'lucide-react'
import Link from 'next/link'
import type { DeliveryStatus, TrafficInfo } from '@/hooks/types/courier-maps'

interface StatusBarProps {
  jobId: string
  status: DeliveryStatus
  showTraffic: boolean
  traffic: TrafficInfo | null
  showMoreMenu: boolean
  onToggleMoreMenu: () => void
  onReportIncident: () => void
  onTakePhoto: () => void
  onCallRecipient: () => void
}

const STATUS_CONFIG: Record<DeliveryStatus, { 
  label: string; 
  bg: string; 
  textColor: string; 
  icon: any 
}> = {
  PENDING: { 
    label: 'Menunggu', 
    bg: 'bg-amber-100 dark:bg-amber-500/20', 
    textColor: 'text-amber-700 dark:text-amber-300',
    icon: () => null
  },
  DITUGASKAN: { 
    label: 'Ditugaskan', 
    bg: 'bg-blue-100 dark:bg-blue-500/20', 
    textColor: 'text-blue-700 dark:text-blue-300',
    icon: () => null
  },
  DIAMBIL: { 
    label: 'Pickup', 
    bg: 'bg-indigo-100 dark:bg-indigo-500/20', 
    textColor: 'text-indigo-700 dark:text-indigo-300',
    icon: () => null
  },
  DALAM_PERJALANAN: { 
    label: 'Dalam Perjalanan', 
    bg: 'bg-purple-100 dark:bg-purple-500/20', 
    textColor: 'text-purple-700 dark:text-purple-300',
    icon: () => null
  },
  SEDANG_DIKIRIM: { 
    label: 'Sedang Dikirim', 
    bg: 'bg-orange-100 dark:bg-orange-500/20', 
    textColor: 'text-orange-700 dark:text-orange-300',
    icon: () => null
  },
  MENUJU_TUJUAN: { 
    label: 'Menuju Tujuan', 
    bg: 'bg-yellow-100 dark:bg-yellow-500/20', 
    textColor: 'text-yellow-700 dark:text-yellow-300',
    icon: () => null
  },
  TERKIRIM: { 
    label: 'Terkirim', 
    bg: 'bg-green-100 dark:bg-green-500/20', 
    textColor: 'text-green-700 dark:text-green-300',
    icon: () => null
  },
  GAGAL: { 
    label: 'Gagal', 
    bg: 'bg-red-100 dark:bg-red-500/20', 
    textColor: 'text-red-700 dark:text-red-300',
    icon: () => null
  }
}

export function StatusBar({
  jobId,
  status,
  showTraffic,
  traffic,
  showMoreMenu,
  onToggleMoreMenu,
  onReportIncident,
  onTakePhoto,
  onCallRecipient
}: StatusBarProps) {
  const statusConfig = STATUS_CONFIG[status]

  return (
    <div className="absolute top-0 left-0 right-0 z-40 px-4 pt-4">
      <div className="flex items-center justify-between">
        <Link
          href={`/courier/jobs/${jobId}`}
          className="w-10 h-10 bg-black/50 backdrop-blur-lg rounded-full flex items-center justify-center border border-white/10"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </Link>

        <div className="flex items-center gap-2">
          {/* Traffic Indicator */}
          {showTraffic && (
            <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-full text-xs font-medium backdrop-blur-lg bg-white/20 text-white border border-white/10">
              <div className={`w-2 h-2 rounded-full ${
                !traffic || traffic.congestion === 'low' ? 'bg-green-400' :
                traffic.congestion === 'moderate' ? 'bg-yellow-400' : 'bg-red-400'
              }`} />
              <span className="text-white/90">
                {!traffic ? 'Lancar' :
                 traffic.congestion === 'low' ? 'Lancar' :
                 traffic.congestion === 'moderate' ? 'Padat' : 'Macet'}
              </span>
            </div>
          )}

          {/* Status Badge */}
          {statusConfig && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-lg ${statusConfig.bg} ${statusConfig.textColor} border border-white/10`}>
              {statusConfig.label}
            </div>
          )}

          {/* More Menu */}
          <div className="relative">
            <button
              onClick={onToggleMoreMenu}
              className="w-10 h-10 bg-black/50 backdrop-blur-lg rounded-full flex items-center justify-center border border-white/10"
            >
              <MoreVertical className="w-5 h-5 text-white" />
            </button>

            <AnimatePresence>
              {showMoreMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-12 right-0 w-48 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50"
                >
                  <button
                    onClick={onReportIncident}
                    className="w-full px-4 py-3 text-left text-sm text-red-600 dark:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                  >
                    <AlertCircle className="w-4 h-4" />
                    Laporkan Insiden
                  </button>
                  <button
                    onClick={onCallRecipient}
                    className="w-full px-4 py-3 text-left text-sm text-green-600 dark:text-green-400 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    Hubungi Penerima
                  </button>
                  <button
                    onClick={onTakePhoto}
                    className="w-full px-4 py-3 text-left text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    Ambil Foto
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}