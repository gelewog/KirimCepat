import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logStatusChange, logProfileUpdate } from '@/lib/audit'
import { notifyAdmins } from '@/lib/notifications'

// POST /api/courier/status - Update courier online/offline status
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { status, latitude, longitude } = body

    // Validate status
    const validStatuses = ['online', 'offline', 'busy', 'break']
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Status tidak valid. Gunakan: online, offline, busy, atau break' },
        { status: 400 }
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

    // If location is provided, update it too
    if (latitude && longitude) {
      await prisma.courierLocation.create({
        data: {
          courierId: courier.id,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          isOnline: status === 'online',
        },
      })
      
      // Audit log for location update
      await logProfileUpdate(session.user.id, `location updated: ${latitude}, ${longitude}`).catch(console.error)
    }

    // Audit log for status change
    if (status === 'online' || status === 'offline' || status === 'busy') {
      await logStatusChange(session.user.id, status).catch(console.error)
    }

    // Notify admins when courier goes online
    if (status === 'online') {
      await notifyAdmins(
        '🟢 Kurir Mulai Online',
        `${session.user.name || 'Kurir'} sekarang статус ONLINE dan siap menerima job`,
        'COURIER_ONLINE'
      ).catch(console.error)
    }

    // In a real app, we would store the status in a separate table or field
    // For now, we return success and the status would be stored in the session/cache
    return NextResponse.json({
      success: true,
      message: `Status berubah menjadi ${status}`,
      status: status,
      courierId: courier.id,
    })
  } catch (error) {
    console.error('Update courier status error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate status' },
      { status: 500 }
    )
  }
}

// GET /api/courier/status - Get current courier status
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
      include: {
        user: {
          select: {
            name: true,
            email: true,
            status: true,
          },
        },
        deliveries: {
          where: {
            status: {
              in: ['DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN'],
            },
          },
          select: {
            id: true,
            status: true,
          },
        },
        _count: {
          select: {
            deliveries: true,
          },
        },
      },
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    // Get last known location
    const lastLocation = await prisma.courierLocation.findFirst({
      where: { courierId: courier.id },
      orderBy: { timestamp: 'desc' },
    })

    // Get recent deliveries count
    const recentDeliveries = await prisma.delivery.count({
      where: {
        courierId: courier.id,
        status: 'TERKIRIM',
        createdAt: {
          gte: new Date(new Date().setDate(new Date().getDate() - 30)),
        },
      },
    })

    return NextResponse.json({
      courierId: courier.id,
      name: courier.user.name,
      email: courier.user.email,
      phone: courier.phone,
      vehicleType: courier.vehicleType,
      licensePlate: courier.licensePlate,
      isVerified: courier.isVerified,
      activeJobs: courier.deliveries.length,
      completedDeliveries: recentDeliveries,
      lastLocation: lastLocation ? {
        latitude: lastLocation.latitude,
        longitude: lastLocation.longitude,
        timestamp: lastLocation.timestamp,
      } : null,
      // Default status - in real app this would come from a status field
      currentStatus: 'online',
    })
  } catch (error) {
    console.error('Get courier status error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil status' },
      { status: 500 }
    )
  }
}
