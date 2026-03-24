import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Helper: Calculate distance using Haversine formula
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

// Get system config (with auto-creation if not exists)
async function getSystemConfig(key: string, defaultValue: string = '0'): Promise<string> {
  let config = await prisma.systemConfig.findUnique({
    where: { key }
  })
  
  // Auto-create config if not exists with default value
  if (!config) {
    await prisma.systemConfig.create({
      data: {
        key,
        value: defaultValue,
        category: key.includes('commission') || key.includes('courier') ? 'commission' : 'pricing',
        isPublic: false
      }
    }).catch(console.error)
    return defaultValue
  }
  
  return config.value || defaultValue
}

// Initialize default pricing configs on first run
async function initializeDefaultConfigs() {
  const defaultConfigs = [
    { key: 'base_price', value: '10000', category: 'pricing' },
    { key: 'price_per_kg', value: '2000', category: 'pricing' },
    { key: 'price_per_km', value: '500', category: 'pricing' },
    { key: 'insurance_rate', value: '0.5', category: 'pricing' },
    { key: 'cod_fee_percent', value: '2.5', category: 'pricing' },
    { key: 'priority_fee', value: '15000', category: 'pricing' },
    { key: 'courier_commission_rate', value: '70', category: 'commission' },
    { key: 'courier_distance_fee_per_km', value: '200', category: 'commission' },
    { key: 'min_withdraw', value: '50000', category: 'withdrawal' },
  ]

  for (const config of defaultConfigs) {
    const existing = await prisma.systemConfig.findUnique({
      where: { key: config.key }
    })
    
    if (!existing) {
      await prisma.systemConfig.create({
        data: {
          key: config.key,
          value: config.value,
          category: config.category,
          isPublic: false
        }
      }).catch(console.error)
    }
  }
}

export async function POST(request: NextRequest) {
  try {
    // Initialize default pricing configs if not exists
    await initializeDefaultConfigs()
    const body = await request.json()
    const { 
      originCity,
      destinationCity,
      originLat,
      originLng,
      destLat,
      destLng,
      weight,
      serviceType,
      packageValue,
      isCOD,
      codAmount,
      packagingType,
      isPriority,
      isInsurance,
      promoCode
    } = body

    // Get default values from system config
    const defaultBasePrice = parseFloat(await getSystemConfig('base_price') || '10000')
    const defaultPricePerKg = parseFloat(await getSystemConfig('price_per_kg') || '2000')
    const defaultPricePerKm = parseFloat(await getSystemConfig('price_per_km') || '500')
    const insuranceRate = parseFloat(await getSystemConfig('insurance_rate') || '0.5')
    const codFeePercent = parseFloat(await getSystemConfig('cod_fee_percent') || '2.5')
    const priorityFee = parseFloat(await getSystemConfig('priority_fee') || '15000')
    const packagingCosts: Record<string, number> = {
      'BOX': 10000,
      'ENVELOPE': 2000,
      'KEMASAN_UMUM': 5000,
      'KEMASAN_BESAR': 15000
    }

    // Calculate distance from coordinates
    let distance = 0
    if (originLat && originLng && destLat && destLng) {
      distance = calculateDistance(originLat, originLng, destLat, destLng)
    }

    // Get rate from database if exists
    let basePrice = defaultBasePrice
    let pricePerKg = defaultPricePerKg
    let pricePerKm = defaultPricePerKm || 0
    let estimatedDays = 3

    if (originCity && destinationCity) {
      const rate = await prisma.deliveryRate.findFirst({
        where: {
          OR: [
            { originCity: { contains: originCity } },
            { originCity: { equals: originCity } }
          ],
          AND: {
            OR: [
              { destinationCity: { contains: destinationCity } },
              { destinationCity: { equals: destinationCity } }
            ]
          },
          serviceType: serviceType || 'REGULER',
          isActive: true
        }
      })

      if (rate) {
        basePrice = rate.basePrice
        pricePerKg = rate.pricePerKg
        pricePerKm = rate.pricePerKm || 0
        estimatedDays = rate.estimatedDays
      }
    }

    // Calculate shipping cost
    const shippingCost = basePrice + (pricePerKg * weight) + (pricePerKm * distance)

    // Calculate additional costs
    let insuranceCost = 0
    if (isInsurance && packageValue) {
      insuranceCost = (insuranceRate / 100) * parseFloat(packageValue)
    }

    let codFee = 0
    if (isCOD && codAmount) {
      codFee = (codFeePercent / 100) * parseFloat(codAmount)
    }

    let packagingCost = 0
    if (packagingType && packagingCosts[packagingType]) {
      packagingCost = packagingCosts[packagingType]
    }

    let priorityCost = 0
    if (isPriority) {
      priorityCost = priorityFee
    }

    // Calculate promo discount
    let promoDiscount = 0
    if (promoCode) {
      const promo = await prisma.promotion.findUnique({
        where: { code: promoCode.toUpperCase() }
      })

      if (promo && promo.isActive) {
        const now = new Date()
        if (promo.startDate <= now && promo.endDate >= now) {
          const totalBeforePromo = shippingCost + insuranceCost + packagingCost + priorityCost
          
          if (totalBeforePromo >= promo.minPurchase) {
            if (promo.discountType === 'PERCENTAGE') {
              promoDiscount = (promo.discountValue / 100) * totalBeforePromo
              if (promo.maxDiscount && promoDiscount > promo.maxDiscount) {
                promoDiscount = promo.maxDiscount
              }
            } else {
              promoDiscount = promo.discountValue
            }
          }
        }
      }
    }

    // Calculate total
    const subtotal = shippingCost + insuranceCost + codFee + packagingCost + priorityCost
    const total = subtotal - promoDiscount

    return NextResponse.json({
      success: true,
      breakdown: {
        shippingCost: Math.round(shippingCost),
        insuranceCost: Math.round(insuranceCost),
        codFee: Math.round(codFee),
        packagingCost: Math.round(packagingCost),
        priorityCost: Math.round(priorityCost),
        promoDiscount: Math.round(promoDiscount),
        subtotal: Math.round(subtotal),
        total: Math.round(total)
      },
      details: {
        basePrice,
        pricePerKg,
        pricePerKm: pricePerKm || 0,
        weight,
        distance: Math.round(distance * 10) / 10,
        estimatedDays,
        serviceType: serviceType || 'REGULER'
      }
    })
  } catch (error) {
    console.error('Error calculating delivery cost:', error)
    return NextResponse.json(
      { error: 'Failed to calculate delivery cost' },
      { status: 500 }
    )
  }
}
