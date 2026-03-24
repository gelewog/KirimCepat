import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function generateVoucherCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = 'VCHR-'
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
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
    const { rewardId } = body

    // Validate rewardId
    if (!rewardId || typeof rewardId !== 'number') {
      return NextResponse.json(
        { error: 'Invalid reward ID' },
        { status: 400 }
      )
    }

    // Get reward
    const reward = await prisma.reward.findUnique({
      where: { id: rewardId }
    })

    if (!reward || !reward.isActive) {
      return NextResponse.json(
        { error: 'Reward not found or inactive' },
        { status: 404 }
      )
    }

    // Get customer points
    let customerPoints = await prisma.customerPoints.findUnique({
      where: { customerId: customer.id }
    })

    if (!customerPoints || customerPoints.availablePoints < reward.pointsRequired) {
      return NextResponse.json(
        { error: 'Insufficient points' },
        { status: 400 }
      )
    }

    // Generate voucher code
    const voucherCode = generateVoucherCode()

    // Create redemption and deduct points in transaction
    const [redemption, updatedPoints] = await prisma.$transaction([
      // Create redemption record
      prisma.rewardRedemption.create({
        data: {
          rewardId: reward.id,
          customerId: customer.id,
          voucherCode,
          status: 'ACTIVE'
        }
      }),
      // Deduct points
      prisma.customerPoints.update({
        where: { id: customerPoints.id },
        data: {
          availablePoints: customerPoints.availablePoints - reward.pointsRequired,
          totalPoints: customerPoints.totalPoints - reward.pointsRequired
        }
      }),
      // Create points history
      prisma.pointsHistory.create({
        data: {
          customerId: customer.id,
          pointsId: customerPoints.id,
          type: 'REDEEM',
          amount: -reward.pointsRequired,
          description: `Redeemed reward: ${reward.name}`,
        }
      })
    ])

    return NextResponse.json({ 
      redemption,
      voucherCode,
      reward,
      remainingPoints: updatedPoints.availablePoints
    }, { status: 201 })
  } catch (error) {
    console.error('Error redeeming reward:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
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

    const redemptions = await prisma.rewardRedemption.findMany({
      where: { customerId: customer.id },
      include: { reward: true },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({ redemptions })
  } catch (error) {
    console.error('Error fetching redemptions:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
