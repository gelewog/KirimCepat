import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    // Get pickup requests with pagination
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    const [requests, total] = await Promise.all([
      prisma.pickupRequest.findMany({
        where: { customerId: customer.id },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.pickupRequest.count({
        where: { customerId: customer.id }
      })
    ])

    return NextResponse.json({
      requests,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching pickup requests:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { 
      addressId,
      pickupDate,
      pickupTimeSlot,
      isExpress,
      contactName,
      contactPhone,
      pickupAddress,
      pickupCity,
      pickupProvince,
      pickupPostalCode,
      estimatedPackages,
      notes
    } = body

    // Validate required fields
    if (!pickupDate || !pickupTimeSlot || !contactName || !contactPhone || !pickupAddress) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create pickup request
    const pickupRequest = await prisma.pickupRequest.create({
      data: {
        customerId: customer.id,
        addressId: addressId || null,
        pickupDate: new Date(pickupDate),
        pickupTimeSlot,
        isExpress: isExpress || false,
        contactName,
        contactPhone,
        pickupAddress,
        pickupCity: pickupCity || '',
        pickupProvince: pickupProvince || '',
        pickupPostalCode: pickupPostalCode || '',
        estimatedPackages: estimatedPackages || 1,
        notes: notes || '',
        status: 'PENDING'
      }
    })

    return NextResponse.json({ 
      request: pickupRequest,
      message: 'Pickup request created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating pickup request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const customer = await prisma.customer.findFirst({
      where: { email: session.user.email }
    })

    if (!customer) {
      return NextResponse.json(
        { error: 'Customer not found' },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { requestId, status, notes } = body

    if (!requestId) {
      return NextResponse.json(
        { error: 'Request ID is required' },
        { status: 400 }
      )
    }

    // Verify ownership
    const existingRequest = await prisma.pickupRequest.findFirst({
      where: {
        id: requestId,
        customerId: customer.id
      }
    })

    if (!existingRequest) {
      return NextResponse.json(
        { error: 'Pickup request not found' },
        { status: 404 }
      )
    }

    // Only allow cancellation by customer
    if (status === 'CANCELLED' && existingRequest.status === 'PENDING') {
      const updatedRequest = await prisma.pickupRequest.update({
        where: { id: requestId },
        data: { 
          status: 'CANCELLED',
          notes: notes || existingRequest.notes
        }
      })
      return NextResponse.json({ request: updatedRequest })
    }

    return NextResponse.json(
      { error: 'Cannot update request status' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error updating pickup request:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
