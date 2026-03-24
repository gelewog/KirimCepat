import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit
    const includeInactive = searchParams.get('includeInactive') === 'true'

    const where = {
      ...(search ? {
        OR: [
          { name: { contains: search, mode: 'insensitive' as const } },
          { description: { contains: search, mode: 'insensitive' as const } },
        ]
      } : {}),
      ...(!includeInactive ? { isActive: true } : {}),
    }

    const [items, total] = await Promise.all([
      prisma.itemType.findMany({
        where,
        skip,
        take: limit,
        orderBy: { name: 'asc' },
      }),
      prisma.itemType.count({ where }),
    ])

    // Transform items to match the expected format
    const transformedItems = items.map((item: any) => ({
      ...item,
      allowedVehicles: item.allowedVehicles ? String(item.allowedVehicles).split(',') : [],
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }))

    return NextResponse.json({
      items: transformedItems,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    console.error('Get items error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      description,
      category,
      basePrice,
      weightMultiplier,
      isFragile,
      requiresSpecialHandling,
      allowedVehicles,
      minWeight,
      maxWeight,
      handlingInstructions,
      sampleImage,
    } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Nama jenis barang wajib diisi' },
        { status: 400 }
      )
    }

    // Check if name already exists
    const existingItem = await prisma.itemType.findUnique({
      where: { name },
    })

    if (existingItem) {
      return NextResponse.json(
        { error: 'Jenis barang dengan nama ini sudah ada' },
        { status: 400 }
      )
    }

    // Convert array to string for allowedVehicles
    const vehiclesString = Array.isArray(allowedVehicles) 
      ? allowedVehicles.join(',') 
      : 'motor,mobil,pickup'

    const item = await prisma.itemType.create({
      data: {
        name,
        description: description || null,
        category: category || 'Lainnya',
        basePrice: basePrice || 15000,
        weightMultiplier: weightMultiplier || 1.0,
        isFragile: isFragile || false,
        requiresSpecialHandling: requiresSpecialHandling || false,
        allowedVehicles: vehiclesString,
        minWeight: minWeight || 0,
        maxWeight: maxWeight || 50,
        handlingInstructions: handlingInstructions || null,
        sampleImage: sampleImage || null,
      } as any,
    })

    // Transform response to match UI format
    const transformedItem = {
      ...item,
      allowedVehicles: (item as any).allowedVehicles ? String((item as any).allowedVehicles).split(',') : [],
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }

    return NextResponse.json(transformedItem, { status: 201 })
  } catch (error) {
    console.error('Create item error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
