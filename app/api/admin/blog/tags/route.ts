import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - List all tags with pagination and sorting
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const search = searchParams.get('search') || ''
    const sortBy = searchParams.get('sortBy') || 'postsCount'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    // Build where clause for search
    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
      ]
    } : {}

    // Get total count
    const total = await prisma.blogTag.count({ where })

    // Get tags with pagination and sorting
    const tags = await prisma.blogTag.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit,
    })

    return NextResponse.json({
      success: true,
      data: tags,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching tags:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tags' },
      { status: 500 }
    )
  }
}

// POST - Create new tag
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, slug, description, color } = body

    // Check if slug already exists
    const existing = await prisma.blogTag.findUnique({
      where: { slug },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Slug already exists' },
        { status: 400 }
      )
    }

    const tag = await prisma.blogTag.create({
      data: {
        name,
        slug,
        description,
        color: color || '#06b6d4',
      },
    })

    return NextResponse.json({
      success: true,
      data: tag,
    })
  } catch (error) {
    console.error('Error creating tag:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create tag' },
      { status: 500 }
    )
  }
}
