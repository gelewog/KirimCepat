import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const prisma = new PrismaClient()

const DEFAULT_PAGE_SIZE = 12

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const period = searchParams.get('period') || 'month'
    const startDateParam = searchParams.get('startDate')
    const endDateParam = searchParams.get('endDate')
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || String(DEFAULT_PAGE_SIZE))

    const customerId = Number(session.user.id)
    
    if (!customerId || isNaN(customerId)) {
      return NextResponse.json({ error: 'Invalid customer ID' }, { status: 400 })
    }

    const now = new Date()
    let startDate = new Date()
    let endDate = new Date()
    
    if (startDateParam && endDateParam) {
      startDate = new Date(startDateParam)
      endDate = new Date(endDateParam)
      endDate.setHours(23, 59, 59, 999)
    } else {
      if (period === 'week') {
        startDate.setDate(now.getDate() - 7)
      } else if (period === 'month') {
        startDate.setMonth(now.getMonth() - 1)
      } else {
        startDate.setFullYear(now.getFullYear() - 1)
      }
    }

    const periodDuration = endDate.getTime() - startDate.getTime()
    const prevStartDate = new Date(startDate.getTime() - periodDuration - 1)
    const prevEndDate = new Date(startDate.getTime() - 1)
    prevEndDate.setHours(23, 59, 59, 999)

    // Optimized queries using groupBy for efficiency
    const [periodStats, previousPeriodStats, allTimeTotal, routeGroupData] = await Promise.all([
      prisma.delivery.groupBy({
        by: ['status'],
        where: { customerId, createdAt: { gte: startDate, lte: endDate } },
        _count: true,
        _sum: { totalCost: true }
      }),
      prisma.delivery.groupBy({
        by: ['status'],
        where: { customerId, createdAt: { gte: prevStartDate, lte: prevEndDate } },
        _count: true,
        _sum: { totalCost: true }
      }),
      prisma.delivery.count({ where: { customerId } }),
      prisma.delivery.groupBy({
        by: ['destinationCity'],
        where: { customerId, createdAt: { gte: startDate, lte: endDate }, destinationCity: { not: null } },
        _count: true,
        orderBy: { _count: { destinationCity: 'desc' } },
        take: 1
      })
    ])

    const deliveredCount = periodStats.find(s => s.status === 'TERKIRIM')?._count || 0
    const inTransitCount = periodStats.filter(s => ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN'].includes(s.status)).reduce((sum, s) => sum + s._count, 0)
    const pendingCount = periodStats.find(s => s.status === 'MENUNGGU')?._count || 0
    const cancelledCount = periodStats.find(s => s.status === 'GAGAL')?._count || 0
    const totalSpentInPeriod = periodStats.reduce((sum, s) => sum + (s._sum.totalCost || 0), 0)

    const prevDeliveredCount = previousPeriodStats.find(s => s.status === 'TERKIRIM')?._count || 0
    const prevTotalSpent = previousPeriodStats.reduce((sum, s) => sum + (s._sum.totalCost || 0), 0)

    let deliveriesTrend = 0
    if (prevDeliveredCount > 0) {
      deliveriesTrend = Number(((deliveredCount - prevDeliveredCount) / prevDeliveredCount * 100).toFixed(1))
    }
    
    let spentTrend = 0
    if (prevTotalSpent > 0) {
      spentTrend = Number(((totalSpentInPeriod - prevTotalSpent) / prevTotalSpent * 100).toFixed(1))
    }

    // Monthly aggregation with pagination
    const skip = (page - 1) * pageSize
    
    const periodDeliveries = await prisma.delivery.findMany({
      where: { customerId, createdAt: { gte: startDate, lte: endDate } },
      select: { createdAt: true, totalCost: true, estimatedDeliveryAt: true },
      orderBy: { createdAt: 'desc' }
    })

    const monthlyMap = new Map<string, { month: string; deliveries: number; spent: number }>()
    
    periodDeliveries.forEach(d => {
      const monthKey = d.createdAt.toISOString().slice(0, 7)
      const existing = monthlyMap.get(monthKey)
      if (existing) {
        existing.deliveries++
        existing.spent += d.totalCost || 0
      } else {
        monthlyMap.set(monthKey, { month: monthKey, deliveries: 1, spent: d.totalCost || 0 })
      }
    })
    
    const allMonthlyData = Array.from(monthlyMap.values()).sort((a, b) => b.month.localeCompare(a.month))
    const paginatedMonthlyData = allMonthlyData.slice(skip, skip + pageSize)
    const totalMonths = allMonthlyData.length
    const totalPages = Math.ceil(totalMonths / pageSize)

    const mostUsedRoute = routeGroupData[0] ? {
      origin: 'Various',
      destination: routeGroupData[0].destinationCity || 'Unknown',
      count: routeGroupData[0]._count
    } : null

    // Average delivery time calculation
    const completedDeliveries = periodDeliveries.filter(d => d.estimatedDeliveryAt)
    let averageDeliveryTime = 0
    if (completedDeliveries.length > 0) {
      let totalDays = 0
      let count = 0
      for (const d of completedDeliveries) {
        if (d.estimatedDeliveryAt) {
          const diffMs = Math.abs(d.estimatedDeliveryAt.getTime() - d.createdAt.getTime())
          totalDays += Math.ceil(diffMs / (1000 * 60 * 60 * 24))
          count++
        }
      }
      averageDeliveryTime = count > 0 ? Math.round(totalDays / count) : 0
    }

    return NextResponse.json({
      totalDeliveries: allTimeTotal,
      deliveredCount,
      inTransitCount,
      pendingCount,
      cancelledCount,
      totalSpent: totalSpentInPeriod,
      averageDeliveryTime,
      mostUsedRoute,
      monthlyData: paginatedMonthlyData,
      trends: {
        deliveries: deliveriesTrend,
        spent: spentTrend
      },
      dateRange: {
        start: startDate.toISOString(),
        end: endDate.toISOString()
      },
      pagination: {
        currentPage: page,
        pageSize,
        totalItems: totalMonths,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
