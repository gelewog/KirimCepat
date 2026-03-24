'use client'

import { motion } from 'framer-motion'
import { Youtube, Play } from 'lucide-react'
import { Video } from './types'

interface VideoSectionProps {
  videos: Video[]
  loading?: boolean
  onVideoClick: (title: string) => void
}

export default function VideoSection({ videos, loading, onVideoClick }: VideoSectionProps) {
  if (loading) {
    return (
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-400 rounded-3xl blur-2xl opacity-20" />
            <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-12">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-400 rounded-xl">
                  <Youtube className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-white">Video Series</h2>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-video bg-slate-700/50 rounded-xl mb-3" />
                    <div className="h-5 bg-slate-700/50 rounded w-3/4 mb-2" />
                    <div className="h-4 bg-slate-700/50 rounded w-1/3" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    )
  }
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-400 rounded-3xl blur-2xl opacity-20" />
          <div className="relative bg-slate-800/40 backdrop-blur-xl rounded-3xl border border-white/10 p-12">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-400 rounded-xl">
                <Youtube className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Video Series</h2>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {videos.length > 0 ? (
                videos.map((video, index) => (
                  <motion.div
                    key={video.id || index}
                    whileHover={{ scale: 1.05 }}
                    className="group cursor-pointer"
                    onClick={() => onVideoClick(video.title)}
                  >
                    <div className="relative rounded-xl overflow-hidden mb-3">
                      <div className="aspect-video bg-gradient-to-r from-blue-500/20 to-cyan-400/20 flex items-center justify-center">
                        {video.thumbnailUrl ? (
                          <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-6xl">🎬</span>
                        )}
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-400 rounded-full flex items-center justify-center">
                          <Play className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 rounded text-xs text-white">
                        {Math.floor(video.duration / 60)}:{(video.duration % 60).toString().padStart(2, '0')}
                      </div>
                    </div>
                    <h3 className="text-white font-medium group-hover:text-cyan-400 transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-slate-400 text-sm">{video.views.toLocaleString()} views</p>
                  </motion.div>
                ))
              ) : (
                // Fallback sample videos
                [
                  {
                    title: 'Tips Packing untuk Pemula',
                    duration: '10 menit',
                    views: '1.2K',
                    thumbnail: '📦'
                  },
                  {
                    title: 'Optimasi Biaya Pengiriman',
                    duration: '15 menit',
                    views: '890',
                    thumbnail: '💰'
                  },
                  {
                    title: 'Cara Menggunakan API',
                    duration: '20 menit',
                    views: '560',
                    thumbnail: '💻'
                  }
                ].map((video, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ scale: 1.05 }}
                    className="group cursor-pointer"
                    onClick={() => onVideoClick(video.title)}
                  >
                    <div className="relative rounded-xl overflow-hidden mb-3">
                      <div className="aspect-video bg-gradient-to-r from-blue-500/20 to-cyan-400/20 flex items-center justify-center">
                        <span className="text-6xl">{video.thumbnail}</span>
                      </div>
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-400 rounded-full flex items-center justify-center">
                          <Play className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/60 rounded text-xs text-white">
                        {video.duration}
                      </div>
                    </div>
                    <h3 className="text-white font-medium group-hover:text-cyan-400 transition-colors">
                      {video.title}
                    </h3>
                    <p className="text-slate-400 text-sm">{video.views} views</p>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
