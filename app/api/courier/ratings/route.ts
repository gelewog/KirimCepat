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

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'ALL'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 })
    }

    // Calculate date filter
    const now = new Date()
    let dateFilter = {}
    
    switch (period) {
      case 'WEEK':
        dateFilter = {
          createdAt: {
            gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
          }
        }
        break
      case 'MONTH':
        dateFilter = {
          createdAt: {
            gte: new Date(now.getFullYear(), now.getMonth(), 1)
          }
        }
        break
      case 'YEAR':
        dateFilter = {
          createdAt: {
            gte: new Date(now.getFullYear(), 0, 1)
          }
        }
        break
    }

    // Get total count
    const totalRatings = await prisma.courierRating.count({
      where: {
        courierId: courier.id,
        ...dateFilter
      }
    })

    // Get paginated ratings
    const ratings = await prisma.courierRating.findMany({
      where: {
        courierId: courier.id,
        ...dateFilter
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        delivery: {
          select: {
            id: true,
            trackingCode: true,
            receiverName: true,
            destinationAddress: true
          }
        }
      }
    })

    // Get rating statistics
    const allRatings = await prisma.courierRating.findMany({
      where: { courierId: courier.id },
      select: { rating: true }
    })

    const totalAllRatings = allRatings.length
    const averageRating = totalAllRatings > 0
      ? allRatings.reduce((sum, r) => sum + r.rating, 0) / totalAllRatings
      : 0

    // Calculate distribution (1-5 stars)
    const distribution = [1, 2, 3, 4, 5].map(star => {
      const count = allRatings.filter(r => r.rating === star).length
      return {
        star,
        count,
        percentage: totalAllRatings > 0 ? (count / totalAllRatings) * 100 : 0
      }
    })

    // Calculate satisfaction rate (4-5 stars)
    const goodRatings = distribution
      .filter(d => d.star >= 4)
      .reduce((sum, d) => sum + d.count, 0)
    const satisfactionRate = totalAllRatings > 0
      ? (goodRatings / totalAllRatings) * 100
      : 0

    // Calculate period stats
    const periodRatings = await prisma.courierRating.findMany({
      where: {
        courierId: courier.id,
        ...dateFilter
      },
      select: { rating: true }
    })

    const periodAvgRating = periodRatings.length > 0
      ? periodRatings.reduce((sum, r) => sum + r.rating, 0) / periodRatings.length
      : 0

    return NextResponse.json({
      stats: {
        totalRatings,
        averageRating: Math.round(averageRating * 10) / 10,
        satisfactionRate: Math.round(satisfactionRate),
        distribution,
        periodRating: periodAvgRating > 0 ? Math.round(periodAvgRating * 10) / 10 : 0,
        periodCount: periodRatings.length
      },
      ratings: ratings.map(r => ({
        id: r.id,
        rating: r.rating,
        note: r.note,
        createdAt: r.createdAt,
        delivery: r.delivery
      })),
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalRatings / limit),
        totalRatings
      }
    })
  } catch (error) {
    console.error('Get courier ratings error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
