import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/item-types - Get available item types/services
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const category = searchParams.get('category')
    const isActive = searchParams.get('isActive')

    const where: any = {}

    if (category) {
      where.category = category
    }

    if (isActive !== null) {
      where.isActive = isActive === 'true'
    } else {
      where.isActive = true // Default to active only
    }

    const itemTypes = await prisma.itemType.findMany({
      where,
      orderBy: [
        { category: 'asc' },
        { basePrice: 'asc' }
      ]
    })

    return NextResponse.json({
      itemTypes: itemTypes.map(item => ({
        id: item.id,
        name: item.name,
        description: item.description,
        category: item.category,
        basePrice: item.basePrice,
        weightMultiplier: item.weightMultiplier,
        isFragile: item.isFragile,
        requiresSpecialHandling: item.requiresSpecialHandling,
        allowedVehicles: item.allowedVehicles,
        minWeight: item.minWeight,
        maxWeight: item.maxWeight,
        handlingInstructions: item.handlingInstructions,
        sampleImage: item.sampleImage,
        usageCount: item.usageCount
      }))
    })
  } catch (error) {
    console.error('Get item types error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
