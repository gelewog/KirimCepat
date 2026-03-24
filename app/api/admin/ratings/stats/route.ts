import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get overall rating stats
    const [
      totalRatings,
      averageRating,
      ratingDistribution,
      recentRatings,
    ] = await Promise.all([
      // Total ratings count
      prisma.courierRating.count(),
      
      // Average rating
      prisma.courierRating.aggregate({
        _avg: { rating: true }
      }),
      
      // Rating distribution (1-5 stars)
      prisma.courierRating.groupBy({
        by: ['rating'],
        _count: { id: true }
      }),
      
      // Recent ratings (last 10)
      prisma.courierRating.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          courier: {
            include: {
              user: {
                select: { name: true }
              }
            }
          },
          delivery: {
            select: {
              trackingCode: true,
              senderName: true,
              receiverName: true
            }
          }
        }
      }),
    ])

    // Format distribution as array 1-5
    const distribution = [1, 2, 3, 4, 5].map(star => {
      const found = ratingDistribution.find(r => r.rating === star)
      return {
        rating: star,
        count: found?._count.id || 0,
        percentage: totalRatings > 0 
          ? ((found?._count.id || 0) / totalRatings) * 100 
          : 0
      }
    })

    // Calculate satisfaction rate (4-5 stars)
    const goodRatings = distribution
      .filter(d => d.rating >= 4)
      .reduce((sum, d) => sum + d.count, 0)
    const satisfactionRate = totalRatings > 0 
      ? (goodRatings / totalRatings) * 100 
      : 0

    // Get top rated couriers
    const topRatedCouriers = await prisma.courierRating.groupBy({
      by: ['courierId'],
      _avg: { rating: true },
      _count: { id: true },
      orderBy: { _avg: { rating: 'desc' } },
      take: 5
    })

    // Get courier details for top rated
    const topCourierIds = topRatedCouriers.map(c => c.courierId)
    const topCouriersData = await prisma.courier.findMany({
      where: { id: { in: topCourierIds } },
      include: {
        user: {
          select: { name: true }
        }
      }
    })

    const topCouriers = topRatedCouriers.map(c => {
      const courier = topCouriersData.find(cc => cc.id === c.courierId)
      return {
        courierId: c.courierId,
        courierName: courier?.user.name || 'Unknown',
        averageRating: c._avg.rating || 0,
        totalRatings: c._count.id
      }
    })

    return NextResponse.json({
      overview: {
        totalRatings,
        averageRating: averageRating._avg.rating || 0,
        satisfactionRate,
        distribution,
      },
      recentRatings: recentRatings.map(r => ({
        id: r.id,
        rating: r.rating,
        note: r.note,
        createdAt: r.createdAt,
        courierName: r.courier.user.name,
        delivery: {
          trackingCode: r.delivery.trackingCode,
          senderName: r.delivery.senderName,
          receiverName: r.delivery.receiverName
        }
      })),
      topCouriers
    })
  } catch (error) {
    console.error('Get ratings stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
