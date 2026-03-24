import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ id: string }>
}

// POST /api/deliveries/[id]/status - Update delivery status
export async function POST(request: NextRequest, { params }: RouteParams) {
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
    const { status, note } = body

    // Validate status
    const validStatuses = ['MENUNGGU', 'DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN', 'TERKIRIM', 'GAGAL']
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Status tidak valid' },
        { status: 400 }
      )
    }

    // Find existing delivery
    const existingDelivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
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

    if (!existingDelivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan' },
        { status: 404 }
      )
    }

    // Update delivery status
    const delivery = await prisma.delivery.update({
      where: { id: parseInt(id) },
      data: {
        status: status as any,
      },
    })

    // Create delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId: delivery.id,
        status: status as any,
        note: note || `Status diubah menjadi ${status}`,
        createdBy: session.user.id,
      },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'STATUS_CHANGE',
        entity: 'Delivery',
        entityId: delivery.id,
        details: `Status pengiriman ${delivery.trackingCode} diubah menjadi ${status}`,
      },
    })

    return NextResponse.json({
      message: 'Status berhasil diperbarui',
      delivery,
    })
  } catch (error) {
    console.error('Update status error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui status' },
      { status: 500 }
    )
  }
}
