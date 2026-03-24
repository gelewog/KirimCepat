'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { motion } from 'framer-motion'
import { 
  Trophy,
  Star,
  Medal,
  Crown,
  Flame,
  Zap,
  Clock,
  Package,
  Truck,
  DollarSign,
  Award,
  ArrowRight,
  CheckCircle,
  Gift,
  Sparkles,
  Shield,
  Gem,
  Rocket,
  Moon
} from 'lucide-react'

// Default achievements (fallback when no database data)
const defaultAchievements = [
  {
    id: 'FIRST_DELIVERY',
    title: 'Delivery Pertama',
    description: 'Selesaikan pengiriman pertama Anda',
    icon: Package,
    progress: 0,
    target: 1,
    reward: 10000,
    completed: false,
    tier: 'bronze' as const,
    category: 'delivery'
  },
  {
    id: 'DELIVERY_10',
    title: 'Pengantar Handal',
    description: 'Selesaikan 10 pengiriman',
    icon: Truck,
    progress: 0,
    target: 10,
    reward: 50000,
    completed: false,
    tier: 'silver' as const,
    category: 'delivery'
  },
  {
    id: 'DELIVERY_50',
    title: 'Kurir Profesional',
    description: 'Selesaikan 50 pengiriman',
    icon: Trophy,
    progress: 0,
    target: 50,
    reward: 150000,
    completed: false,
    tier: 'gold' as const,
    category: 'delivery'
  },
  {
    id: 'DELIVERY_100',
    title: 'Master Kurir',
    description: 'Selesaikan 100 pengiriman',
    icon: Crown,
    progress: 0,
    target: 100,
    reward: 300000,
    completed: false,
    tier: 'platinum' as const,
    category: 'delivery'
  },
  {
    id: 'DELIVERY_500',
    title: 'Legendary Courier',
    description: 'Selesaikan 500 pengiriman',
    icon: Star,
    progress: 0,
    target: 500,
    reward: 1000000,
    completed: false,
    tier: 'diamond' as const,
    category: 'delivery'
  },
  {
    id: 'SPEED_DEMON',
    title: 'Speed Demon',
    description: 'Selesaikan 10 pengiriman di bawah estimasi',
    icon: Flame,
    progress: 0,
    target: 10,
    reward: 25000,
    completed: false,
    tier: 'silver' as const,
    category: 'delivery'
  },
  {
    id: 'FIVE_STARS',
    title: 'Bintang 5',
    description: 'Dapatkan rating 5 bintang 20 kali',
    icon: Star,
    progress: 0,
    target: 20,
    reward: 75000,
    completed: false,
    tier: 'gold' as const,
    category: 'rating'
  },
  {
    id: 'NO_COMPLAINTS',
    title: 'Tanpa Keluhan',
    description: 'Selesaikan 30 pengiriman tanpa masalah',
    icon: Shield,
    progress: 0,
    target: 30,
    reward: 50000,
    completed: false,
    tier: 'gold' as const,
    category: 'delivery'
  },
  {
    id: 'EARLY_BIRD',
    title: 'Early Bird',
    description: 'Terima 20 job di bawah 5 menit setelah posted',
    icon: Clock,
    progress: 0,
    target: 20,
    reward: 40000,
    completed: false,
    tier: 'silver' as const,
    category: 'activity'
  },
  {
    id: 'NIGHT_OWL',
    title: 'Night Owl',
    description: 'Selesaikan 10 pengiriman malam hari',
    icon: Moon,
    progress: 0,
    target: 10,
    reward: 30000,
    completed: false,
    tier: 'silver' as const,
    category: 'delivery'
  },
  {
    id: 'PERFECT_WEEK',
    title: 'Minggu Sempurna',
    description: 'Selesaikan 50 pengiriman dalam satu minggu',
    icon: Trophy,
    progress: 0,
    target: 50,
    reward: 100000,
    completed: false,
    tier: 'gold' as const,
    category: 'delivery'
  },
  {
    id: 'STREAK_7',
    title: '7 Hari Beruntun',
    description: 'Terima minimal 1 job setiap hari selama 7 hari',
    icon: Flame,
    progress: 0,
    target: 7,
    reward: 60000,
    completed: false,
    tier: 'silver' as const,
    category: 'activity'
  },
  {
    id: 'STREAK_30',
    title: '30 Hari Beruntun',
    description: 'Terima minimal 1 job setiap hari selama 30 hari',
    icon: Zap,
    progress: 0,
    target: 30,
    reward: 250000,
    completed: false,
    tier: 'diamond' as const,
    category: 'activity'
  }
]

// Get tier based on achievement type
const getTier = (type: string): 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond' => {
  const tierMap: Record<string, 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'> = {
    'FIRST_DELIVERY': 'bronze',
    'DELIVERY_10': 'silver',
    'DELIVERY_50': 'gold',
    'DELIVERY_100': 'platinum',
    'DELIVERY_500': 'diamond',
    'SPEED_DEMON': 'silver',
    'FIVE_STARS': 'gold',
    'NO_COMPLAINTS': 'gold',
    'EARLY_BIRD': 'silver',
    'NIGHT_OWL': 'silver',
    'PERFECT_WEEK': 'gold',
    'STREAK_7': 'silver',
    'STREAK_30': 'diamond'
  }
  return tierMap[type] || 'bronze'
}

// Map achievement types to icons
const getAchievementIcon = (type: string, defaultIcon: any) => {
  const iconMap: Record<string, any> = {
    'FIRST_DELIVERY': Package,
    'DELIVERY_10': Truck,
    'DELIVERY_50': Trophy,
    'DELIVERY_100': Crown,
    'DELIVERY_500': Star,
    'SPEED_DEMON': Flame,
    'FIVE_STARS': Star,
    'NO_COMPLAINTS': Shield,
    'EARLY_BIRD': Clock,
    'NIGHT_OWL': Moon,
    'PERFECT_WEEK': Trophy,
    'STREAK_7': Flame,
    'STREAK_30': Zap
  }
  return iconMap[type] || defaultIcon
}

const tierColors = {
  bronze: {
    bg: 'bg-amber-100 dark:bg-amber-900/20',
    border: 'border-amber-300 dark:border-amber-700',
    text: 'text-amber-600 dark:text-amber-400',
    gradient: 'from-amber-500 to-amber-600',
    icon: Medal
  },
  silver: {
    bg: 'bg-gray-100 dark:bg-gray-800',
    border: 'border-gray-300 dark:border-gray-600',
    text: 'text-gray-600 dark:text-gray-300',
    gradient: 'from-gray-400 to-gray-500',
    icon: Award
  },
  gold: {
    bg: 'bg-yellow-100 dark:bg-yellow-900/20',
    border: 'border-yellow-300 dark:border-yellow-700',
    text: 'text-yellow-600 dark:text-yellow-400',
    gradient: 'from-yellow-500 to-amber-500',
    icon: Trophy
  },
  platinum: {
    bg: 'bg-purple-100 dark:bg-purple-900/20',
    border: 'border-purple-300 dark:border-purple-700',
    text: 'text-purple-600 dark:text-purple-400',
    gradient: 'from-purple-500 to-indigo-500',
    icon: Crown
  },
  diamond: {
    bg: 'bg-cyan-100 dark:bg-cyan-900/20',
    border: 'border-cyan-300 dark:border-cyan-700',
    text: 'text-cyan-600 dark:text-cyan-400',
    gradient: 'from-cyan-500 to-blue-500',
    icon: Gem
  }
}

interface Achievement {
  id: string
  title: string
  description: string
  icon: any
  progress: number
  target: number
  reward: number
  completed: boolean
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'
  category: string
}

export default function AchievementsPage() {
  const router = useRouter()
  const { status } = useSession()
  const [filter, setFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [achievementsData, setAchievementsData] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalAchievements: 0,
    completed: 0,
    totalEarnings: 0,
    inProgress: 0,
    avgRating: 0
  })

  useEffect(() => {
    if (status === 'authenticated') {
      fetchAchievements()
    } else if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  const fetchAchievements = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/courier/achievements')
      const data = await response.json()
      
      if (response.ok) {
        setAchievementsData(data.achievements || [])
        setStats({
          totalAchievements: data.achievements?.length || defaultAchievements.length,
          completed: data.stats?.completedCount || 0,
          totalEarnings: data.stats?.totalRewards || 0,
          inProgress: data.stats?.inProgressCount || 0,
          avgRating: 0
        })
      } else {
        setAchievementsData([])
      }
    } catch (err) {
      console.error('Error fetching achievements:', err)
      setAchievementsData([])
    } finally {
      setLoading(false)
    }
  }

  // Merge default achievements with real data
  const allAchievements: Achievement[] = defaultAchievements.map(defaultAch => {
    const realAch = achievementsData.find((a: any) => a.achievementType === defaultAch.id)
    if (realAch) {
      return {
        ...defaultAch,
        progress: realAch.progress || 0,
        target: realAch.target || defaultAch.target,
        reward: realAch.reward || defaultAch.reward,
        completed: realAch.isCompleted || false,
        tier: getTier(realAch.achievementType || defaultAch.id),
        icon: getAchievementIcon(realAch.achievementType || defaultAch.id, defaultAch.icon)
      }
    }
    return defaultAch
  })

  const filteredAchievements = allAchievements.filter(a => {
    if (filter === 'all') return true
    if (filter === 'completed') return a.completed
    if (filter === 'in-progress') return !a.completed
    return a.tier === filter
  })

  const completedCount = achievementsData.filter((a: any) => a.isCompleted).length || allAchievements.filter(a => a.completed).length
  const totalProgress = allAchievements.length > 0 ? Math.round(
    allAchievements.reduce((acc, a) => acc + (a.progress / a.target * 100), 0) / allAchievements.length
  ) : 0

  const getTierProgress = (achievement: Achievement) => {
    return Math.min((achievement.progress / achievement.target) * 100, 100)
  }

  const formatProgress = (achievement: Achievement) => {
    if (achievement.category === 'earnings') {
      return `Rp ${achievement.progress.toLocaleString()} / Rp ${achievement.target.toLocaleString()}`
    }
    return `${achievement.progress} / ${achievement.target}`
  }

  if (loading) {
    return (
      <div className="p-4">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
          <div className="grid grid-cols-3 gap-4">
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
            <div className="h-20 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
          </div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
        >
          <ArrowRight className="w-5 h-5 rotate-180 text-gray-600 dark:text-gray-300" />
        </button>
        <h1 className="text-xl font-bold text-gray-900 dark:text-white">Prestasi & Lencana</h1>
      </div>

      {/* Overall Progress Card */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-400 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white/80 text-sm">Prestasi Selesai</p>
            <p className="text-3xl font-bold">{completedCount} / {allAchievements.length}</p>
          </div>
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <Trophy className="w-8 h-8" />
          </div>
        </div>
        <div className="h-2 bg-white/20 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${allAchievements.length > 0 ? (completedCount / allAchievements.length) * 100 : 0}%` }}
            className="h-full bg-white rounded-full"
          />
        </div>
        <p className="text-white/80 text-sm mt-2">{totalProgress}% overall progress</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 text-center">
          <Flame className="w-6 h-6 text-orange-500 mx-auto mb-2" />
          <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.inProgress}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Sedang Berlangsung</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 text-center">
          <DollarSign className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.totalEarnings > 0 ? (stats.totalEarnings / 1000000).toFixed(1) + 'JT' : '0'}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Total Reward</p>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 text-center">
          <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
          <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.completed}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">Selesai</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {['all', 'completed', 'in-progress', 'bronze', 'silver', 'gold', 'platinum', 'diamond'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all capitalize ${
              filter === f
                ? 'bg-blue-500 text-white shadow-lg'
                : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700'
            }`}
          >
            {f.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Achievements List */}
      <div className="space-y-3">
        {filteredAchievements.map((achievement, index) => {
          const tier = tierColors[achievement.tier]
          const progressPercent = getTierProgress(achievement)
          
          return (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`bg-white dark:bg-slate-800 rounded-2xl p-4 border-2 ${
                achievement.completed 
                  ? tier.border
                  : 'border-gray-100 dark:border-gray-700'
              }`}
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={`w-14 h-14 ${tier.bg} rounded-2xl flex items-center justify-center flex-shrink-0`}>
                  {achievement.completed ? (
                    <CheckCircle className={`w-7 h-7 ${tier.text}`} />
                  ) : (
                    <achievement.icon className={`w-7 h-7 ${tier.text}`} />
                  )}
                </div>
                
                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{achievement.title}</h3>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${tier.bg} ${tier.text} capitalize`}>
                          {achievement.tier}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{achievement.description}</p>
                    </div>
                  </div>
                  
                  {/* Progress */}
                  {!achievement.completed && (
                    <div className="mt-3">
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-gray-500 dark:text-gray-400">Progress</span>
                        <span className="font-medium text-gray-700 dark:text-gray-300">{formatProgress(achievement)}</span>
                      </div>
                      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercent}%` }}
                          className={`h-full bg-gradient-to-r ${tier.gradient}`}
                        />
                      </div>
                    </div>
                  )}
                  
                  {/* Reward */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-1 text-sm">
                      <Gift className="w-4 h-4 text-green-500" />
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        +Rp {achievement.reward.toLocaleString()}
                      </span>
                    </div>
                    {achievement.completed && (
                      <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Completed
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredAchievements.length === 0 && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 text-center border border-gray-100 dark:border-gray-700">
          <Trophy className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400">Tidak ada achievement</p>
        </div>
      )}

      {/* Upcoming Achievements Teaser */}
      <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl p-6 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Sparkles className="w-6 h-6" />
          <h3 className="font-semibold text-lg">Achievements Baru Soon!</h3>
        </div>
        <p className="text-white/80 text-sm mb-4">
          Kami sedang menyiapkan achievement menarik lainnya. Stay tuned!
        </p>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Rocket className="w-4 h-4" />
          </div>
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Gem className="w-4 h-4" />
          </div>
          <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
            <Crown className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  )
}
