import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/items/stats - Get item type statistics
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const showInactive = searchParams.get('showInactive') === 'true'

    const where = showInactive ? {} : { isActive: true }

    const [total, activeCount, inactiveCount, itemTypes] = await Promise.all([
      prisma.itemType.count({ where }),
      prisma.itemType.count({ where: { ...where, isActive: true } }),
      prisma.itemType.count({ where: { isActive: false } }),
      prisma.itemType.findMany({
        where,
        orderBy: { usageCount: 'desc' },
        take: 5,
      }),
    ])

    // Get most used from database
    const mostUsed = itemTypes.map(item => ({
      name: item.name,
      count: (item as any).usageCount || 0,
    }))

    // Get category counts
    const categoryMap = new Map<string, number>()
    itemTypes.forEach(item => {
      const category = (item as any).category || 'Lainnya'
      categoryMap.set(category, (categoryMap.get(category) || 0) + 1)
    })
    const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({ name, count }))

    return NextResponse.json({
      totalItems: total,
      activeItems: activeCount,
      inactiveItems: inactiveCount,
      mostUsed,
      categories,
    })
  } catch (error) {
    console.error('Get item stats error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
