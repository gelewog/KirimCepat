'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import NextLink from 'next/link'
import { 
  FileText, 
  Check, 
  Clock, 
  Eye, 
  Folder, 
  Tag,
  Plus,
  Settings,
  BarChart3,
  TrendingUp,
  Calendar,
  type Icon as LucideIcon
} from 'lucide-react'
import * as Progress from '@radix-ui/react-progress'
import { Toaster, toast } from 'react-hot-toast'

// Types
interface BlogStats {
  total: number
  published: number
  draft: number
  archived: number
  views: number
  likes: number
  comments: number
  categories: number
  tags: number
  avgReadTime: number
  avgSeoScore: number
  topCategories: Array<{ name: string; count: number; color: string }>
  viewsByDay: Array<{ date: string; count: number }>
  trends: {
    total: { value: number; positive: boolean }
    published: { value: number; positive: boolean }
    draft: { value: number; positive: boolean }
    views: { value: number; positive: boolean }
  }
}

// Stats Card Component
interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color: string
  bgColor: string
  trend?: { value: number; positive: boolean }
}

function StatsCard({ title, value, icon: Icon, color, bgColor, trend }: StatsCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 10px 40px -10px rgba(0,0,0,0.1)' }}
      className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 transition-all"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
          <p className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">{value}</p>
          {trend && (
            <div className={`flex items-center gap-1 mt-3 text-sm ${trend.positive ? 'text-green-500' : 'text-red-500'}`}>
              <TrendingUp className={`w-4 h-4 ${!trend.positive ? 'rotate-180' : ''}`} />
              <span className="font-medium">{trend.value}%</span>
              <span className="text-gray-400">dari bulan lalu</span>
            </div>
          )}
        </div>
        <div className={`p-4 rounded-xl ${bgColor}`}>
          <Icon className={`w-7 h-7 ${color}`} />
        </div>
      </div>
    </motion.div>
  )
}

// Progress Bar Component
function ProgressCard({ 
  title, 
  value, 
  max = 100, 
  color = 'bg-indigo-500' 
}: { 
  title: string
  value: number
  max?: number
  color?: string
}) {
  const percentage = Math.min((value / max) * 100, 100)
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-gray-600 dark:text-gray-400">{title}</span>
        <span className="font-semibold text-gray-900 dark:text-white">{value}{typeof max === 'number' && max > 100 ? '' : '%'}</span>
      </div>
      <Progress.Root 
        value={percentage} 
        className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"
      >
        <Progress.Indicator
          className={`h-full ${color} transition-all duration-500 ease-out`}
          style={{ width: `${percentage}%` }}
        />
      </Progress.Root>
    </div>
  )
}

// Quick Action Button
function QuickActionButton({ 
  href, 
  icon: Icon, 
  label, 
  description,
  color 
}: { 
  href: string
  icon: LucideIcon
  label: string
  description: string
  color: string
}) {
  return (
    <NextLink href={href}>
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        whileTap={{ scale: 0.98 }}
        className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-all cursor-pointer group"
      >
        <div className="flex items-start gap-4">
          <div className={`p-3 rounded-xl ${color} group-hover:scale-110 transition-transform`}>
            <Icon className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {label}
            </h3>
            <p className="text-sm text-gray-500 mt-1">{description}</p>
          </div>
        </div>
      </motion.div>
    </NextLink>
  )
}

// Views Chart Component
function ViewsChart({ data }: { data: Array<{ date: string; count: number }> }) {
  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400">
        <Calendar className="w-5 h-5 mr-2" />
        <span>Tidak ada data</span>
      </div>
    )
  }

  const maxCount = Math.max(...data.map(d => d.count), 1)
  const height = 120
  const barWidth = 32
  const gap = 8

  // Format date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })
  }

  return (
    <div className="flex items-end justify-between h-32 gap-2">
      {data.map((item, index) => (
        <div key={index} className="flex flex-col items-center flex-1">
          <div className="relative w-full flex items-end justify-center" style={{ height }}>
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: `${(item.count / maxCount) * height}px` }}
              transition={{ duration: 0.5, delay: index * 0.05 }}
              className="w-full max-w-[40px] bg-gradient-to-t from-indigo-500 to-purple-500 rounded-t-md"
              style={{
                minHeight: item.count > 0 ? '8px' : '2px'
              }}
            />
            {item.count > 0 && (
              <span className="absolute -top-5 text-xs font-medium text-gray-600 dark:text-gray-400">
                {item.count}
              </span>
            )}
          </div>
          <span className="text-[10px] text-gray-400 mt-2 text-center">
            {formatDate(item.date)}
          </span>
        </div>
      ))}
    </div>
  )
}

// Main Dashboard Component
export default function BlogDashboardPage() {
  const router = useRouter()
  const [stats, setStats] = useState<BlogStats>({
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
    views: 0,
    likes: 0,
    comments: 0,
    categories: 0,
    tags: 0,
    avgReadTime: 0,
    avgSeoScore: 0,
    topCategories: [],
    viewsByDay: [],
    trends: {
      total: { value: 0, positive: true },
      published: { value: 0, positive: true },
      draft: { value: 0, positive: true },
      views: { value: 0, positive: true }
    }
  })
  const [loading, setLoading] = useState(true)

  // Fetch stats from API
  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/blog?limit=1')
      const data = await res.json()
      
      if (data.success) {
        setStats({
          ...data.stats,
          trends: data.stats.trends || {
            total: { value: 0, positive: true },
            published: { value: 0, positive: true },
            draft: { value: 0, positive: true },
            views: { value: 0, positive: true }
          }
        })
      }
    } catch (error) {
      console.error('Error fetching stats:', error)
      toast.error('Gagal memuat data statistik')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStats()
  }, [fetchStats])

  // Calculate max category count for progress bars
  const maxCategoryCount = stats.topCategories.length > 0 
    ? Math.max(...stats.topCategories.map(c => c.count))
    : 1

  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 p-6"
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Dashboard Blog
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Ringkasan statistik dan performa konten blog Anda
            </p>
          </div>
        </div>

        {/* Stats Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatsCard
            title="Total Artikel"
            value={stats.total}
            icon={FileText}
            color="text-blue-500"
            bgColor="bg-blue-500/10"
            trend={stats.trends?.total}
          />
          <StatsCard
            title="Published"
            value={stats.published}
            icon={Check}
            color="text-green-500"
            bgColor="bg-green-500/10"
            trend={stats.trends?.published}
          />
          <StatsCard
            title="Draft"
            value={stats.draft}
            icon={Clock}
            color="text-yellow-500"
            bgColor="bg-yellow-500/10"
            trend={stats.trends?.draft}
          />
          <StatsCard
            title="Total Views"
            value={(stats.views ?? 0).toLocaleString()}
            icon={Eye}
            color="text-purple-500"
            bgColor="bg-purple-500/10"
            trend={stats.trends?.views}
          />
          <StatsCard
            title="Kategori"
            value={stats.categories}
            icon={Folder}
            color="text-orange-500"
            bgColor="bg-orange-500/10"
          />
          <StatsCard
            title="Tag"
            value={stats.tags}
            icon={Tag}
            color="text-pink-500"
            bgColor="bg-pink-500/10"
          />
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Categories */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-indigo-500/10 rounded-lg">
                <BarChart3 className="w-5 h-5 text-indigo-500" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Top Kategori
              </h2>
            </div>
            
            <div className="space-y-4">
              {loading ? (
                // Loading skeletons
                Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="flex justify-between mb-1">
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                      <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-12"></div>
                    </div>
                    <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  </div>
                ))
              ) : stats.topCategories && stats.topCategories.length > 0 ? (
                stats.topCategories.map((category, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                        <span 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </span>
                      <span className="text-gray-500">{category.count} artikel</span>
                    </div>
                    <Progress.Root className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(category.count / maxCategoryCount) * 100}%` }}
                        transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: category.color }}
                      />
                    </Progress.Root>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <Folder className="w-12 h-12 mx-auto mb-2 opacity-50" />
                  <p>Belum ada kategori</p>
                </div>
              )}
            </div>
          </motion.div>

          {/* Views Trend Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-purple-500/10 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-500" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Tren Artikel (7 Hari Terakhir)
              </h2>
            </div>
            <ViewsChart data={stats.viewsByDay || []} />
          </motion.div>
        </div>

        {/* Performance Metrics */}
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-700"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-500" />
              </div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Performa Konten
              </h2>
            </div>
            
            <div className="space-y-6">
              {/* SEO Score */}
              <ProgressCard
                title="Rata-rata Skor SEO"
                value={stats.avgSeoScore}
                color={stats.avgSeoScore >= 70 ? 'bg-green-500' : stats.avgSeoScore >= 50 ? 'bg-yellow-500' : 'bg-red-500'}
              />

              {/* Read Time */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-blue-500" />
                  <span className="text-gray-600 dark:text-gray-400">Rata-rata Waktu Baca</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.avgReadTime}
                  <span className="text-sm font-normal text-gray-500 ml-1">menit</span>
                </span>
              </div>

              {/* Total Views */}
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <Eye className="w-5 h-5 text-purple-500" />
                  <span className="text-gray-600 dark:text-gray-400">Total Views</span>
                </div>
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {(stats.views ?? 0).toLocaleString()}
                </span>
              </div>

              {/* Total Likes & Comments */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-pink-500">{stats.likes?.toLocaleString() || 0}</div>
                  <div className="text-sm text-gray-500">Total Likes</div>
                </div>
                <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-center">
                  <div className="text-2xl font-bold text-blue-500">{stats.comments?.toLocaleString() || 0}</div>
                  <div className="text-sm text-gray-500">Total Komentar</div>
                </div>
              </div>
            </div>
          </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg">
              <Plus className="w-5 h-5 text-purple-500" />
            </div>
            Aksi Cepat
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionButton
              href="/admin/blog/create"
              icon={Plus}
              label="Buat Artikel Baru"
              description="Tulis artikel baru"
              color="bg-gradient-to-br from-indigo-500 to-purple-600"
            />
            <QuickActionButton
              href="/admin/blog/article"
              icon={FileText}
              label="Kelola Artikel"
              description="Lihat & edit semua artikel"
              color="bg-gradient-to-br from-blue-500 to-cyan-600"
            />
            <QuickActionButton
              href="/admin/blog/category"
              icon={Folder}
              label="Kelola Kategori"
              description="Atur kategori artikel"
              color="bg-gradient-to-br from-orange-500 to-amber-600"
            />
            <QuickActionButton
              href="/admin/blog/tag"
              icon={Tag}
              label="Kelola Tag"
              description="Atur tag artikel"
              color="bg-gradient-to-br from-pink-500 to-rose-600"
            />
          </div>
        </motion.div>
      </motion.div>
    </>
  )
}
