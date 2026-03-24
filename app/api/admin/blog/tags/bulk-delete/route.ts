import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST - Bulk delete tags
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { ids } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No tags provided for deletion' },
        { status: 400 }
      )
    }

    // Delete tags and update postsCount on related articles
    await prisma.$transaction(
      ids.map((id: number) =>
        prisma.$transaction([
          // Delete all ArticleTag relations first
          prisma.articleTag.deleteMany({
            where: { tagId: id }
          }),
          // Then delete the tag
          prisma.blogTag.delete({
            where: { id }
          })
        ])
      )
    )

    return NextResponse.json({
      success: true,
      message: `${ids.length} tags deleted successfully`
    })
  } catch (error) {
    console.error('Error bulk deleting tags:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete tags' },
      { status: 500 }
    )
  }
}
