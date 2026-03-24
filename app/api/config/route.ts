import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'SUPER_ADMIN' && session.user.role !== 'ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const includePrivate = searchParams.get('includePrivate') === 'true'

    const where: any = {}

    if (category) {
      where.category = category
    }

    // Get all configs (including private) for admin panel
    const configs = await prisma.systemConfig.findMany({
      orderBy: [{ category: 'asc' }, { key: 'asc' }],
    })

    return NextResponse.json({ configs })
  } catch (error) {
    console.error('Get configs error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { key, value, category, isPublic } = body

    if (!key || value === undefined) {
      return NextResponse.json(
        { error: 'Key dan value wajib diisi' },
        { status: 400 }
      )
    }

    // Check if key already exists
    const existing = await prisma.systemConfig.findUnique({
      where: { key },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'Config dengan key ini sudah ada' },
        { status: 400 }
      )
    }

    const config = await prisma.systemConfig.create({
      data: {
        key,
        value,
        category: category || 'general',
        isPublic: isPublic || false,
      },
    })

    return NextResponse.json(config, { status: 201 })
  } catch (error) {
    console.error('Create config error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
