import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/deliveries/bulk-assign - Assign courier to multiple deliveries
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { deliveryIds, courierId, note } = body

    // Validation
    if (!deliveryIds || !Array.isArray(deliveryIds) || deliveryIds.length === 0) {
      return NextResponse.json(
        { error: 'Daftar pengiriman harus diisi' },
        { status: 400 }
      )
    }

    if (!courierId) {
      return NextResponse.json(
        { error: 'Kurir harus dipilih' },
        { status: 400 }
      )
    }

    // Verify courier exists and is verified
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

    // Verify all deliveries exist
    const deliveries = await prisma.delivery.findMany({
      where: {
        id: { in: deliveryIds as number[] },
      },
    })

    if (deliveries.length !== deliveryIds.length) {
      return NextResponse.json(
        { error: 'Beberapa pengiriman tidak ditemukan' },
        { status: 400 }
      )
    }

    // Update all deliveries with the courier
    const updatedDeliveries = await Promise.all(
      deliveryIds.map(async (deliveryId) => {
        const id = typeof deliveryId === 'string' ? parseInt(deliveryId) : deliveryId
        return await prisma.delivery.update({
          where: { id },
          data: {
            courierId: parseInt(courierId as string),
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
      })
    )

    // Create delivery logs for each delivery
    await Promise.all(
      deliveryIds.map(async (deliveryId) => {
        const id = typeof deliveryId === 'string' ? parseInt(deliveryId) : deliveryId
        await prisma.deliveryLog.create({
          data: {
            deliveryId: id,
            status: 'DITUGASKAN',
            note: note || `Ditugaskan ke ${courier.user.name} (Bulk Assign)`,
            createdBy: session.user.id,
          },
        })
      })
    )

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'BULK_ASSIGN_COURIER',
        entity: 'Delivery',
        details: `${deliveryIds.length} pengiriman ditugaskan ke ${courier.user.name}`,
      },
    })

    return NextResponse.json({
      message: `${deliveryIds.length} pengiriman berhasil ditugaskan`,
      count: deliveryIds.length,
      courier: {
        id: courier.id,
        name: courier.user.name,
      },
      deliveries: updatedDeliveries,
    })
  } catch (error) {
    console.error('Bulk assign error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menugaskan kurir' },
      { status: 500 }
    )
  }
}
