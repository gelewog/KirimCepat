import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// POST /api/blog/[slug]/like - Toggle like on a post
// Body: { userId?, userName?, userEmail?, ipAddress? }
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const body = await request.json()
    const { userId, userName, userEmail, ipAddress } = body

    // Find post by slug
    const post = await prisma.blogPost.findUnique({
      where: { slug }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Post tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if already liked (by userId or ipAddress)
    const existingLike = await prisma.blogLike.findFirst({
      where: {
        postId: post.id,
        OR: [
          { userId: userId || null },
          { ipAddress: ipAddress || null }
        ].filter(condition => Object.values(condition).some(v => v !== null && v !== undefined))
      }
    })

    let isLiked: boolean
    let likesCount = post.likes

    if (existingLike) {
      // Unlike - delete the like
      await prisma.blogLike.delete({
        where: { id: existingLike.id }
      })
      likesCount = Math.max(0, likesCount - 1)
      isLiked = false
    } else {
      // Like - create new like
      await prisma.blogLike.create({
        data: {
          postId: post.id,
          userId: userId || null,
          userName: userName || null,
          userEmail: userEmail || null,
          ipAddress: ipAddress || null
        }
      })
      likesCount += 1
      isLiked = true
    }

    // Update likes count on post
    await prisma.blogPost.update({
      where: { id: post.id },
      data: { likes: likesCount }
    })

    return NextResponse.json({
      success: true,
      isLiked,
      likesCount
    })
  } catch (error) {
    console.error('Error toggling like:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses like' },
      { status: 500 }
    )
  }
}

// GET /api/blog/[slug]/like - Get like status for a post
// Query: userId?, ipAddress?
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const ipAddress = searchParams.get('ipAddress')

    // Find post by slug
    const post = await prisma.blogPost.findUnique({
      where: { slug }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Post tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if already liked
    const existingLike = await prisma.blogLike.findFirst({
      where: {
        postId: post.id,
        OR: [
          { userId: userId ? parseInt(userId) : null },
          { ipAddress: ipAddress }
        ].filter(condition => Object.values(condition).some(v => v !== null))
      }
    })

    return NextResponse.json({
      isLiked: !!existingLike,
      likesCount: post.likes
    })
  } catch (error) {
    console.error('Error getting like status:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil status like' },
      { status: 500 }
    )
  }
}
