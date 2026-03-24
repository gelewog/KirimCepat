import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const id = parseInt(params.id)
    if (isNaN(id)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
    }

    const body = await request.json()
    const { courierId, reason } = body

    if (!courierId) {
      return NextResponse.json(
        { error: 'ID kurir wajib diisi' },
        { status: 400 }
      )
    }

    // Get current delivery
    const delivery = await prisma.delivery.findUnique({
      where: { id },
      include: {
        courier: {
          include: { user: true }
        }
      },
    })

    if (!delivery) {
      return NextResponse.json({ error: 'Pengiriman tidak ditemukan' }, { status: 404 })
    }

    // Check if delivery can be reassigned
    if (delivery.status === 'TERKIRIM' || delivery.status === 'DIBATALKAN') {
      return NextResponse.json(
        { error: 'Pengiriman yang sudah selesai atau dibatalkan tidak dapat dipindahkan' },
        { status: 400 }
      )
    }

    // Verify new courier exists and is verified
    const newCourier = await prisma.courier.findUnique({
      where: { id: courierId },
      include: { user: true },
    })

    if (!newCourier) {
      return NextResponse.json({ error: 'Kurir tidak ditemukan' }, { status: 404 })
    }

    if (!newCourier.isVerified) {
      return NextResponse.json(
        { error: 'Kurir belum diverifikasi' },
        { status: 400 }
      )
    }

    const oldCourierId = delivery.courierId
    const oldCourierName = delivery.courier?.user.name || 'Belum ada'

    // Update delivery with new courier
    const updatedDelivery = await prisma.delivery.update({
      where: { id },
      data: { courierId },
    })

    // Log the reassignment
    await prisma.deliveryLog.create({
      data: {
        deliveryId: id,
        status: delivery.status,
        note: `Reassign dari kurir ${oldCourierName} ke ${newCourier.user.name}. Alasan: ${reason || 'Tidak ada'}`,
        createdBy: session.user.id,
      },
    })

    // Audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'REASSIGN_COURIER',
        entity: 'Delivery',
        entityId: id,
        details: JSON.stringify({
          trackingCode: delivery.trackingCode,
          oldCourierId,
          newCourierId: courierId,
          reason,
        }),
      },
    })

    return NextResponse.json({
      message: 'Kurir berhasil dipindahkan',
      delivery: updatedDelivery,
    })
  } catch (error) {
    console.error('Reassign courier error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
