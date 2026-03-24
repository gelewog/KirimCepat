import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/deliveries/report - Get delivery report with breakdown
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const includeBreakdown = searchParams.get('includeBreakdown') === 'true'

    const where: any = {}

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) where.createdAt.gte = new Date(startDate)
      if (endDate) {
        const end = new Date(endDate)
        end.setHours(23, 59, 59, 999)
        where.createdAt.lte = end
      }
    }

    // Get all deliveries for the period
    const deliveries = await prisma.delivery.findMany({
      where,
      include: {
        courier: {
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
        },
        earning: true,
        rating: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    // Calculate summary
    const totalDeliveries = deliveries.length
    const completed = deliveries.filter(d => d.status === 'TERKIRIM').length
    const failed = deliveries.filter(d => d.status === 'GAGAL').length
    const inProgress = deliveries.filter(d => ['MENUNGGU', 'DITUGASKAN', 'DALAM_PERJALANAN'].includes(d.status)).length

    const totalRevenue = deliveries.reduce((sum, d) => sum + (d.earning?.amount || 0), 0)

    // Calculate average delivery time (mock for now - would need actual delivery timestamps)
    const averageDeliveryTime = 45 // minutes

    // Calculate on-time rate
    const onTimeDeliveries = deliveries.filter(d => {
      if (!d.estimatedDeliveryAt || d.status !== 'TERKIRIM') return false
      return true // Would compare actual delivery time with estimated
    }).length
    const onTimeRate = totalDeliveries > 0 ? Math.round((onTimeDeliveries / completed) * 100) || 0 : 0

    // Calculate customer satisfaction
    const ratings = deliveries.filter(d => d.rating)
    const customerSatisfaction = ratings.length > 0 
      ? Math.round(ratings.reduce((sum, d) => sum + (d.rating?.rating || 0), 0) / ratings.length * 20)
      : 0

    // Build response
    const response: any = {
      data: deliveries.map(d => ({
        'Kode Tracking': d.trackingCode,
        'Tanggal': d.createdAt.toISOString().split('T')[0],
        'Nama Pengirim': d.senderName,
        'Nama Penerima': d.receiverName,
        'Nama Kurir': d.courier?.user.name || '',
        'Status': d.status,
        'Biaya': d.earning?.amount || 0,
        'Jenis Kendaraan': d.courier?.vehicleType || '',
      })),
      total: totalDeliveries,
      summary: {
        totalDeliveries,
        completed,
        failed,
        inProgress,
        totalRevenue,
        averageDeliveryTime,
        onTimeRate,
        customerSatisfaction,
      },
    }

    // Add breakdown if requested
    if (includeBreakdown) {
      // By Status
      const statusMap = new Map()
      deliveries.forEach(d => {
        const current = statusMap.get(d.status) || { status: d.status, count: 0, revenue: 0 }
        current.count++
        current.revenue += d.earning?.amount || 0
        statusMap.set(d.status, current)
      })
      const byStatus = Array.from(statusMap.values())

      // By Courier
      const courierMap = new Map()
      deliveries.forEach(d => {
        if (d.courier) {
          const current = courierMap.get(d.courier.user.name) || { courier: d.courier.user.name, deliveries: 0, revenue: 0 }
          current.deliveries++
          current.revenue += d.earning?.amount || 0
          courierMap.set(d.courier.user.name, current)
        }
      })
      const byCourier = Array.from(courierMap.values())

      // By Vehicle
      const vehicleMap = new Map()
      deliveries.forEach(d => {
        const vehicle = d.courier?.vehicleType || 'Tidak Ditugaskan'
        const current = vehicleMap.get(vehicle) || { vehicle, count: 0 }
        current.count++
        vehicleMap.set(vehicle, current)
      })
      const byVehicle = Array.from(vehicleMap.values())

      // Daily breakdown
      const dailyMap = new Map()
      deliveries.forEach(d => {
        const date = d.createdAt.toISOString().split('T')[0]
        const current = dailyMap.get(date) || { date, count: 0, revenue: 0 }
        current.count++
        current.revenue += d.earning?.amount || 0
        dailyMap.set(date, current)
      })
      const daily = Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date))

      response.breakdown = {
        byStatus,
        byCourier,
        byVehicle,
        daily,
      }
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Get report error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil laporan' },
      { status: 500 }
    )
  }
}
