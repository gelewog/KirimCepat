import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - List all categories with pagination and sorting
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const search = searchParams.get('search') || ''
    const sortBy = searchParams.get('sortBy') || 'sortOrder'
    const sortOrder = searchParams.get('sortOrder') || 'asc'

    // Build where clause for search
    const where = search ? {
      OR: [
        { name: { contains: search, mode: 'insensitive' as const } },
        { description: { contains: search, mode: 'insensitive' as const } },
      ]
    } : {}

    // Get total count
    const total = await prisma.blogCategory.count({ where })

    // Get categories with pagination and sorting
    const categories = await prisma.blogCategory.findMany({
      where,
      orderBy: {
        [sortBy]: sortOrder
      },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: {
          select: { posts: true }
        }
      }
    })

    // Transform to include postsCount
    const transformedCategories = categories.map(cat => ({
      ...cat,
      postsCount: cat._count.posts
    }))

    return NextResponse.json({
      success: true,
      data: transformedCategories,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching categories:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch categories' },
      { status: 500 }
    )
  }
}

// POST - Create new category
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, slug, description, color, icon, sortOrder } = body

    // Check if slug already exists
    const existing = await prisma.blogCategory.findUnique({
      where: { slug },
    })

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'Slug already exists' },
        { status: 400 }
      )
    }

    const category = await prisma.blogCategory.create({
      data: {
        name,
        slug,
        description,
        color: color || '#06b6d4',
        icon,
        sortOrder: sortOrder || 0,
      },
    })

    return NextResponse.json({
      success: true,
      data: category,
    })
  } catch (error) {
    console.error('Error creating category:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create category' },
      { status: 500 }
    )
  }
}
