import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ id: string }>
}

export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const itemId = parseInt(id)
    if (isNaN(itemId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
    }

    const item = await prisma.itemType.findUnique({
      where: { id: itemId },
    })

    if (!item) {
      return NextResponse.json({ error: 'Jenis barang tidak ditemukan' }, { status: 404 })
    }

    // Transform to match UI expectations
    const itemAny = item as any
    const transformedItem = {
      ...item,
      category: itemAny.category || 'Lainnya',
      basePrice: itemAny.basePrice || 15000,
      weightMultiplier: itemAny.weightMultiplier || 1,
      isFragile: itemAny.isFragile || false,
      requiresSpecialHandling: itemAny.requiresSpecialHandling || false,
      allowedVehicles: itemAny.allowedVehicles ? String(itemAny.allowedVehicles).split(',') : ['motor', 'mobil', 'pickup'],
      minWeight: itemAny.minWeight || 0,
      maxWeight: itemAny.maxWeight || 50,
      handlingInstructions: itemAny.handlingInstructions || null,
      sampleImage: itemAny.sampleImage || null,
      usageCount: itemAny.usageCount || 0,
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    }

    return NextResponse.json(transformedItem)
  } catch (error) {
    console.error('Get item error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const itemId = parseInt(id)
    if (isNaN(itemId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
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
      isActive 
    } = body

    const existingItem = await prisma.itemType.findUnique({
      where: { id: itemId },
    })

    if (!existingItem) {
      return NextResponse.json({ error: 'Jenis barang tidak ditemukan' }, { status: 404 })
    }

    // Check if new name already exists (if name is being changed)
    if (name && name !== existingItem.name) {
      const nameExists = await prisma.itemType.findUnique({
        where: { name },
      })
      if (nameExists) {
        return NextResponse.json(
          { error: 'Jenis barang dengan nama ini sudah ada' },
          { status: 400 }
        )
      }
    }

    // Convert array to string for allowedVehicles
    const vehiclesString = Array.isArray(allowedVehicles) 
      ? allowedVehicles.join(',') 
      : undefined

    const itemAny = existingItem as any
    
    const item = await prisma.itemType.update({
      where: { id: itemId },
      data: {
        name: name || existingItem.name,
        description: description !== undefined ? description : existingItem.description,
        category: category !== undefined ? category : (itemAny.category || 'Lainnya'),
        basePrice: basePrice !== undefined ? basePrice : (itemAny.basePrice || 15000),
        weightMultiplier: weightMultiplier !== undefined ? weightMultiplier : (itemAny.weightMultiplier || 1),
        isFragile: isFragile !== undefined ? isFragile : (itemAny.isFragile || false),
        requiresSpecialHandling: requiresSpecialHandling !== undefined ? requiresSpecialHandling : (itemAny.requiresSpecialHandling || false),
        allowedVehicles: vehiclesString || itemAny.allowedVehicles || 'motor,mobil,pickup',
        minWeight: minWeight !== undefined ? minWeight : (itemAny.minWeight || 0),
        maxWeight: maxWeight !== undefined ? maxWeight : (itemAny.maxWeight || 50),
        handlingInstructions: handlingInstructions !== undefined ? handlingInstructions : (itemAny.handlingInstructions || null),
        sampleImage: sampleImage !== undefined ? sampleImage : (itemAny.sampleImage || null),
        isActive: isActive !== undefined ? isActive : existingItem.isActive,
      } as any,
    })

    // Transform response
    const updatedItem = item as any
    const transformedItem = {
      ...updatedItem,
      allowedVehicles: updatedItem.allowedVehicles ? String(updatedItem.allowedVehicles).split(',') : [],
      createdAt: updatedItem.createdAt.toISOString(),
      updatedAt: updatedItem.updatedAt.toISOString(),
    }

    return NextResponse.json(transformedItem)
  } catch (error) {
    console.error('Update item error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteParams
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const itemId = parseInt(id)
    if (isNaN(itemId)) {
      return NextResponse.json({ error: 'Invalid ID' }, { status: 400 })
    }

    const existingItem = await prisma.itemType.findUnique({
      where: { id: itemId },
    })

    if (!existingItem) {
      return NextResponse.json({ error: 'Jenis barang tidak ditemukan' }, { status: 404 })
    }

    await prisma.itemType.delete({
      where: { id: itemId },
    })

    return NextResponse.json({ message: 'Jenis barang berhasil dihapus' })
  } catch (error) {
    console.error('Delete item error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
