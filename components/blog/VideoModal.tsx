'use client'

import { motion, AnimatePresence } from 'framer-motion'

interface VideoModalProps {
  show: boolean
  title: string
  onClose: () => void
}

export default function VideoModal({ show, title, onClose }: VideoModalProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            className="bg-slate-800 rounded-2xl border border-white/10 w-full max-w-4xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-video bg-gradient-to-r from-blue-500/20 to-cyan-400/20 flex items-center justify-center">
              <span className="text-9xl">📺</span>
            </div>
            <div className="p-6">
              <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
              <p className="text-slate-400 mb-4">
                Video tutorial ini akan membantu Anda memahami konsep dan praktik terbaik.
              </p>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-400 text-white rounded-lg hover:shadow-lg transition-all"
              >
                Tutup
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
