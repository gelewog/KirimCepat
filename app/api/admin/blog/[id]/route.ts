import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Get single blog post
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    const post = await prisma.blogPost.findUnique({
      where: { id: parseInt(id) },
      include: {
        author: true,
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
        references: {
          orderBy: { sortOrder: 'asc' },
        },
        relatedPosts: {
          include: {
            related: {
              include: {
                author: true,
                category: true,
              },
            },
          },
        },
      },
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Blog post not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      data: post,
    })
  } catch (error) {
    console.error('Error fetching blog post:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch blog post' },
      { status: 500 }
    )
  }
}

// PUT - Update blog post
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const {
      title,
      slug,
      excerpt,
      content,
      coverImage,
      coverImageAlt,
      categoryId,
      authorId,
      status,
      isFeatured,
      isTrending,
      isPopular,
      isSponsored,
      readTime,
      wordCount,
      language,
      difficulty,
      estimatedValue,
      license,
      seoTitle,
      seoDescription,
      seoKeywords,
      seriesId,
      seriesPart,
      seriesTotal,
      tags,
    } = body

    // Check if post exists
    const existingPost = await prisma.blogPost.findUnique({
      where: { id: parseInt(id) },
      include: { tags: true },
    })

    if (!existingPost) {
      return NextResponse.json(
        { success: false, error: 'Blog post not found' },
        { status: 404 }
      )
    }

    // Check if slug already exists (excluding current post)
    if (slug !== existingPost.slug) {
      const slugExists = await prisma.blogPost.findUnique({
        where: { slug },
      })
      if (slugExists) {
        return NextResponse.json(
          { success: false, error: 'Slug already exists' },
          { status: 400 }
        )
      }
    }

    // Get old categoryId for updating counts
    const oldCategoryId = existingPost.categoryId

    // Update post
    const post = await prisma.blogPost.update({
      where: { id: parseInt(id) },
      data: {
        title,
        slug,
        excerpt,
        content,
        coverImage,
        coverImageAlt,
        categoryId: categoryId ? parseInt(categoryId) : null,
        authorId: parseInt(authorId),
        status,
        isFeatured: isFeatured || false,
        isTrending: isTrending || false,
        isPopular: isPopular || false,
        isSponsored: isSponsored || false,
        readTime: readTime || 5,
        wordCount: wordCount || 0,
        language: language || 'Indonesia',
        difficulty,
        estimatedValue,
        license,
        seoTitle,
        seoDescription,
        seoKeywords,
        seriesId,
        seriesPart,
        seriesTotal,
        publishedAt: status === 'PUBLISHED' && !existingPost.publishedAt ? new Date() : existingPost.publishedAt,
        lastUpdated: new Date(),
      },
      include: {
        author: true,
        category: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
    })

    // Update tags if provided
    if (tags) {
      // Delete existing tags
      await prisma.blogPostTag.deleteMany({
        where: { postId: parseInt(id) },
      })

      // Add new tags
      if (tags.length > 0) {
        await prisma.blogPostTag.createMany({
          data: tags.map((tagId: number) => ({
            postId: parseInt(id),
            tagId: parseInt(tagId),
          })),
        })
      }
    }

    // Update category posts counts
    if (oldCategoryId !== (categoryId ? parseInt(categoryId) : null)) {
      // Decrement old category count
      if (oldCategoryId) {
        await prisma.blogCategory.update({
          where: { id: oldCategoryId },
          data: { postsCount: { decrement: 1 } },
        })
      }
      // Increment new category count
      if (categoryId) {
        await prisma.blogCategory.update({
          where: { id: parseInt(categoryId) },
          data: { postsCount: { increment: 1 } },
        })
      }
    }

    return NextResponse.json({
      success: true,
      data: post,
    })
  } catch (error) {
    console.error('Error updating blog post:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update blog post' },
      { status: 500 }
    )
  }
}

// DELETE - Delete blog post
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // Check if post exists
    const existingPost = await prisma.blogPost.findUnique({
      where: { id: parseInt(id) },
    })

    if (!existingPost) {
      return NextResponse.json(
        { success: false, error: 'Blog post not found' },
        { status: 404 }
      )
    }

    // Delete post (cascade will handle related records)
    await prisma.blogPost.delete({
      where: { id: parseInt(id) },
    })

    // Update category posts count
    if (existingPost.categoryId) {
      await prisma.blogCategory.update({
        where: { id: existingPost.categoryId },
        data: { postsCount: { decrement: 1 } },
      })
    }

    return NextResponse.json({
      success: true,
      message: 'Blog post deleted successfully',
    })
  } catch (error) {
    console.error('Error deleting blog post:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete blog post' },
      { status: 500 }
    )
  }
}
