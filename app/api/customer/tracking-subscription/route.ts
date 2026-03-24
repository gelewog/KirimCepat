import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/customer/tracking-subscription - Subscribe to tracking updates
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const { trackingCode } = await request.json()

    if (!trackingCode) {
      return NextResponse.json(
        { error: 'Kode tracking wajib diisi' },
        { status: 400 }
      )
    }

    // Find the delivery
    const delivery = await prisma.delivery.findUnique({
      where: { trackingCode },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if user is the sender or receiver
    const user = await prisma.user.findUnique({
      where: { id: parseInt(session.user.id) },
      include: { customerProfile: true },
    })

    const isAuthorized = 
      delivery.senderPhone === user?.customerProfile?.phone ||
      delivery.receiverPhone === user?.customerProfile?.phone

    if (!isAuthorized) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki akses ke pengiriman ini' },
        { status: 403 }
      )
    }

    // Create or update tracking subscription
    // For now, we'll just return success since we don't have a subscription model
    // In production, you'd create a TrackingSubscription model
    
    return NextResponse.json({
      success: true,
      message: 'Berhasil subscribe notifikasi tracking',
      trackingCode,
    })
  } catch (error) {
    console.error('Tracking subscription error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat subscribe notifikasi' },
      { status: 500 }
    )
  }
}

// GET /api/customer/tracking-subscription - Get user's tracking subscriptions
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Return empty list for now since we don't have a subscription model
    // In production, you'd query the TrackingSubscription model
    
    return NextResponse.json({
      subscriptions: [],
    })
  } catch (error) {
    console.error('Get tracking subscriptions error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data' },
      { status: 500 }
    )
  }
}
