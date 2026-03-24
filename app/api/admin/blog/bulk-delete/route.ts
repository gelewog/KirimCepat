import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST - Bulk delete blog posts
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { ids } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid IDs array' },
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

    // Get posts to delete (for updating category counts)
    const postsToDelete = await prisma.blogPost.findMany({
      where: { id: { in: numericIds } },
      select: { id: true, categoryId: true }
    })

    // Delete posts
    await prisma.blogPost.deleteMany({
      where: { id: { in: numericIds } }
    })

    // Update category posts counts
    const categoryIds = [...new Set(postsToDelete.map(p => p.categoryId).filter(Boolean))]
    for (const categoryId of categoryIds) {
      const countToDecrement = postsToDelete.filter(p => p.categoryId === categoryId).length
      await prisma.blogCategory.update({
        where: { id: categoryId as number },
        data: { postsCount: { decrement: countToDecrement } }
      })
    }

    return NextResponse.json({
      success: true,
      message: `${numericIds.length} posts deleted successfully`,
      deletedCount: numericIds.length
    })
  } catch (error) {
    console.error('Error bulk deleting posts:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete posts' },
      { status: 500 }
    )
  }
}
