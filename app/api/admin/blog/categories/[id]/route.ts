import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Get single category
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const category = await prisma.blogCategory.findUnique({
      where: { id: parseInt(id) },
      include: {
        posts: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: {
            author: true,
          },
        },
      },
    })

    if (!category) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: category,
    })
  } catch (error) {
    console.error('Error fetching category:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch category' },
      { status: 500 }
    )
  }
}

// PUT - Update category
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, slug, description, color, icon, sortOrder, isActive } = body

    // Check if category exists
    const existing = await prisma.blogCategory.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      )
    }

    // Check if slug already exists (excluding current)
    if (slug !== existing.slug) {
      const slugExists = await prisma.blogCategory.findUnique({
        where: { slug },
      })
      if (slugExists) {
        return NextResponse.json(
          { success: false, error: 'Slug already exists' },
          { status: 400 }
        )
      }
    }

    const category = await prisma.blogCategory.update({
      where: { id: parseInt(id) },
      data: {
        name,
        slug,
        description,
        color,
        icon,
        sortOrder,
        isActive,
      },
    })

    return NextResponse.json({
      success: true,
      data: category,
    })
  } catch (error) {
    console.error('Error updating category:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update category' },
      { status: 500 }
    )
  }
}

// DELETE - Delete category
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await prisma.blogCategory.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'Category not found' },
        { status: 404 }
      )
    }

    // Check if there are posts using this category
    const postsCount = await prisma.blogPost.count({
      where: { categoryId: parseInt(id) },
    })

    if (postsCount > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Cannot delete category with existing posts. Please move or delete posts first.' 
        },
        { status: 400 }
      )
    }

    await prisma.blogCategory.delete({
      where: { id: parseInt(id) },
    })

    return NextResponse.json({
      success: true,
      message: 'Category deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting category:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete category' },
      { status: 500 }
    )
  }
}
