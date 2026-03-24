import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find customer by email (assuming email is unique for customer)
    const customer = await prisma.customer.findFirst({
      where: {
        email: session.user.email
      }
    })

    // Return default stats if customer not found (new user)
    if (!customer) {
      return NextResponse.json({
        points: 0,
        tier: 'Bronze',
        nextTier: 'Silver',
        pointsToNext: 500,
        totalDeliveries: 0,
        completedDeliveries: 0,
        activeDeliveries: 0,
        onTimeRate: 0,
        totalSpent: 0,
        memberSince: new Date().toISOString(),
        activeDays: 1,
        averageDeliveryTime: '-',
        rating: 5.0,
        recentDeliveries: [],
        busiestDay: '-',
        favoriteDestination: '-',
        isNewUser: true,
        message: 'Customer not found, using default values'
      })
    }

    // Get all deliveries for this customer (as sender)
    const deliveries = await prisma.delivery.findMany({
      where: {
        OR: [
          { customerId: customer.id },
          { userId: session.user.id }
        ]
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Calculate stats
    const totalDeliveries = deliveries.length
    const completedDeliveries = deliveries.filter(d => d.status === 'TERKIRIM').length
    const activeDeliveries = deliveries.filter(d => 
      ['MENUNGGU', 'DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN'].includes(d.status)
    ).length
    
    // Calculate points based on deliveries (10 points per delivery)
    const points = totalDeliveries * 10
    
    // Calculate tier based on points (use proper casing for frontend)
    let tier = 'Bronze'
    if (points >= 5000) tier = 'Platinum'
    else if (points >= 2000) tier = 'Gold'
    else if (points >= 500) tier = 'Silver'

    // Calculate next tier requirements
    let nextTier = 'Silver'
    let pointsToNext = 500
    if (tier === 'Bronze') {
      nextTier = 'Silver'
      pointsToNext = 500 - points
    } else if (tier === 'Silver') {
      nextTier = 'Gold'
      pointsToNext = 2000 - points
    } else if (tier === 'Gold') {
      nextTier = 'Platinum'
      pointsToNext = 5000 - points
    }

    // Calculate on-time rate (assuming all completed are on time for now)
    const onTimeRate = completedDeliveries > 0 ? 95 : 0

    // Calculate total spent
    const totalSpent = deliveries.reduce((sum, d) => sum + (d.totalCost || 0), 0)

    // Get recent deliveries (last 5)
    const recentDeliveries = deliveries.slice(0, 5).map(d => ({
      id: d.id,
      trackingCode: d.trackingCode,
      status: d.status,
      createdAt: d.createdAt.toISOString()
    }))

    // Get busiest day (simplified - just count by day of week)
    const dayCounts: Record<string, number> = {}
    deliveries.forEach(d => {
      const day = new Date(d.createdAt).toLocaleDateString('id-ID', { weekday: 'long' })
      dayCounts[day] = (dayCounts[day] || 0) + 1
    })
    const busiestDay = Object.entries(dayCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Senin'

    // Get favorite destination (simplified - just get most common city)
    const cityCounts: Record<string, number> = {}
    deliveries.forEach(d => {
      if (d.destinationCity) {
        cityCounts[d.destinationCity] = (cityCounts[d.destinationCity] || 0) + 1
      }
    })
    const favoriteDestination = Object.entries(cityCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '-'

    // Calculate active days (days since registration)
    const memberSince = new Date(customer.createdAt)
    const now = new Date()
    const activeDays = Math.floor((now.getTime() - memberSince.getTime()) / (1000 * 60 * 60 * 24)) || 1

    // Calculate average delivery time (for completed deliveries)
    let averageDeliveryTime = '-'
    const completedWithDelivery = deliveries.filter(d => 
      d.status === 'TERKIRIM' && d.estimatedDeliveryAt
    )
    if (completedWithDelivery.length > 0) {
      // Calculate average hours from created to estimated delivery
      let totalHours = 0
      completedWithDelivery.forEach(d => {
        const created = new Date(d.createdAt)
        const estimated = new Date(d.estimatedDeliveryAt!)
        const hours = (estimated.getTime() - created.getTime()) / (1000 * 60 * 60)
        totalHours += hours
      })
      const avgHours = Math.round(totalHours / completedWithDelivery.length)
      if (avgHours < 24) {
        averageDeliveryTime = `${avgHours} jam`
      } else {
        const days = Math.floor(avgHours / 24)
        averageDeliveryTime = `${days} hari`
      }
    }

    // Calculate or get rating
    // Note: Customer rating feature not yet implemented in database
    // For now, calculate based on delivery completion rate as a proxy
    let rating = 5.0
    if (totalDeliveries > 0) {
      const completionRate = completedDeliveries / totalDeliveries
      // Rating based on completion rate (4.0-5.0 scale)
      rating = 4.0 + (completionRate * 1.0)
    }

    return NextResponse.json({
      points,
      tier,
      nextTier,
      pointsToNext: Math.max(0, pointsToNext),
      totalDeliveries,
      completedDeliveries,
      activeDeliveries,
      onTimeRate,
      totalSpent,
      memberSince: customer.createdAt.toISOString(),
      activeDays,
      averageDeliveryTime,
      rating: parseFloat(rating.toFixed(1)),
      recentDeliveries,
      busiestDay,
      favoriteDestination
    })
  } catch (error) {
    console.error('Get customer stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
