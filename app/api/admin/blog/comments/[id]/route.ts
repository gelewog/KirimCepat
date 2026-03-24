import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Get single comment
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    const comment = await prisma.blogComment.findUnique({
      where: { id },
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
            authorName: true,
            content: true
          }
        },
        replies: {
          select: {
            id: true,
            authorName: true,
            content: true,
            isVerified: true,
            createdAt: true
          },
          orderBy: { createdAt: 'asc' }
        }
      }
    })

    if (!comment) {
      return NextResponse.json(
        { success: false, error: 'Comment not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: comment,
    })
  } catch (error) {
    console.error('Error fetching comment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch comment' },
      { status: 500 }
    )
  }
}

// PUT - Update comment (verify, pin, edit content)
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    const body = await request.json()
    const { content, isVerified, isPinned } = body

    const comment = await prisma.blogComment.update({
      where: { id },
      data: {
        ...(content !== undefined && { content }),
        ...(isVerified !== undefined && { isVerified }),
        ...(isPinned !== undefined && { isPinned }),
        ...(content !== undefined && { isEdited: true }),
      },
    })

    return NextResponse.json({
      success: true,
      data: comment,
    })
  } catch (error) {
    console.error('Error updating comment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update comment' },
      { status: 500 }
    )
  }
}

// DELETE - Soft delete comment
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)

    // Soft delete
    const comment = await prisma.blogComment.update({
      where: { id },
      data: { isDeleted: true },
    })

    // Update parent replies count if this is a reply
    if (comment.parentId) {
      await prisma.blogComment.update({
        where: { id: comment.parentId },
        data: { repliesCount: { decrement: 1 } }
      })
    }

    // Update post comments count
    await prisma.blogPost.update({
      where: { id: comment.postId },
      data: { commentsCount: { decrement: 1 } }
    })

    return NextResponse.json({
      success: true,
      message: 'Comment deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting comment:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete comment' },
      { status: 500 }
    )
  }
}
