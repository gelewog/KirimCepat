import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - List all comments with filtering
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search')
    const postId = searchParams.get('postId')
    const isVerified = searchParams.get('isVerified')
    const sortBy = searchParams.get('sortBy') || 'date'
    const sortOrder = searchParams.get('sortOrder') || 'desc'

    const where: any = {
      isDeleted: false
    }

    if (search) {
      where.OR = [
        { content: { contains: search, mode: 'insensitive' } },
        { authorName: { contains: search, mode: 'insensitive' } },
      ]
    }

    if (postId) {
      where.postId = parseInt(postId)
    }

    if (isVerified !== null && isVerified !== '') {
      where.isVerified = isVerified === 'true'
    }

    // Build orderBy
    let orderBy: any = { createdAt: sortOrder }
    if (sortBy === 'likes') {
      orderBy = { likesCount: sortOrder }
    }

    const [comments, total] = await Promise.all([
      prisma.blogComment.findMany({
        where,
        include: {
          post: {
            select: {
              id: true,
              title: true,
              slug: true
            }
          },
          parent: {
            select: {
              id: true,
              authorName: true
            }
          },
          _count: {
            select: {
              replies: true
            }
          }
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogComment.count({ where }),
    ])

    // Get posts for filter dropdown
    const posts = await prisma.blogPost.findMany({
      select: {
        id: true,
        title: true,
        slug: true
      },
      orderBy: { title: 'asc' },
      take: 100
    })

    // Get stats
    const [totalComments, verifiedComments, pendingComments] = await Promise.all([
      prisma.blogComment.count({ where: { isDeleted: false } }),
      prisma.blogComment.count({ where: { isDeleted: false, isVerified: true } }),
      prisma.blogComment.count({ where: { isDeleted: false, isVerified: false } }),
    ])

    return NextResponse.json({
      success: true,
      data: comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      posts,
      stats: {
        total: totalComments,
        verified: verifiedComments,
        pending: pendingComments
      }
    })
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch comments' },
      { status: 500 }
    )
  }
}
