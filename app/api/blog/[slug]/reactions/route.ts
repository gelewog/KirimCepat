import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Available emoji reactions
const AVAILABLE_EMOJIS = ['👍', '❤️', '😄', '😮', '😢', '😡']

// GET /api/blog/[slug]/reactions - Get all reactions for a post
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    // Get post by slug
    const post = await prisma.blogPost.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Artikel tidak ditemukan' },
        { status: 404 }
      )
    }

    // Get all reactions grouped by emoji
    const reactions = await prisma.blogReaction.groupBy({
      by: ['emoji'],
      where: { postId: post.id },
      _count: {
        id: true
      },
      orderBy: {
        _count: {
          id: 'desc'
        }
      }
    })

    // Get user's reactions (by IP)
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                      request.headers.get('x-real-ip') || 
                      'unknown'
    
    const userReactions = await prisma.blogReaction.findMany({
      where: {
        postId: post.id,
        ipAddress
      },
      select: { emoji: true }
    })

    // Format response
    const reactionCounts = AVAILABLE_EMOJIS.map(emoji => {
      const found = reactions.find(r => r.emoji === emoji)
      return {
        emoji,
        count: found?._count.id || 0,
        isSelected: userReactions.some(ur => ur.emoji === emoji)
      }
    })

    return NextResponse.json({
      postId: post.id,
      reactions: reactionCounts,
      totalReactions: reactions.reduce((sum, r) => sum + r._count.id, 0)
    })
  } catch (error) {
    console.error('Error getting reactions:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil reactions' },
      { status: 500 }
    )
  }
}

// POST /api/blog/[slug]/reactions - Add/remove reaction
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params
    const body = await request.json()
    const { emoji, userId, userName, userEmail } = body

    // Validate emoji
    if (!emoji || !AVAILABLE_EMOJIS.includes(emoji)) {
      return NextResponse.json(
        { error: 'Emoji tidak valid' },
        { status: 400 }
      )
    }

    // Get post by slug
    const post = await prisma.blogPost.findUnique({
      where: { slug },
      select: { id: true }
    })

    if (!post) {
      return NextResponse.json(
        { error: 'Artikel tidak ditemukan' },
        { status: 404 }
      )
    }

    // Get IP address
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                      request.headers.get('x-real-ip') || 
                      'unknown'

    // Check if user already reacted with this emoji
    const existingReaction = await prisma.blogReaction.findFirst({
      where: {
        postId: post.id,
        OR: [
          { userId: userId || null },
          { ipAddress }
        ],
        emoji
      }
    })

    let isSelected: boolean

    if (existingReaction) {
      // Remove reaction (toggle off)
      await prisma.blogReaction.delete({
        where: { id: existingReaction.id }
      })
      isSelected = false
    } else {
      // Add reaction (toggle on)
      await prisma.blogReaction.create({
        data: {
          postId: post.id,
          userId: userId || null,
          userName: userName || null,
          userEmail: userEmail || null,
          emoji,
          ipAddress
        }
      })
      isSelected = true
    }

    // Get updated reaction counts
    const reactions = await prisma.blogReaction.groupBy({
      by: ['emoji'],
      where: { postId: post.id },
      _count: {
        id: true
      }
    })

    // Format response
    const reactionCounts = AVAILABLE_EMOJIS.map(e => {
      const found = reactions.find(r => r.emoji === e)
      return {
        emoji: e,
        count: found?._count.id || 0,
        isSelected: e === emoji ? isSelected : false
      }
    })

    return NextResponse.json({
      postId: post.id,
      emoji,
      isSelected,
      reactions: reactionCounts,
      totalReactions: reactions.reduce((sum, r) => sum + r._count.id, 0)
    })
  } catch (error) {
    console.error('Error toggling reaction:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memproses reaction' },
      { status: 500 }
    )
  }
}
