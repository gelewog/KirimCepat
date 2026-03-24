import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - Get author by ID with their posts
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    
    // Get author by ID
    const author = await prisma.blogAuthor.findUnique({
      where: { 
        id: parseInt(id),
        isActive: true
      }
    })

    if (!author) {
      return NextResponse.json(
        { success: false, error: 'Author not found' },
        { status: 404 }
      )
    }

    // Get posts by this author
    const posts = await prisma.blogPost.findMany({
      where: {
        authorId: author.id,
        status: 'PUBLISHED',
        publishedAt: { not: null }
      },
      orderBy: { publishedAt: 'desc' },
      take: 20,
      include: {
        category: true,
        author: true,
        tags: {
          include: {
            tag: true
          }
        }
      }
    })

    // Transform author data
    const authorData = {
      id: author.id.toString(),
      name: author.name,
      role: author.role || 'Penulis',
      avatar: author.avatar || null,
      bio: author.bio || '',
      posts: author.postsCount || 0,
      followers: author.followers || 0,
      following: author.following || 0,
      social: author.social ? JSON.parse(author.social) : null,
      expertise: author.expertise ? JSON.parse(author.expertise) : [],
      joinedDate: author.createdAt ? author.createdAt.toISOString().split('T')[0] : new Date().toISOString().split('T')[0]
    }

    // Transform posts data
    const postsData = posts.map(post => ({
      id: post.id.toString(),
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt || '',
      date: post.publishedAt ? post.publishedAt.toISOString().split('T')[0] : post.createdAt.toISOString().split('T')[0],
      readTime: `${Math.ceil((post.readingTime || 5))} min read`,
      category: post.category?.name || 'Uncategorized',
      author: {
        id: author.id.toString(),
        name: author.name,
        role: author.role || 'Penulis',
        avatar: author.avatar || null
      },
      image: post.coverImage || null,
      tags: post.tags.map((t: any) => t.tag.name),
      views: post.views || 0,
      likes: post.likes || 0,
      comments: post.commentsCount || 0,
      featured: post.isFeatured || false,
      trending: post.isTrending || false,
      popular: post.isPopular || false,
      readingTime: post.readTime || 5,
      difficulty: post.difficulty || null
    }))

    return NextResponse.json({
      success: true,
      data: authorData,
      posts: postsData
    })
  } catch (error) {
    console.error('Error fetching author:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch author' },
      { status: 500 }
    )
  }
}
