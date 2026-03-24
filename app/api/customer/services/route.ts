import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Default services when database model doesn't exist
const DEFAULT_SERVICES = [
  {
    id: 'economy',
    name: 'Economy',
    description: 'Pengiriman hemat 3-4 hari kerja',
    estimatedDays: '3-4',
    icon: 'package',
    isActive: true
  },
  {
    id: 'reguler',
    name: 'Reguler',
    description: 'Pengiriman reguler dengan estimasi 2-3 hari',
    estimatedDays: '2-3',
    icon: 'truck',
    isActive: true
  },
  {
    id: 'express',
    name: 'Express',
    description: 'Pengiriman express dengan estimasi 1 hari',
    estimatedDays: '1',
    icon: 'zap',
    isActive: true
  },
  {
    id: 'sameday',
    name: 'Same Day',
    description: 'Pengiriman di hari yang sama',
    estimatedDays: '0',
    icon: 'clock',
    isActive: true
  },
  {
    id: 'cargo',
    name: 'Kargo',
    description: 'Pengiriman barang berat dan besar',
    estimatedDays: '5-7',
    icon: 'box',
    isActive: true
  }
]

// GET /api/customer/services - Get available delivery services
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Try to get services from database, fall back to defaults if model doesn't exist
    let services = []
    try {
      // Check if deliveryService model exists
      if (prisma.deliveryService) {
        services = await prisma.deliveryService.findMany({
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' }
        })
      }
    } catch (dbError) {
      // Model doesn't exist or other DB error - use defaults
      console.warn('DeliveryService model not found, using defaults')
    }

    // If no services in DB, return default services
    if (!services || services.length === 0) {
      return NextResponse.json({
        services: DEFAULT_SERVICES
      })
    }

    return NextResponse.json({
      services: services.map(service => ({
        id: service.id,
        name: service.name,
        description: service.description,
        estimatedDays: service.estimatedDays?.toString() || '2-3',
        icon: service.icon || 'truck',
        isActive: service.isActive
      }))
    })
  } catch (error) {
    console.error('Get services error:', error)
    // Return default services on error
    return NextResponse.json({
      services: DEFAULT_SERVICES
    })
  }
}
