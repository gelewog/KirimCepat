import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Helper to calculate tier based on lifetime points
function calculateTier(lifetimePoints: number): { tier: string, benefits: string[] } {
  if (lifetimePoints >= 50000) {
    return { tier: 'Platinum', benefits: ['5% bonus points', 'Dedicated manager', 'Free insurance', 'All Gold benefits'] }
  }
  if (lifetimePoints >= 20000) {
    return { tier: 'Gold', benefits: ['3% bonus points', 'VIP support', 'Free express shipping', 'Exclusive deals'] }
  }
  if (lifetimePoints >= 5000) {
    return { tier: 'Silver', benefits: ['2% bonus points', 'Priority support', 'Free packaging'] }
  }
  return { tier: 'Bronze', benefits: ['1% bonus points', 'Birthday优惠', 'Basic support'] }
}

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

    // Get or create customer points
    let customerPoints = await prisma.customerPoints.findUnique({
      where: { customerId: customer.id }
    })

    if (!customerPoints) {
      customerPoints = await prisma.customerPoints.create({
        data: {
          customerId: customer.id,
          totalPoints: 0,
          availablePoints: 0,
          lifetimePoints: 0
        }
      })
    }

    // Calculate tier
    const { tier, benefits } = calculateTier(customerPoints.lifetimePoints)
    
    const nextTierPoints: Record<string, number> = {
      Bronze: 5000,
      Silver: 20000,
      Gold: 50000,
      Platinum: 0
    }

    const nextTier: Record<string, string> = {
      Bronze: 'Silver',
      Silver: 'Gold',
      Gold: 'Platinum',
      Platinum: ''
    }

    return NextResponse.json({
      totalPoints: customerPoints.totalPoints,
      availablePoints: customerPoints.availablePoints,
      lifetimePoints: customerPoints.lifetimePoints,
      tierName: tier,
      tierBenefits: benefits,
      nextTierName: nextTier[tier] || null,
      pointsToNextTier: nextTier[tier] ? nextTierPoints[nextTier[tier]] - customerPoints.lifetimePoints : null
    })
  } catch (error) {
    console.error('Error fetching customer points:', error)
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
    const { points, type, description, orderId } = body

    if (!points || !type || !description) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get or create customer points
    let customerPoints = await prisma.customerPoints.findUnique({
      where: { customerId: customer.id }
    })

    if (!customerPoints) {
      customerPoints = await prisma.customerPoints.create({
        data: {
          customerId: customer.id,
          totalPoints: 0,
          availablePoints: 0,
          lifetimePoints: 0
        }
      })
    }

    // Update points based on type
    const isEarning = type === 'EARN' || type === 'BONUS'
    const pointsValue = Math.abs(parseInt(points))
    const newAvailable = isEarning 
      ? customerPoints.availablePoints + pointsValue 
      : Math.max(0, customerPoints.availablePoints - pointsValue)
    const newLifetime = isEarning 
      ? customerPoints.lifetimePoints + pointsValue 
      : customerPoints.lifetimePoints

    const [updatedPoints, history] = await Promise.all([
      prisma.customerPoints.update({
        where: { id: customerPoints.id },
        data: {
          availablePoints: newAvailable,
          totalPoints: newAvailable,
          lifetimePoints: newLifetime
        }
      }),
      prisma.pointsHistory.create({
        data: {
          customerId: customer.id,
          pointsId: customerPoints.id,
          type,
          amount: isEarning ? pointsValue : -pointsValue,
          description,
          orderId: orderId || null
        }
      })
    ])

    return NextResponse.json({ 
      points: updatedPoints,
      history
    }, { status: 201 })
  } catch (error) {
    console.error('Error updating customer points:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
