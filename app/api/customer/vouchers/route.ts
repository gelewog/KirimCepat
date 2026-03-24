import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const prisma = new PrismaClient()

// GET - Fetch all vouchers for the logged-in customer
export async function GET(request: NextRequest) {
  try {
    // 1. Verify authentication
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Silakan login terlebih dahulu' }, 
        { status: 401 }
      )
    }

    // 2. Get customer by userId
    const customer = await prisma.customer.findUnique({
      where: { userId: parseInt(session.user.id as string) }
    })

    if (!customer) {
      return NextResponse.json({ vouchers: [] })
    }

    // 3. Fetch customer vouchers from database
    const customerVouchers = await prisma.customerVoucher.findMany({
      where: {
        customerId: customer.id
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // 4. Fetch promotion redemptions (vouchers from promotions)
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

    // 5. Transform customer vouchers
    const transformedCustomerVouchers = customerVouchers.map(v => ({
      id: v.id,
      code: v.code,
      title: v.title,
      description: v.description,
      discountType: v.discountType,
      discountValue: v.discountValue,
      minPurchase: v.minPurchase,
      maxDiscount: v.maxDiscount,
      validUntil: v.validUntil.toISOString(),
      isUsed: v.isUsed,
      usedAt: v.usedAt?.toISOString() || null,
      source: 'customer_voucher' as const
    }))

    // 6. Transform promotion redemptions
    const transformedRedemptions = redemptions.map(r => {
      return {
        id: r.id,
        code: r.promotion?.code || '',
        title: r.promotion?.title || 'Promosi',
        description: r.promotion?.description,
        discountType: r.promotion?.discountType || 'PERCENTAGE',
        discountValue: r.promotion?.discountValue || 0,
        minPurchase: r.promotion?.minPurchase || 0,
        maxDiscount: r.promotion?.maxDiscount,
        validUntil: (r.promotion?.endDate || new Date()).toISOString(),
        isUsed: false, // Redemption is not used yet
        usedAt: null,
        source: 'promotion' as const
      }
    })

    // 7. Combine and return
    const allVouchers = [...transformedCustomerVouchers, ...transformedRedemptions]
    
    // Sort by created date (newest first)
    allVouchers.sort((a, b) => new Date(b.validUntil).getTime() - new Date(a.validUntil).getTime())

    return NextResponse.json({ vouchers: allVouchers })
  } catch (error) {
    console.error('Error fetching vouchers:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    )
  }
}

// POST - Claim a new voucher (from promotion)
export async function POST(request: NextRequest) {
  try {
    // 1. Verify authentication
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized - Silakan login terlebih dahulu' }, 
        { status: 401 }
      )
    }

    const body = await request.json()
    const { promotionId, code } = body

    // 2. Validate input
    if (!promotionId && !code) {
      return NextResponse.json(
        { error: 'Promotion ID atau kode voucher wajib diisi' },
        { status: 400 }
      )
    }

    // 3. Get customer
    const customer = await prisma.customer.findUnique({
      where: { userId: parseInt(session.user.id as string) }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Data customer tidak ditemukan' },
        { status: 404 }
      )
    }

    // 4. If claiming by promotion ID
    if (promotionId) {
      const promotion = await prisma.promotion.findUnique({
        where: { id: parseInt(promotionId) }
      })

      if (!promotion) {
        return NextResponse.json(
          { error: 'Promosi tidak ditemukan' },
          { status: 404 }
        )
      }

      if (!promotion.isActive) {
        return NextResponse.json(
          { error: 'Promosi ini sudah tidak aktif' },
          { status: 400 }
        )
      }

      const now = new Date()
      if (new Date(promotion.startDate) > now) {
        return NextResponse.json(
          { error: 'Promosi belum dimulai' },
          { status: 400 }
        )
      }

      if (new Date(promotion.endDate) < now) {
        return NextResponse.json(
          { error: 'Promosi sudah berakhir' },
          { status: 400 }
        )
      }

      // Check usage limit
      if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
        return NextResponse.json(
          { error: 'Kuota promo sudah habis' },
          { status: 400 }
        )
      }

      // Check if customer already claimed this promotion
      const existingRedemption = await prisma.promotionRedemption.findUnique({
        where: {
          promotionId_customerId: {
            promotionId: promotion.id,
            customerId: customer.id
          }
        }
      })

      if (existingRedemption) {
        return NextResponse.json(
          { error: 'Anda sudah mengklaim promo ini sebelumnya' },
          { status: 400 }
        )
      }

      // Create redemption and increment usage count
      await prisma.$transaction(async (tx) => {
        await tx.promotionRedemption.create({
          data: {
            promotionId: promotion.id,
            customerId: customer.id
          }
        })

        await tx.promotion.update({
          where: { id: promotion.id },
          data: { usageCount: { increment: 1 } }
        })
      })

      return NextResponse.json({
        message: 'Voucher berhasil diklaim!',
        voucher: {
          code: promotion.code,
          title: promotion.title
        }
      }, { status: 201 })
    }

    // 5. If claiming by voucher code (customer voucher)
    if (code) {
      // This would be for manually adding a voucher code
      // For now, return a message that this feature is not available
      return NextResponse.json(
        { error: 'Fitur klaim dengan kode belum tersedia. Silakan klaim dari halaman promosi.' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error claiming voucher:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan pada server' },
      { status: 500 }
    )
  }
}
