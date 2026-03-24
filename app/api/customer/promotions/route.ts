import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Check if user is authenticated
    const isAuthenticated = !!session && !!session.user
    
    const now = new Date()

    // Fetch active promotions from database
    const promotions = await prisma.promotion.findMany({
      where: {
        isActive: true,
        startDate: { lte: now },
        endDate: { gte: now }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50 // Increased limit for better UX
    })

    // Transform to frontend format - matching Promo interface exactly
    const promos = promotions.map(promo => ({
      id: promo.id, // number
      code: promo.code,
      title: promo.title,
      description: promo.description || '',
      discountType: promo.discountType, // PERCENTAGE or FIXED
      discountValue: promo.discountValue,
      minPurchase: promo.minPurchase,
      maxDiscount: promo.maxDiscount, // can be null
      startDate: promo.startDate.toISOString(),
      endDate: promo.endDate.toISOString(),
      usageLimit: promo.usageLimit, // can be null
      usageCount: promo.usageCount,
      isActive: promo.isActive,
      applicableServices: promo.applicableServices ? JSON.parse(promo.applicableServices) : null
    }))

    // Return empty array if no promotions (no mock data)
    return NextResponse.json({ promotions: promos })
  } catch (error) {
    console.error('Get promotions error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
