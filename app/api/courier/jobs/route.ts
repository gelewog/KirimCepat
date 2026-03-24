import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/courier/jobs - Get jobs for authenticated courier
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
      )
    }

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')

    const where: any = {
      courierId: courier.id,
    }

    if (status) {
      where.status = status
    }

    const deliveries = await prisma.delivery.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        service: true,
        schedule: true,
        promo: true,
        package: true,
      },
    })

    // Transform data to include cost info at top level for easier access
    const transformedDeliveries = deliveries.map(delivery => ({
      ...delivery,
      totalCost: delivery.service?.totalCost || 0,
      shippingCost: delivery.service?.shippingCost || 0,
      insuranceCost: delivery.service?.insuranceCost || 0,
      packagingCost: delivery.service?.packagingCost || 0,
      isInsurance: delivery.service?.isInsurance || false,
      isCOD: delivery.service?.isCOD || false,
      codAmount: delivery.service?.codAmount || 0,
      promoCode: delivery.promo?.promoCode || '',
      promoDiscount: delivery.promo?.promoDiscount || 0,
      distance: delivery.schedule?.distance || 0,
      serviceType: delivery.service?.serviceType || '',
      weight: delivery.package?.weight || delivery.weight || 1,
    }))

    return NextResponse.json(transformedDeliveries)
  } catch (error) {
    console.error('Get courier jobs error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil job kurir' },
      { status: 500 }
    )
  }
}
