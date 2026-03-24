import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

const prisma = new PrismaClient()

// GET /api/blog/comments - Get comments for a post
// Query: postId (slug or ID), page?, limit?
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const postIdOrSlug = searchParams.get('postId')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')

    if (!postIdOrSlug) {
      return NextResponse.json(
        { error: 'postId diperlukan' },
        { status: 400 }
      )
    }

    // Find post by slug or id
    let post
    if (isNaN(parseInt(postIdOrSlug))) {
      post = await prisma.blogPost.findUnique({
        where: { slug: postIdOrSlug }
      })
    } else {
      post = await prisma.blogPost.findUnique({
        where: { id: parseInt(postIdOrSlug) }
      })
    }

    if (!post) {
      return NextResponse.json(
        { error: 'Post tidak ditemukan' },
        { status: 404 }
      )
    }

    const skip = (page - 1) * limit

    // Get top-level comments (no parent)
    const [comments, total] = await Promise.all([
      prisma.blogComment.findMany({
        where: {
          postId: post.id,
          parentId: null,
          isDeleted: false
        },
        include: {
          replies: {
            where: { isDeleted: false },
            include: {
              replies: {
                where: { isDeleted: false },
                include: {
                  replies: {
                    where: { isDeleted: false }
                  }
                }
              }
            },
            orderBy: { createdAt: 'asc' }
          }
        },
        orderBy: [
          { isPinned: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit
      }),
      prisma.blogComment.count({
        where: {
          postId: post.id,
          parentId: null,
          isDeleted: false
        }
      })
    ])

    return NextResponse.json({
      comments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error getting comments:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil komentar' },
      { status: 500 }
    )
  }
}

// POST /api/blog/comments - Create new comment
// Body: { postId?, slug?, parentId?, authorName, authorEmail?, authorAvatar?, authorRole?, content, userAgent?, ipAddress? }
export async function POST(request: NextRequest) {
  try {
    // Check if user is authenticated
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Anda harus login untuk mengirim komentar' },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const { postId: postIdInput, slug, parentId, authorName, authorEmail, authorAvatar, authorRole, content, userAgent, ipAddress } = body

    // Find post
    let post
    if (slug) {
      post = await prisma.blogPost.findUnique({
        where: { slug }
      })
    } else if (postIdInput) {
      post = await prisma.blogPost.findUnique({
        where: { id: parseInt(postIdInput) }
      })
    }

    if (!post) {
      return NextResponse.json(
        { error: 'Post tidak ditemukan' },
        { status: 404 }
      )
    }

    if (!authorName || !content) {
      return NextResponse.json(
        { error: 'Nama dan konten komentar diperlukan' },
        { status: 400 }
      )
    }

    // Create comment
    const comment = await prisma.blogComment.create({
      data: {
        postId: post.id,
        parentId: parentId || null,
        userId: session.user.id,
        authorName: session.user.name || authorName,
        authorEmail: session.user.email || authorEmail || null,
        authorAvatar: authorAvatar || null,
        authorRole: session.user.role || authorRole || null,
        content,
        userAgent: userAgent || null,
        ipAddress: ipAddress || null
      },
      include: {
        post: {
          select: {
            id: true,
            title: true,
            slug: true
          }
        }
      }
    })

    // Update comments count on post
    await prisma.blogPost.update({
      where: { id: post.id },
      data: {
        commentsCount: {
          increment: 1
        }
      }
    })

    // If this is a reply, update parent replies count
    if (parentId) {
      await prisma.blogComment.update({
        where: { id: parentId },
        data: {
          repliesCount: {
            increment: 1
          }
        }
      })
    }

    return NextResponse.json({
      success: true,
      comment
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat komentar' },
      { status: 500 }
    )
  }
}
