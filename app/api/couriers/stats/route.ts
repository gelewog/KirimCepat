import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)
    
    // Allow both ADMIN and SUPER_ADMIN roles
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      console.log('[Stats API] Unauthorized - session:', session?.user?.role)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const filterStatus = searchParams.get('filterStatus') || 'all'
    const filterVehicle = searchParams.get('filterVehicle') || 'all'
    const search = searchParams.get('search') || ''

    // Build where clause based on filters
    const where: any = {}
    
    // Search filter - MySQL tidak support mode: 'insensitive'
    // Gunakan contains saja karena MySQL case-insensitive secara default untuk string
    if (search) {
      where.OR = [
        { user: { name: { contains: search } } },
        { user: { email: { contains: search } } },
        { phone: { contains: search } },
        { licensePlate: { contains: search } },
      ]
    }
    
    // Vehicle filter - map frontend types to database
    const vehicleTypeMap: Record<string, string> = {
      'truck': 'PICKUP',
      'motor': 'MOTOR',
      'mobil': 'MOBIL',
      'MOTOR': 'MOTOR',
      'MOBIL': 'MOBIL',
      'PICKUP': 'PICKUP',
    }
    if (filterVehicle && filterVehicle !== 'all') {
      where.vehicleType = vehicleTypeMap[filterVehicle] || filterVehicle.toUpperCase()
    }

    console.log('[Stats API] Final where:', JSON.stringify(where))

    // Get all couriers with current filters applied
    const couriers = await prisma.courier.findMany({
      where,
      include: {
        user: true,
      },
    })

    // Calculate statistics from actual database data
    const total = couriers.length
    const verified = couriers.filter(c => c.isVerified).length
    const pending = couriers.filter(c => !c.isVerified && c.user.status === 'ACTIVE').length
    const rejected = couriers.filter(c => c.user.status === 'REJECTED').length
    const suspended = couriers.filter(c => c.user.status === 'SUSPENDED').length

    // Get delivery stats
    const courierIds = couriers.map(c => c.id)
    
    // Only query if we have couriers
    let totalDeliveries = 0
    let totalEarnings = 0
    let averageRating = 0
    
    if (courierIds.length > 0) {
      // Get delivery count from Delivery table
      const deliveryCountResult = await prisma.delivery.aggregate({
        _count: true,
        where: {
          courierId: { in: courierIds },
          status: { in: ['DIANTAR', 'SELESAI', 'COMPLETED'] }
        }
      })

      totalDeliveries = deliveryCountResult._count

      // Get total earnings from Earning table (more accurate for courier earnings)
      const earningsResult = await prisma.earning.aggregate({
        _sum: { amount: true },
        where: { courierId: { in: courierIds } }
      })

      totalEarnings = earningsResult._sum.amount || 0

      // Get average rating from CourierRating table
      const ratingStats = await prisma.courierRating.aggregate({
        _avg: { rating: true },
        where: { courierId: { in: courierIds } }
      })

      averageRating = ratingStats._avg.rating || 0
    }

    return NextResponse.json({
      total,
      verified,
      pending,
      rejected,
      suspended,
      totalDeliveries,
      averageRating,
      totalEarnings,
    })
  } catch (error) {
    console.error('Error fetching courier stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch statistics' },
      { status: 500 }
    )
  }
}
