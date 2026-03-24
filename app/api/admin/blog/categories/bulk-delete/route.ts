import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// POST - Bulk delete categories
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { ids } = body

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No categories provided for deletion' },
        { status: 400 }
      )
    }

    // Delete categories
    await prisma.blogCategory.deleteMany({
      where: {
        id: { in: ids }
      }
    })

    return NextResponse.json({
      success: true,
      message: `${ids.length} categories deleted successfully`
    })
  } catch (error) {
    console.error('Error bulk deleting categories:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete categories' },
      { status: 500 }
    )
  }
}
