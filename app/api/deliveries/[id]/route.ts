import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/deliveries/[id] - Get delivery by ID
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params
    const delivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
      include: {
        courier: {
          include: {
            user: {
              select: { name: true, email: true },
            },
            profile: {
              select: { profilePhoto: true },
            },
          },
        },
        itemTypeObj: true,
        customer: true,
        sender: true,
        receiver: true,
        logs: {
          include: {
            creator: {
              select: { name: true, email: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        proofOfDelivery: true,
        earning: true,
        rating: true,
        issues: {
          include: {
            reporter: {
              select: { name: true, email: true },
            },
            resolver: {
              select: { name: true, email: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check authorization
    const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)
    const isCourier = session.user.role === 'COURIER' && delivery.courierId === session.user.id

    if (!isAdmin && !isCourier) {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Build cost breakdown response from totalCost
    const costBreakdown = delivery.totalCost ? {
      baseCost: Math.round(delivery.totalCost * 0.5),
      weightCost: Math.round(delivery.totalCost * 0.2),
      distanceCost: Math.round(delivery.totalCost * 0.3),
      insuranceCost: 0,
      discount: 0,
      total: delivery.totalCost
    } : null

    // Build items from itemType
    const items = delivery.itemTypeObj ? [{
      name: delivery.itemTypeObj.name,
      quantity: 1,
      weight: delivery.weight,
      description: delivery.itemTypeObj.description || undefined
    }] : []

    // Return delivery with additional calculated fields
    return NextResponse.json({
      ...delivery,
      costBreakdown,
      items,
      paymentMethod: 'Transfer Bank',
      paymentStatus: delivery.totalCost && delivery.totalCost > 0 ? 'PAID' : 'UNPAID'
    })
  } catch (error) {
    console.error('Get delivery error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data pengiriman' },
      { status: 500 }
    )
  }
}

// PUT /api/deliveries/[id] - Update delivery (Admin & Super Admin)
export async function PUT(request: NextRequest, { params }: RouteParams) {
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
    const {
      senderName,
      senderAddress,
      senderLatitude,
      senderLongitude,
      receiverName,
      receiverPhone,
      destinationAddress,
      receiverLatitude,
      receiverLongitude,
      currentLatitude,
      currentLongitude,
      itemType,
      weight,
      courierId,
      estimatedDeliveryAt,
    } = body

    const existingDelivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existingDelivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan' },
        { status: 404 }
      )
    }

    const updateData: any = {}

    if (senderName) updateData.senderName = senderName
    if (senderAddress) updateData.senderAddress = senderAddress
    if (senderLatitude) updateData.senderLatitude = parseFloat(senderLatitude)
    if (senderLongitude) updateData.senderLongitude = parseFloat(senderLongitude)
    if (receiverName) updateData.receiverName = receiverName
    if (receiverPhone) updateData.receiverPhone = receiverPhone
    if (destinationAddress) updateData.destinationAddress = destinationAddress
    if (receiverLatitude) updateData.receiverLatitude = parseFloat(receiverLatitude)
    if (receiverLongitude) updateData.receiverLongitude = parseFloat(receiverLongitude)
    if (currentLatitude) updateData.currentLatitude = parseFloat(currentLatitude)
    if (currentLongitude) updateData.currentLongitude = parseFloat(currentLongitude)
    if (itemType) updateData.itemType = itemType
    if (weight) updateData.weight = parseFloat(weight)
    if (estimatedDeliveryAt) updateData.estimatedDeliveryAt = new Date(estimatedDeliveryAt)

    // Handle courier assignment
    if (courierId !== undefined) {
      const newCourierId = courierId ? parseInt(courierId) : null
      
      if (newCourierId !== existingDelivery.courierId) {
        updateData.courierId = newCourierId
        updateData.status = newCourierId ? 'DITUGASKAN' : 'MENUNGGU'
        
        // Log the status change
        await prisma.deliveryLog.create({
          data: {
            deliveryId: existingDelivery.id,
            status: newCourierId ? 'DITUGASKAN' : 'MENUNGGU',
            note: newCourierId ? 'Kurir ditugaskan' : 'Kurir dilepas',
            createdBy: session.user.id,
          },
        })
      }
    }

    const delivery = await prisma.delivery.update({
      where: { id: parseInt(id) },
      data: updateData,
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

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'UPDATE',
        entity: 'Delivery',
        entityId: delivery.id,
        details: `Pengiriman ${delivery.trackingCode} diupdate`,
      },
    })

    return NextResponse.json(delivery)
  } catch (error) {
    console.error('Update delivery error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate pengiriman' },
      { status: 500 }
    )
  }
}

// DELETE /api/deliveries/[id] - Delete delivery (Super Admin only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya Super Admin yang dapat menghapus pengiriman' },
        { status: 403 }
      )
    }

    const { id } = await params

    const existingDelivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existingDelivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan' },
        { status: 404 }
      )
    }

    await prisma.delivery.delete({
      where: { id: parseInt(id) },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entity: 'Delivery',
        entityId: parseInt(id),
        details: `Pengiriman ${existingDelivery.trackingCode} dihapus`,
      },
    })

    return NextResponse.json({ message: 'Pengiriman berhasil dihapus' })
  } catch (error) {
    console.error('Delete delivery error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus pengiriman' },
      { status: 500 }
    )
  }
}
