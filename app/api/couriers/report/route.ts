import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { subDays, startOfMonth, endOfMonth, eachDayOfInterval, format } from 'date-fns'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = req.nextUrl.searchParams
    const courierId = searchParams.get('courierId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const includeDailyStats = searchParams.get('includeDailyStats') === 'true'
    const includeHistory = searchParams.get('includeHistory') === 'true'

    // Build date filter
    const dateFilter: Record<string, Date> = {}
    let hasDateFilter = false
    if (startDate) {
      dateFilter.gte = new Date(startDate)
      hasDateFilter = true
    }
    if (endDate) {
      dateFilter.lte = new Date(endDate)
      hasDateFilter = true
    }

    // If specific courier is requested
    if (courierId) {
      const courierIdNum = parseInt(courierId, 10)
      
      const deliveries = await prisma.delivery.findMany({
        where: {
          courierId: courierIdNum,
          createdAt: hasDateFilter ? dateFilter : undefined,
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      const completed = deliveries.filter(d => d.status === 'TERKIRIM').length
      const failed = deliveries.filter(d => d.status === 'GAGAL').length
      const inProgress = deliveries.filter(d => 
        ['DITUGASKAN', 'DITERIMA_KURIR', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN'].includes(d.status)
      ).length

      // Get courier with user
      const courier = await prisma.courier.findUnique({
        where: { id: courierIdNum },
        include: {
          user: true,
          profile: true
        }
      })

      // Get earnings for this courier
      const earnings = await prisma.earning.findMany({
        where: {
          courierId: courierIdNum,
          createdAt: hasDateFilter ? dateFilter : undefined,
        }
      })

      // Get ratings
      const ratings = await prisma.courierRating.findMany({
        where: {
          courierId: courierIdNum,
        }
      })

      const avgRating = ratings.length > 0 
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length 
        : 0

      // Calculate total revenue from earnings
      const totalRevenue = earnings.reduce((sum, e) => sum + e.amount, 0)

      // Calculate total distance
      const totalDistance = deliveries.reduce((sum, d) => sum + (d.distance || 0), 0)

      // Get performance history (monthly)
      let performanceHistory: Array<{month: string, completed: number, revenue: number, rating: number}> = []
      if (includeHistory) {
        const months = []
        for (let i = 5; i >= 0; i--) {
          const date = new Date()
          date.setMonth(date.getMonth() - i)
          months.push({
            start: startOfMonth(date),
            end: endOfMonth(date),
            label: format(date, 'yyyy-MM')
          })
        }

        performanceHistory = months.map(m => {
          const monthDeliveries = deliveries.filter(d => 
            d.createdAt >= m.start && d.createdAt <= m.end
          )
          const monthEarnings = earnings.filter(e => 
            e.createdAt >= m.start && e.createdAt <= m.end
          )
          return {
            month: m.label,
            completed: monthDeliveries.filter(d => d.status === 'TERKIRIM').length,
            revenue: monthEarnings.reduce((sum, e) => sum + e.amount, 0),
            rating: avgRating
          }
        })
      }

      return NextResponse.json({
        id: String(courierId),
        name: courier?.user?.name || '',
        email: courier?.user?.email || '',
        phone: courier?.phone || '',
        avatar: courier?.profile?.profilePhoto || null,
        vehicleType: courier?.vehicleType,
        vehicleNumber: courier?.licensePlate,
        isVerified: courier?.isVerified || false,
        joinDate: courier?.createdAt?.toISOString() || '',
        stats: {
          total: deliveries.length,
          completed,
          failed,
          inProgress,
          totalRevenue,
          averageRating: avgRating,
          onTimeRate: deliveries.length > 0 ? (completed / deliveries.length) * 100 : 0,
          totalDistance
        },
        dailyStats: includeDailyStats ? [] : undefined,
        performanceHistory,
        deliveries: deliveries.slice(0, 20).map(d => ({
          id: d.id,
          trackingCode: d.trackingCode,
          receiverName: d.receiverName,
          destinationAddress: d.destinationAddress,
          status: d.status,
          totalCost: totalRevenue,
          createdAt: d.createdAt.toISOString()
        }))
      })
    }

    // Get all couriers with their performance
    const couriers = await prisma.courier.findMany({
      include: {
        user: true,
        profile: true,
        deliveries: {
          where: hasDateFilter ? { createdAt: dateFilter } : undefined,
        }
      }
    })

    // Get all earnings for revenue calculation
    const allEarnings = await prisma.earning.findMany({
      where: hasDateFilter ? { createdAt: dateFilter } : undefined,
    })

    // Get all ratings
    const allRatings = await prisma.courierRating.findMany()

    const courierPerformance = await Promise.all(couriers.map(async (courier) => {
      const deliveries = courier.deliveries
      const completed = deliveries.filter(d => d.status === 'TERKIRIM').length
      const failed = deliveries.filter(d => d.status === 'GAGAL').length
      const inProgress = deliveries.filter(d => 
        ['DITUGASKAN', 'DITERIMA_KURIR', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN'].includes(d.status)
      ).length

      // Get earnings for this courier
      const courierEarnings = allEarnings.filter(e => e.courierId === courier.id)
      const courierTotalRevenue = courierEarnings.reduce((sum, e) => sum + e.amount, 0)

      // Get average rating
      const courierRatings = allRatings.filter(r => r.courierId === courier.id)
      const avgRating = courierRatings.length > 0
        ? courierRatings.reduce((sum, r) => sum + r.rating, 0) / courierRatings.length
        : 0

      // Calculate total distance
      const totalDistance = deliveries.reduce((sum, d) => sum + (d.distance || 0), 0)

      // Generate daily stats
      let dailyStats: Array<{date: string, completed: number, revenue: number}> = []
      if (includeDailyStats && deliveries.length > 0) {
        const start = startDate ? new Date(startDate) : subDays(new Date(), 30)
        const end = endDate ? new Date(endDate) : new Date()
        const days = eachDayOfInterval({ start, end })
        
        dailyStats = days.map(day => {
          const dayDeliveries = deliveries.filter(d => 
            format(d.createdAt, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
          )
          const dayEarnings = courierEarnings.filter(e => 
            format(e.createdAt, 'yyyy-MM-dd') === format(day, 'yyyy-MM-dd')
          )
          return {
            date: format(day, 'yyyy-MM-dd'),
            completed: dayDeliveries.filter(d => d.status === 'TERKIRIM').length,
            revenue: dayEarnings.reduce((sum, e) => sum + e.amount, 0)
          }
        }).filter(d => d.completed > 0 || d.revenue > 0)
      }

      return {
        id: String(courier.id),
        name: courier.user.name,
        avatar: courier.profile?.profilePhoto || null,
        email: courier.user.email,
        phone: courier.phone,
        vehicleType: courier.vehicleType,
        vehicleNumber: courier.licensePlate,
        isVerified: courier.isVerified,
        joinDate: courier.createdAt.toISOString(),
        stats: {
          total: deliveries.length,
          completed,
          failed,
          inProgress,
          totalRevenue: courierTotalRevenue,
          averageRating: avgRating,
          onTimeRate: deliveries.length > 0 ? (completed / deliveries.length) * 100 : 0,
          totalDistance
        },
        dailyStats
      }
    }))

    return NextResponse.json({ couriers: courierPerformance })

  } catch (error) {
    console.error('Error generating courier report:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
