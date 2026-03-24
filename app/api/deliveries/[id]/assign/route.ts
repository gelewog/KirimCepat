import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/deliveries/[id]/assign - Get available couriers for assignment
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params

    const couriers = await prisma.courier.findMany({
      where: {
        isVerified: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            status: true,
          },
        },
        deliveries: {
          where: {
            status: {
              in: ['DITERIMA', 'DALAM_PERJALANAN'],
            },
          },
        },
      },
    })

    // Filter out suspended users and calculate active deliveries
    const availableCouriers = couriers
      .filter(c => c.user.status === 'ACTIVE')
      .map(c => ({
        ...c,
        activeDeliveries: c.deliveries.length,
      }))

    return NextResponse.json(availableCouriers)
  } catch (error) {
    console.error('Get couriers error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data kurir' },
      { status: 500 }
    )
  }
}

// POST /api/deliveries/[id]/assign - Assign courier to delivery
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { courierId } = body

    if (!courierId) {
      return NextResponse.json(
        { error: 'Kurir harus dipilih' },
        { status: 400 }
      )
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan' },
        { status: 404 }
      )
    }

    const courier = await prisma.courier.findUnique({
      where: { id: parseInt(courierId) },
      include: { user: true },
    })

    if (!courier || !courier.isVerified) {
      return NextResponse.json(
        { error: 'Kurir tidak valid atau belum terverifikasi' },
        { status: 400 }
      )
    }

    // Update delivery
    const updatedDelivery = await prisma.delivery.update({
      where: { id: parseInt(id) },
      data: {
        courierId: parseInt(courierId),
        status: 'DITUGASKAN',
      },
      include: {
        courier: {
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
        },
      },
    })

    // Create delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId: delivery.id,
        status: 'DITUGASKAN',
        note: `Ditugaskan ke ${courier.user.name}`,
        createdBy: session.user.id,
      },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'ASSIGN_COURIER',
        entity: 'Delivery',
        entityId: delivery.id,
        details: `Pengiriman ${delivery.trackingCode} ditugaskan ke ${courier.user.name}`,
      },
    })

    return NextResponse.json(updatedDelivery)
  } catch (error) {
    console.error('Assign courier error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menugaskan kurir' },
      { status: 500 }
    )
  }
}
