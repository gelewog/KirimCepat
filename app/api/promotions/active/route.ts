import { NextRequest, NextResponse } from 'next/server'

// GET /api/promotions/active - Get active promotions (public)
export async function GET(request: NextRequest) {
  try {
    // Return demo/seed promotions - Promotion model not in Prisma client
    // In production, this would fetch from database Promotion table
    const demoPromos = [
      {
        id: 'promo-1',
        title: 'Diskon 20% Ongkir',
        description: 'Kirim paket pertama Anda dengan diskon 20%',
        image: '',
        discount: '20%',
        discountValue: 20,
        discountType: 'PERCENTAGE',
        code: 'HEMAT20',
        minPurchase: 0,
        maxDiscount: 10000,
        startDate: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'promo-2',
        title: 'Gratis Biaya Admin',
        description: 'Nikmati gratis biaya admin untuk transaksi bulan ini',
        image: '',
        discount: '100%',
        discountValue: 100,
        discountType: 'PERCENTAGE',
        code: 'FREEADMIN',
        minPurchase: 50000,
        maxDiscount: 5000,
        startDate: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        id: 'promo-3',
        title: 'Cashback 10%',
        description: 'Dapatkan cashback 10% untuk setiap pengiriman',
        image: '',
        discount: '10%',
        discountValue: 10,
        discountType: 'PERCENTAGE',
        code: 'CASHBACK10',
        minPurchase: 0,
        maxDiscount: 50000,
        startDate: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]

    return NextResponse.json({ promos: demoPromos })
  } catch (error) {
    console.error('Get active promotions error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
