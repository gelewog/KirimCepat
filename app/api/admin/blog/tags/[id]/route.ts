import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Get single tag
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const tag = await prisma.blogTag.findUnique({
      where: { id: parseInt(id) },
    })

    if (!tag) {
      return NextResponse.json(
        { success: false, error: 'Tag not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: tag,
    })
  } catch (error) {
    console.error('Error fetching tag:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch tag' },
      { status: 500 }
    )
  }
}

// PUT - Update tag
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, slug, description, color } = body

    const existing = await prisma.blogTag.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Tag not found' },
        { status: 404 }
      )
    }

    if (slug !== existing.slug) {
      const slugExists = await prisma.blogTag.findUnique({
        where: { slug },
      })
      if (slugExists) {
        return NextResponse.json(
          { success: false, error: 'Slug already exists' },
          { status: 400 }
        )
      }
    }

    const tag = await prisma.blogTag.update({
      where: { id: parseInt(id) },
      data: {
        name,
        slug,
        description,
        color,
      },
    })

    return NextResponse.json({
      success: true,
      data: tag,
    })
  } catch (error) {
    console.error('Error updating tag:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update tag' },
      { status: 500 }
    )
  }
}

// DELETE - Delete tag
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await prisma.blogTag.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Tag not found' },
        { status: 404 }
      )
    }

    // Delete tag and update postsCount on related articles
    await prisma.$transaction([
      // Delete all ArticleTag relations first
      prisma.articleTag.deleteMany({
        where: { tagId: parseInt(id) }
      }),
      // Then delete the tag
      prisma.blogTag.delete({
        where: { id: parseInt(id) },
      })
    ])

    return NextResponse.json({
      success: true,
      message: 'Tag deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting tag:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete tag' },
      { status: 500 }
    )
  }
}
