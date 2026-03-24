import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Helper to calculate tier based on lifetime points
function calculateTier(lifetimePoints: number): string {
  if (lifetimePoints >= 50000) return 'Platinum'
  if (lifetimePoints >= 20000) return 'Gold'
  if (lifetimePoints >= 5000) return 'Silver'
  return 'Bronze'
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

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const activeOnly = searchParams.get('active') !== 'false'

    // Build where clause
    const where: any = {}
    if (activeOnly) {
      where.isActive = true
    }
    if (category) {
      where.category = category
    }

    // Filter out expired rewards
    where.OR = [
      { validUntil: null },
      { validUntil: { gte: new Date() } }
    ]

    const rewards = await prisma.reward.findMany({
      where,
      orderBy: { pointsRequired: 'asc' }
    })

    return NextResponse.json({ rewards })
  } catch (error) {
    console.error('Error fetching rewards:', error)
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

    const body = await request.json()
    const { name, description, pointsRequired, discountType, discountValue, minOrderValue, validUntil, category } = body

    if (!name || !discountType || discountValue === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const reward = await prisma.reward.create({
      data: {
        name,
        description: description || '',
        pointsRequired: pointsRequired || 0,
        discountType,
        discountValue,
        minOrderValue: minOrderValue || 0,
        validUntil: validUntil ? new Date(validUntil) : null,
        category: category || 'general',
        isActive: true
      }
    })

    return NextResponse.json({ reward }, { status: 201 })
  } catch (error) {
    console.error('Error creating reward:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
