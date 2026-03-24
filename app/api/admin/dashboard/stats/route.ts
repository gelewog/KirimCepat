import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get courier stats
    const [
      totalCouriers,
      verifiedCouriers,
      activeUsers,
    ] = await Promise.all([
      prisma.courier.count(),
      prisma.courier.count({
        where: { isVerified: true }
      }),
      prisma.user.count({
        where: { role: 'COURIER', status: 'ACTIVE' }
      }),
    ])

    // Get available couriers (verified + active status + no active deliveries)
    const activeCourierIds = await prisma.delivery.findMany({
      where: {
        status: { in: ['DITERIMA', 'DALAM_PERJALANAN'] }
      },
      select: { courierId: true },
      distinct: ['courierId']
    })
    const busyCourierIds = new Set(activeCourierIds.map(d => d.courierId))

    const availableCouriers = await prisma.courier.count({
      where: {
        isVerified: true,
        user: { status: 'ACTIVE' },
        id: { notIn: Array.from(busyCourierIds) }
      }
    })

    // Calculate busy couriers
    const busyCouriers = activeCourierIds.length

    // Get other stats
    const [
      totalCustomers,
      totalDeliveries,
      pendingDeliveries,
      deliveredToday,
    ] = await Promise.all([
      prisma.customer.count(),
      prisma.delivery.count(),
      prisma.delivery.count({
        where: { status: { in: ['MENUNGGU', 'DITERIMA'] } }
      }),
      prisma.delivery.count({
        where: {
          status: 'TERKIRIM',
          createdAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0))
          }
        }
      }),
    ])

    // Get issue stats
    const [
      totalIssues,
      openIssues,
    ] = await Promise.all([
      prisma.deliveryIssue.count(),
      prisma.deliveryIssue.count({
        where: { status: 'OPEN' }
      }),
    ])

    // Calculate revenue from today's deliveries using service relation
    const todayDeliveries = await prisma.delivery.findMany({
      where: {
        status: 'TERKIRIM',
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0))
        }
      },
      include: {
        service: {
          select: { totalCost: true }
        }
      }
    })

    const todayRevenue = todayDeliveries.reduce(
      (sum, d) => sum + (d.service?.totalCost || 0), 
      0
    )

    return NextResponse.json({
      couriers: {
        total: totalCouriers,
        verified: verifiedCouriers,
        active: activeUsers,
        available: availableCouriers,
        busy: busyCouriers,
      },
      customers: {
        total: totalCustomers,
      },
      deliveries: {
        total: totalDeliveries,
        pending: pendingDeliveries,
        deliveredToday,
      },
      issues: {
        total: totalIssues,
        open: openIssues,
      },
      revenue: {
        today: todayRevenue,
      }
    })
  } catch (error) {
    console.error('Get dashboard stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
