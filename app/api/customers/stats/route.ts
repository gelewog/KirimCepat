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

    // Get total customers
    const totalCustomers = await prisma.customer.count()

    // Get active customers
    const activeCustomers = await prisma.customer.count({
      where: { isActive: true }
    })

    // Get new customers this month
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const newCustomersThisMonth = await prisma.customer.count({
      where: {
        createdAt: {
          gte: startOfMonth
        }
      }
    })

    // Get total orders from deliveries (using customerId relation)
    const customerDeliveries = await prisma.delivery.groupBy({
      by: ['customerId'],
      _count: {
        id: true
      },
      _sum: {
        weight: true
      },
      where: {
        customerId: {
          not: null
        }
      }
    })

    const totalOrders = customerDeliveries.reduce((sum, d) => sum + d._count.id, 0)

    // Calculate average order value (using totalCost from deliveries)
    const earnings = await prisma.delivery.aggregate({
      _sum: {
        totalCost: true
      },
      _count: {
        id: true
      }
    })

    const averageOrderValue = earnings._count.id > 0 
      ? (earnings._sum.totalCost || 0) / earnings._count.id 
      : 0

    // Get top customers by orders
    const topCustomersData = await prisma.customer.findMany({
      take: 5,
      include: {
        _count: {
          select: {
            deliveries: true
          }
        }
      },
      orderBy: {
        deliveries: {
          _count: 'desc'
        }
      }
    })

    const topCustomers = topCustomersData.map(c => ({
      id: c.id,
      name: c.name,
      totalOrders: c._count.deliveries,
      totalSpent: 0 // Would need to join with earnings to calculate
    }))

    return NextResponse.json({
      totalCustomers,
      activeCustomers,
      newCustomersThisMonth,
      totalOrders,
      averageOrderValue,
      topCustomers
    })
  } catch (error) {
    console.error('Get customer stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
