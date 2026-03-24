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

    const userId = session.user.id

    // Get the latest data timestamp across all menus
    const [
      pendingDelivery,
      latestDelivery,
      latestCustomer,
      latestCourier,
      latestIssue,
      userBadges,
    ] = await Promise.all([
      // Get pending deliveries count (unread - deliveries with status MENUNGGU or DITUGASKAN)
      prisma.delivery.findFirst({
        where: { status: { in: ['MENUNGGU', 'DITUGASKAN'] } },
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true }
      }),
      
      // Get latest delivery created
      prisma.delivery.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true }
      }),
      
      // Get latest customer created
      prisma.customer.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true }
      }),
      
      // Get latest courier created
      prisma.courier.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true }
      }),
      
      // Get latest issue created
      prisma.deliveryIssue.findFirst({
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true }
      }),
      
      // Get user's last read timestamps
      prisma.sidebarBadge.findMany({
        where: { userId }
      })
    ])

    // Create a map of user's last read timestamps
    const lastReadMap = new Map<string, Date>()
    userBadges.forEach(badge => {
      lastReadMap.set(badge.menu, badge.lastReadAt)
    })

    // Get counts for each menu
    const [
      deliveriesCount,
      customersCount,
      couriersCount,
      issuesCount,
    ] = await Promise.all([
      // Pending deliveries (not yet assigned or being processed) - as "unread"
      prisma.delivery.count({
        where: { status: { in: ['MENUNGGU', 'DITUGASKAN'] } }
      }),
      // Total customers
      prisma.customer.count(),
      // Unverified couriers (new couriers waiting for verification)
      prisma.courier.count({
        where: { isVerified: false }
      }),
      // Open issues
      prisma.deliveryIssue.count({
        where: { status: 'OPEN' }
      }),
    ])

    // Build response with new structure
    const response = [
      {
        menu: 'deliveries',
        badge_type: 'unread',
        count: deliveriesCount,
        latest_data_at: latestDelivery?.createdAt?.toISOString() || new Date().toISOString(),
        last_read_at: lastReadMap.get('deliveries')?.toISOString() || null
      },
      {
        menu: 'customers',
        badge_type: 'unread',
        count: customersCount,
        latest_data_at: latestCustomer?.createdAt?.toISOString() || new Date().toISOString(),
        last_read_at: lastReadMap.get('customers')?.toISOString() || null
      },
      {
        menu: 'couriers',
        badge_type: 'unread',
        count: couriersCount,
        latest_data_at: latestCourier?.createdAt?.toISOString() || new Date().toISOString(),
        last_read_at: lastReadMap.get('couriers')?.toISOString() || null
      },
      {
        menu: 'issues',
        badge_type: 'unread',
        count: issuesCount,
        latest_data_at: latestIssue?.createdAt?.toISOString() || new Date().toISOString(),
        last_read_at: lastReadMap.get('issues')?.toISOString() || null
      }
    ]

    // Return with cache headers
    return NextResponse.json(response, {
      headers: {
        'Cache-Control': 'private, max-age=30, stale-while-revalidate=60',
        'X-Response-Time': `${Date.now()}`,
      }
    })
  } catch (error) {
    console.error('Get sidebar counts error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
