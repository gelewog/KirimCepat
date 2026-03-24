import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } }
      ]
    } : {}

    const [series, total] = await Promise.all([
      prisma.blogSeries.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { [sortBy]: sortOrder },
        include: {
          _count: {
            select: { posts: true }
          }
        }
      }),
      prisma.blogSeries.count({ where })
    ])

    return NextResponse.json({
      success: true,
      data: series,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching series:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch series'
    }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, coverImage, color } = body

    if (!name) {
      return NextResponse.json({
        success: false,
        error: 'Name is required'
      }, { status: 400 })
    }

    // Generate slug from name
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()

    // Check if slug already exists
    const existing = await prisma.blogSeries.findUnique({
      where: { slug }
    })

    const finalSlug = existing ? `${slug}-${Date.now()}` : slug

    const series = await prisma.blogSeries.create({
      data: {
        name,
        slug: finalSlug,
        description,
        coverImage,
        color: color || '#06b6d4'
      }
    })

    return NextResponse.json({
      success: true,
      data: series
    })
  } catch (error) {
    console.error('Error creating series:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to create series'
    }, { status: 500 })
  }
}
