import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Get single author by ID
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    
    const author = await prisma.blogAuthor.findUnique({
      where: { id },
      include: {
        posts: {
          select: {
            id: true,
            title: true,
            slug: true,
            status: true,
            views: true,
            createdAt: true
          },
          orderBy: { createdAt: 'desc' },
          take: 10
        }
      }
    })

    if (!author) {
      return NextResponse.json(
        { success: false, error: 'Author not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: author,
    })
  } catch (error) {
    console.error('Error fetching author:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch author' },
      { status: 500 }
    )
  }
}

// PUT - Update author
export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)
    const body = await request.json()
    const { name, role, avatar, bio, email, social, expertise, isActive } = body

    const author = await prisma.blogAuthor.update({
      where: { id },
      data: {
        name,
        role,
        avatar,
        bio,
        email,
        social: social ? JSON.stringify(social) : null,
        expertise: expertise ? JSON.stringify(expertise) : null,
        isActive: isActive ?? undefined,
      },
    })

    return NextResponse.json({
      success: true,
      data: author,
    })
  } catch (error) {
    console.error('Error updating author:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update author' },
      { status: 500 }
    )
  }
}

// DELETE - Delete author
export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const id = parseInt(params.id)

    // Check if author has posts
    const postsCount = await prisma.blogPost.count({
      where: { authorId: id }
    })

    if (postsCount > 0) {
      return NextResponse.json(
        { success: false, error: `Author memiliki ${postsCount} artikel. Hapus atau pindahkan artikel terlebih dahulu.` },
        { status: 400 }
      )
    }

    await prisma.blogAuthor.delete({
      where: { id },
    })

    return NextResponse.json({
      success: true,
      message: 'Author berhasil dihapus',
    })
  } catch (error) {
    console.error('Error deleting author:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete author' },
      { status: 500 }
    )
  }
}
