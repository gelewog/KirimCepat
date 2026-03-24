import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid series ID'
      }, { status: 400 })
    }

    const series = await prisma.blogSeries.findUnique({
      where: { id },
      include: {
        posts: {
          orderBy: { seriesPart: 'asc' },
          select: {
            id: true,
            title: true,
            slug: true,
            coverImage: true,
            seriesPart: true,
            status: true,
            publishedAt: true
          }
        }
      }
    })

    if (!series) {
      return NextResponse.json({
        success: false,
        error: 'Series not found'
      }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      data: series
    })
  } catch (error) {
    console.error('Error fetching series:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch series'
    }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid series ID'
      }, { status: 400 })
    }

    const body = await request.json()
    const { name, description, coverImage, color, isActive, sortOrder } = body

    // Check if series exists
    const existing = await prisma.blogSeries.findUnique({
      where: { id }
    })

    if (!existing) {
      return NextResponse.json({
        success: false,
        error: 'Series not found'
      }, { status: 404 })
    }

    // Generate new slug if name changed
    let slug = existing.slug
    if (name && name !== existing.name) {
      slug = name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .trim()
      
      // Check if new slug already exists
      const slugExists = await prisma.blogSeries.findFirst({
        where: { slug, id: { not: id } }
      })
      
      if (slugExists) {
        slug = `${slug}-${Date.now()}`
      }
    }

    const series = await prisma.blogSeries.update({
      where: { id },
      data: {
        name: name || existing.name,
        slug,
        description: description !== undefined ? description : existing.description,
        coverImage: coverImage !== undefined ? coverImage : existing.coverImage,
        color: color || existing.color,
        isActive: isActive !== undefined ? isActive : existing.isActive,
        sortOrder: sortOrder !== undefined ? sortOrder : existing.sortOrder
      }
    })

    return NextResponse.json({
      success: true,
      data: series
    })
  } catch (error) {
    console.error('Error updating series:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to update series'
    }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    if (isNaN(id)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid series ID'
      }, { status: 400 })
    }

    // Check if series exists
    const existing = await prisma.blogSeries.findUnique({
      where: { id },
      include: {
        _count: {
          select: { posts: true }
        }
      }
    })

    if (!existing) {
      return NextResponse.json({
        success: false,
        error: 'Series not found'
      }, { status: 404 })
    }

    // Check if series has posts
    if (existing._count.posts > 0) {
      return NextResponse.json({
        success: false,
        error: `Tidak dapat menghapus seri yang memiliki ${existing._count.posts} artikel. Hapus atau pindahkan artikel terlebih dahulu.`
      }, { status: 400 })
    }

    await prisma.blogSeries.delete({
      where: { id }
    })

    return NextResponse.json({
      success: true,
      message: 'Series deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting series:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to delete series'
    }, { status: 500 })
  }
}
