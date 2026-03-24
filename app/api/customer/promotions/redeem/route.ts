import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/customer/promotions/redeem - Redeem a promo code
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get customer from user
    const customer = await prisma.customer.findUnique({
      where: { userId: Number(session.user.id) }
    })

    if (!customer) {
      return NextResponse.json({ error: 'Customer not found' }, { status: 404 })
    }

    // Get request body
    const body = await request.json()
    const { promoCode } = body

    if (!promoCode) {
      return NextResponse.json({ error: 'Kode promo diperlukan' }, { status: 400 })
    }

    // Find the promotion
    const promotion = await prisma.promotion.findUnique({
      where: { code: promoCode.toUpperCase() }
    })

    if (!promotion) {
      return NextResponse.json({ error: 'Kode promo tidak valid' }, { status: 404 })
    }

    // Check if promotion is active
    const now = new Date()
    if (!promotion.isActive) {
      return NextResponse.json({ error: 'Promo tidak aktif' }, { status: 400 })
    }

    if (now < promotion.startDate) {
      return NextResponse.json({ error: 'Promo belum dimulai' }, { status: 400 })
    }

    if (now > promotion.endDate) {
      return NextResponse.json({ error: 'Promo sudah berakhir' }, { status: 400 })
    }

    // Check usage limit
    if (promotion.usageLimit !== null && promotion.usageCount >= promotion.usageLimit) {
      return NextResponse.json({ error: 'Kuota promo sudah habis' }, { status: 400 })
    }

    // Check if user already redeemed this promo
    const existingRedemption = await prisma.promotionRedemption.findUnique({
      where: {
        promotionId_customerId: {
          promotionId: promotion.id,
          customerId: customer.id
        }
      }
    })

    if (existingRedemption) {
      return NextResponse.json({ error: 'Anda sudah mengklaim promo ini' }, { status: 400 })
    }

    // Create redemption and increment usage count in transaction
    const [redemption] = await prisma.$transaction([
      prisma.promotionRedemption.create({
        data: {
          promotionId: promotion.id,
          customerId: customer.id
        }
      })
    ])

    // Increment usage count after redemption
    await prisma.promotion.update({
      where: { id: promotion.id },
      data: {
        usageCount: promotion.usageCount + 1
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Promo berhasil diklaim!',
      redemption: {
        id: redemption.id,
        promoCode: promotion.code,
        title: promotion.title,
        redeemedAt: redemption.redeemedAt.toISOString()
      }
    })
  } catch (error) {
    console.error('Redeem promo error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
