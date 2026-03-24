'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { 
  X, 
  Package, 
  User, 
  Phone, 
  CheckCircle2,
  AlertCircle,
  Route,
  MapPin,
  Share2,
  Camera,
  Phone as PhoneIcon
} from 'lucide-react'
import type { DeliveryData, TrafficInfo } from '@/hooks/types/courier-maps'

interface SidebarProps {
  isOpen: boolean
  activeTab: 'info' | 'route' | 'actions'
  job: DeliveryData | null
  progress: number
  remainingDistance: number
  remainingTime: number
  eta: string
  traffic: TrafficInfo | null
  onClose: () => void
  onSetActiveTab: (tab: 'info' | 'route' | 'actions') => void
  onCallReceiver: () => void
  onShareLocation: () => void
  onTakePhoto: () => void
  onReportIncident: () => void
}

export function Sidebar({
  isOpen,
  activeTab,
  job,
  progress,
  remainingDistance,
  remainingTime,
  eta,
  traffic,
  onClose,
  onSetActiveTab,
  onCallReceiver,
  onShareLocation,
  onTakePhoto,
  onReportIncident
}: SidebarProps) {
  if (!job) return null

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="absolute inset-0 bg-black/30 z-40"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <motion.div
        className="absolute top-0 left-0 h-full w-80 max-w-[85vw] bg-white dark:bg-slate-900 shadow-2xl z-50 flex flex-col"
        initial={{ x: '-100%' }}
        animate={{ x: isOpen ? 0 : '-100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Detail Pengiriman</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex-shrink-0 px-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex gap-4">
            {[
              { id: 'info', label: 'Informasi', icon: Package },
              { id: 'route', label: 'Rute', icon: Route },
              { id: 'actions', label: 'Aksi', icon: PhoneIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => onSetActiveTab(tab.id as any)}
                className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400'
                }`}
              >
                <tab.icon className="w-5 h-5 mx-auto mb-1" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content */}
        <div className="flex-1 p-4 overflow-y-auto">
          <AnimatePresence mode="wait">
            {activeTab === 'info' && (
              <motion.div
                key="info"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Progress */}
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600 dark:text-slate-400">Progress</span>
                    <span className="font-medium text-slate-900 dark:text-white">{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-blue-500 to-green-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Package Info */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-3">Detail Paket</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Tipe</span>
                      <span className="font-medium text-slate-900 dark:text-white">{job.itemType}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Berat</span>
                      <span className="font-medium text-slate-900 dark:text-white">{job.weight} kg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 dark:text-slate-400">Prioritas</span>
                      <span className="font-medium text-slate-900 dark:text-white capitalize">{job.priority || 'Normal'}</span>
                    </div>
                  </div>
                </div>

                {/* Pickup & Delivery */}
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-500/20 flex items-center justify-center flex-shrink-0">
                      <Package className="w-4 h-4 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Pickup</p>
                      <p className="font-medium text-slate-900 dark:text-white">{job.senderName}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{job.senderAddress}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Penerima</p>
                      <p className="font-medium text-slate-900 dark:text-white">{job.receiverName}</p>
                      <p className="text-sm text-slate-600 dark:text-slate-300">{job.destinationAddress}</p>
                      <button
                        onClick={onCallReceiver}
                        className="mt-2 text-blue-500 text-sm flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" />
                        {job.receiverPhone}
                      </button>
                    </div>
                  </div>
                </div>

                {job.notes && (
                  <div className="bg-yellow-50 dark:bg-yellow-500/10 rounded-xl p-3">
                    <p className="text-xs text-yellow-800 dark:text-yellow-200">Catatan:</p>
                    <p className="text-sm text-yellow-900 dark:text-yellow-100">{job.notes}</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'route' && (
              <motion.div
                key="route"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* Route Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Sisa Jarak</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">{remainingDistance.toFixed(1)} km</p>
                  </div>
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Sisa Waktu</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">{Math.round(remainingTime)} menit</p>
                  </div>
                </div>

                {/* Milestones */}
                <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4">
                  <h4 className="font-medium text-slate-900 dark:text-white mb-4">Progress Perjalanan</h4>
                  <div className="space-y-4">
                    {(() => {
                      const milestones = [
                        { label: 'Pickup', time: '08:30', completed: progress > 0 },
                        { label: 'Berangkat', time: '08:45', completed: progress > 10 },
                        { label: 'Setengah Perjalanan', time: '09:15', completed: progress > 50 },
                        { label: 'Mendekati Tujuan', time: '09:45', completed: progress > 80 },
                        { label: 'Selesai', time: eta || '10:00', completed: progress >= 100 }
                      ]
                      return milestones.map((milestone, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="relative">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                              milestone.completed
                                ? 'bg-green-100 dark:bg-green-500/20 text-green-600 dark:text-green-400'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-400'
                            }`}>
                              <CheckCircle2 className="w-3 h-3" />
                            </div>
                            {index < 4 && (
                              <div className={`absolute top-6 left-3 w-0.5 h-6 -translate-x-1/2 ${
                                milestones[index + 1]?.completed ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-700'
                              }`} />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className={`text-sm font-medium ${
                              milestone.completed ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                            }`}>
                              {milestone.label}
                            </p>
                            <p className="text-xs text-slate-500">{milestone.time}</p>
                          </div>
                        </div>
                      ))
                    })()}
                  </div>
                </div>

                {/* Traffic Update */}
                {traffic && traffic.incidents && (
                  <div className="bg-red-50 dark:bg-red-500/10 rounded-xl p-3">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-800 dark:text-red-200">Info Lalu Lintas</p>
                        <p className="text-xs text-red-700 dark:text-red-300">{traffic.incidents[0].description}</p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === 'actions' && (
              <motion.div
                key="actions"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-3"
              >
                <button
                  onClick={onCallReceiver}
                  className="w-full bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-300 p-4 rounded-xl flex items-center gap-3"
                >
                  <Phone className="w-5 h-5" />
                  <div className="flex-1 text-left">
                    <p className="font-medium">Telepon Penerima</p>
                    <p className="text-sm opacity-80">{job.receiverPhone}</p>
                  </div>
                </button>

                <button
                  onClick={onShareLocation}
                  className="w-full bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-300 p-4 rounded-xl flex items-center gap-3"
                >
                  <Share2 className="w-5 h-5" />
                  <div className="flex-1 text-left">
                    <p className="font-medium">Bagikan Lokasi</p>
                    <p className="text-sm opacity-80">Kirim update ke customer</p>
                  </div>
                </button>

                <button
                  onClick={onTakePhoto}
                  className="w-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 p-4 rounded-xl flex items-center gap-3"
                >
                  <Camera className="w-5 h-5" />
                  <div className="flex-1 text-left">
                    <p className="font-medium">Ambil Foto</p>
                    <p className="text-sm opacity-80">Dokumentasi pengiriman</p>
                  </div>
                </button>

                <button
                  onClick={onReportIncident}
                  className="w-full bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-300 p-4 rounded-xl flex items-center gap-3"
                >
                  <AlertCircle className="w-5 h-5" />
                  <div className="flex-1 text-left">
                    <p className="font-medium">Laporkan Insiden</p>
                    <p className="text-sm opacity-80">Kendala di perjalanan</p>
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  )
}