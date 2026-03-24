import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST - Bulk update blog posts status
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { ids, status } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid IDs array' },
        { status: 400 }
      )
    }

    // Validate status
    const validStatuses = ['DRAFT', 'PUBLISHED', 'ARCHIVED']
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid status. Must be DRAFT, PUBLISHED, or ARCHIVED' },
        { status: 400 }
      )
    }

    // Convert string IDs to integers
    const numericIds = ids.map((id: string) => parseInt(id)).filter(id => !isNaN(id))

    if (numericIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid IDs provided' },
        { status: 400 }
      )
    }

    // Get current posts to check their status
    const currentPosts = await prisma.blogPost.findMany({
      where: { id: { in: numericIds } },
      select: { id: true, status: true, publishedAt: true }
    })

    // Update posts status
    await prisma.blogPost.updateMany({
      where: { id: { in: numericIds } },
      data: {
        status,
        publishedAt: status === 'PUBLISHED' ? new Date() : undefined,
        lastUpdated: new Date()
      }
    })

    // Count how many were actually updated (posts that had different status)
    const updatedCount = currentPosts.filter(p => p.status !== status).length

    return NextResponse.json({
      success: true,
      message: `Status updated successfully for ${updatedCount} posts`,
      updatedCount
    })
  } catch (error) {
    console.error('Error bulk updating status:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update status' },
      { status: 500 }
    )
  }
}
