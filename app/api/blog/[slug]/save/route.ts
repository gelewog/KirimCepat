import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// POST /api/blog/[slug]/save - Toggle save/bookmark on a post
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

    // Check if already saved (by userId or ipAddress)
    const existingBookmark = await prisma.blogBookmark.findFirst({
      where: {
        postId: post.id,
        OR: [
          { userId: userId || null },
          { ipAddress: ipAddress || null }
        ].filter(condition => Object.values(condition).some(v => v !== null && v !== undefined))
      }
    })

    let isSaved: boolean

    if (existingBookmark) {
      // Unsave - delete the bookmark
      await prisma.blogBookmark.delete({
        where: { id: existingBookmark.id }
      })
      isSaved = false
    } else {
      // Save - create new bookmark
      await prisma.blogBookmark.create({
        data: {
          postId: post.id,
          userId: userId || null,
          userName: userName || null,
          userEmail: userEmail || null,
          ipAddress: ipAddress || null
        }
      })
      isSaved = true
    }

    return NextResponse.json({
      success: true,
      isSaved
    })
  } catch (error) {
    console.error('Error toggling save:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses save' },
      { status: 500 }
    )
  }
}

// GET /api/blog/[slug]/save - Get save status for a post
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

    // Check if already saved
    const existingBookmark = await prisma.blogBookmark.findFirst({
      where: {
        postId: post.id,
        OR: [
          { userId: userId ? parseInt(userId) : null },
          { ipAddress: ipAddress }
        ].filter(condition => Object.values(condition).some(v => v !== null))
      }
    })

    return NextResponse.json({
      isSaved: !!existingBookmark
    })
  } catch (error) {
    console.error('Error getting save status:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil status save' },
      { status: 500 }
    )
  }
}
