import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - List all delivery rates
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! }
    })

    if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search')
    const serviceType = searchParams.get('serviceType')
    const isActive = searchParams.get('isActive')

    const where: any = {}

    if (search) {
      where.OR = [
        { originCity: { contains: search } },
        { destinationCity: { contains: search } }
      ]
    }

    if (serviceType) {
      where.serviceType = serviceType
    }

    if (isActive !== null) {
      where.isActive = isActive === 'true'
    }

    const rates = await prisma.deliveryRate.findMany({
      where,
      orderBy: [
        { originCity: 'asc' },
        { destinationCity: 'asc' },
        { serviceType: 'asc' }
      ]
    })

    return NextResponse.json({ rates })
  } catch (error) {
    console.error('Error fetching rates:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Create new rate
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! }
    })

    if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { originCity, destinationCity, serviceType, basePrice, pricePerKg, pricePerKm, estimatedDays, isActive } = body

    if (!originCity || !destinationCity || !serviceType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if rate already exists
    const existingRate = await prisma.deliveryRate.findFirst({
      where: {
        originCity: { equals: originCity },
        destinationCity: { equals: destinationCity },
        serviceType
      }
    })

    if (existingRate) {
      return NextResponse.json({ error: 'Tarif sudah ada untuk route ini' }, { status: 409 })
    }

    const rate = await prisma.deliveryRate.create({
      data: {
        originCity,
        destinationCity,
        serviceType,
        basePrice: basePrice || 10000,
        pricePerKg: pricePerKg || 2000,
        pricePerKm: pricePerKm || 0,
        estimatedDays: estimatedDays || 3,
        isActive: isActive !== undefined ? isActive : true
      }
    })

    return NextResponse.json({ rate }, { status: 201 })
  } catch (error) {
    console.error('Error creating rate:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PUT - Update rate
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! }
    })

    if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Rate ID required' }, { status: 400 })
    }

    const body = await request.json()

    const rate = await prisma.deliveryRate.update({
      where: { id: parseInt(id) },
      data: body
    })

    return NextResponse.json({ rate })
  } catch (error) {
    console.error('Error updating rate:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE - Delete rate
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email! }
    })

    if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json({ error: 'Rate ID required' }, { status: 400 })
    }

    await prisma.deliveryRate.delete({
      where: { id: parseInt(id) }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting rate:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
