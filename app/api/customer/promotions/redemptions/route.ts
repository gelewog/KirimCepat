import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/customer/promotions/redemptions - Get user's redeemed promotions
export async function GET(request: NextRequest) {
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

    // Fetch user's redemptions with promotion details
    const redemptions = await prisma.promotionRedemption.findMany({
      where: {
        customerId: customer.id
      },
      include: {
        promotion: true
      },
      orderBy: {
        redeemedAt: 'desc'
      }
    })

    // Transform to frontend format
    const redeemedPromos = redemptions.map(redemption => ({
      id: redemption.promotion.id,
      code: redemption.promotion.code,
      title: redemption.promotion.title,
      description: redemption.promotion.description,
      discountType: redemption.promotion.discountType,
      discountValue: redemption.promotion.discountValue,
      minPurchase: redemption.promotion.minPurchase,
      maxDiscount: redemption.promotion.maxDiscount,
      startDate: redemption.promotion.startDate.toISOString(),
      endDate: redemption.promotion.endDate.toISOString(),
      usageLimit: redemption.promotion.usageLimit,
      usageCount: redemption.promotion.usageCount,
      isActive: redemption.promotion.isActive,
      applicableServices: redemption.promotion.applicableServices 
        ? JSON.parse(redemption.promotion.applicableServices) 
        : null,
      redeemedAt: redemption.redeemedAt.toISOString()
    }))

    return NextResponse.json({ redemptions: redeemedPromos })
  } catch (error) {
    console.error('Get redemptions error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
