import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/customer/favorites - Get customer's favorite deliveries
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Find customer by email
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Get favorites with delivery details
    const favorites = await prisma.customerFavorite.findMany({
      where: { customerId: customer.id },
      include: {
        delivery: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json({
      favorites: favorites.map((fav) => ({
        id: fav.id,
        note: fav.note,
        createdAt: fav.createdAt,
        delivery: {
          id: fav.delivery.id,
          trackingCode: fav.delivery.trackingCode,
          status: fav.delivery.status,
          senderName: fav.delivery.senderName,
          receiverName: fav.delivery.receiverName,
          destinationAddress: fav.delivery.destinationAddress,
          destinationCity: fav.delivery.destinationCity,
          createdAt: fav.delivery.createdAt,
        },
      })),
    })
  } catch (error) {
    console.error('Get favorites error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data favorites' },
      { status: 500 }
    )
  }
}

// POST /api/customer/favorites - Add delivery to favorites
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { deliveryId, note } = await request.json()

    if (!deliveryId) {
      return NextResponse.json(
        { error: 'ID pengiriman wajib diisi' },
        { status: 400 }
      )
    }

    // Find customer by email
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Check if delivery exists
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if already favorited
    const existingFavorite = await prisma.customerFavorite.findUnique({
      where: {
        customerId_deliveryId: {
          customerId: customer.id,
          deliveryId: deliveryId,
        },
      },
    })

    if (existingFavorite) {
      return NextResponse.json(
        { error: 'Pengiriman sudah ada di favorites' },
        { status: 400 }
      )
    }

    // Create favorite
    const favorite = await prisma.customerFavorite.create({
      data: {
        customerId: customer.id,
        deliveryId: deliveryId,
        note: note || null,
      },
      include: {
        delivery: true,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Berhasil menambahkan ke favorites',
      favorite: {
        id: favorite.id,
        note: favorite.note,
        createdAt: favorite.createdAt,
        delivery: {
          id: favorite.delivery.id,
          trackingCode: favorite.delivery.trackingCode,
          status: favorite.delivery.status,
        },
      },
    })
  } catch (error) {
    console.error('Add favorite error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menambahkan favorites' },
      { status: 500 }
    )
  }
}

// DELETE /api/customer/favorites - Remove delivery from favorites
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const favoriteId = searchParams.get('id')
    const deliveryId = searchParams.get('deliveryId')

    // Find customer by email
    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email },
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    let favorite
    
    if (favoriteId) {
      // Delete by favorite ID
      favorite = await prisma.customerFavorite.findFirst({
        where: {
          id: parseInt(favoriteId),
          customerId: customer.id,
        },
      })
    } else if (deliveryId) {
      // Delete by delivery ID
      favorite = await prisma.customerFavorite.findFirst({
        where: {
          deliveryId: parseInt(deliveryId),
          customerId: customer.id,
        },
      })
    }

    if (!favorite) {
      return NextResponse.json(
        { error: 'Favorite tidak ditemukan' },
        { status: 404 }
      )
    }

    // Delete favorite
    await prisma.customerFavorite.delete({
      where: { id: favorite.id },
    })

    return NextResponse.json({
      success: true,
      message: 'Berhasil menghapus dari favorites',
    })
  } catch (error) {
    console.error('Remove favorite error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus favorites' },
      { status: 500 }
    )
  }
}
