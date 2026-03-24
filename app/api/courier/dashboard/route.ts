import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
      include: {
        profile: true,
        settings: true
      }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 })
    }

    // Get current date for calculations
    const now = new Date()
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)

    // Get deliveries assigned to this courier
    const allDeliveries = await prisma.delivery.findMany({
      where: { courierId: courier.id }
    })

    // Calculate stats using actual database status values
    // Database uses: 'MENUNGGU' | 'DITUGASKAN' | 'DIAMBIL' | 'DALAM_PERJALANAN' | 'TERKIRIM' | 'GAGAL'
    const totalJobs = allDeliveries.length
    const activeJobs = allDeliveries.filter(d => 
      ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN'].includes(d.status)
    ).length
    const completedJobs = allDeliveries.filter(d => d.status === 'TERKIRIM').length
    const failedJobs = allDeliveries.filter(d => d.status === 'GAGAL').length

    // Today's deliveries
    const todayDeliveries = allDeliveries.filter(d => 
      new Date(d.createdAt) >= todayStart
    )
    const deliveriesToday = todayDeliveries.length

    // Calculate earnings
    const allEarnings = await prisma.earning.findMany({
      where: { courierId: courier.id }
    })

    const todayEarnings = allEarnings
      .filter(e => new Date(e.createdAt) >= todayStart)
      .reduce((sum, e) => sum + e.amount, 0)

    const weekEarnings = allEarnings
      .filter(e => new Date(e.createdAt) >= weekStart)
      .reduce((sum, e) => sum + e.amount, 0)

    const monthEarnings = allEarnings
      .filter(e => new Date(e.createdAt) >= monthStart)
      .reduce((sum, e) => sum + e.amount, 0)

    // Get average rating
    const ratings = await prisma.courierRating.findMany({
      where: { courierId: courier.id }
    })

    const averageRating = ratings.length > 0
      ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
      : 0

    // Get achievements
    const achievements = await prisma.courierAchievement.findMany({
      where: { courierId: courier.id },
      orderBy: { createdAt: 'desc' }
    })

    // Calculate streak (consecutive days with completed deliveries)
    let streak = 0
    const sortedDeliveries = allDeliveries
      .filter(d => d.status === 'TERKIRIM')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    
    if (sortedDeliveries.length > 0) {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      
      let checkDate = new Date(today)
      let hasDeliveryOnDate = sortedDeliveries.some(d => {
        const deliveryDate = new Date(d.createdAt)
        deliveryDate.setHours(0, 0, 0, 0)
        return deliveryDate.getTime() === checkDate.getTime()
      })
      
      // If no delivery today, check from yesterday
      if (!hasDeliveryOnDate) {
        checkDate.setDate(checkDate.getDate() - 1)
        hasDeliveryOnDate = sortedDeliveries.some(d => {
          const deliveryDate = new Date(d.createdAt)
          deliveryDate.setHours(0, 0, 0, 0)
          return deliveryDate.getTime() === checkDate.getTime()
        })
      }
      
      if (hasDeliveryOnDate) {
        streak = 1
        while (true) {
          checkDate.setDate(checkDate.getDate() - 1)
          const hasDelivery = sortedDeliveries.some(d => {
            const deliveryDate = new Date(d.createdAt)
            deliveryDate.setHours(0, 0, 0, 0)
            return deliveryDate.getTime() === checkDate.getTime()
          })
          if (hasDelivery) {
            streak++
          } else {
            break
          }
        }
      }
    }

    return NextResponse.json({
      courier: {
        id: courier.id,
        name: session.user.name,
        phone: courier.phone,
        isVerified: courier.isVerified,
        vehicleType: courier.vehicleType,
        licensePlate: courier.licensePlate
      },
      stats: {
        totalJobs,
        activeJobs,
        completedJobs,
        failedJobs,
        deliveriesToday,
        streak,
        earnings: {
          today: todayEarnings,
          week: weekEarnings,
          month: monthEarnings
        },
        rating: Math.round(averageRating * 10) / 10
      },
      achievements: achievements.map(a => ({
        id: a.id,
        title: a.title,
        description: a.description,
        progress: a.progress,
        target: a.target,
        reward: a.reward,
        isCompleted: a.isCompleted,
        completedAt: a.completedAt
      }))
    })
  } catch (error) {
    console.error('Get courier dashboard error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
