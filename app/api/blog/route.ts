import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const featured = searchParams.get('featured')
    const trending = searchParams.get('trending')
    const search = searchParams.get('search')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    
    // ========== NEW PARAMETERS FOR FILTERING ==========
    const tags = searchParams.get('tags') // comma-separated tag names
    const authorId = searchParams.get('authorId') // author ID
    const sortBy = searchParams.get('sortBy') // 'latest' | 'popular' | 'trending' | 'mostViewed'
    const dateFrom = searchParams.get('dateFrom') // ISO date string
    const dateTo = searchParams.get('dateTo') // ISO date string
    const minReadTime = parseInt(searchParams.get('minReadTime') || '0')
    const maxReadTime = parseInt(searchParams.get('maxReadTime') || '0')

    // Build where clause
    const where: any = {
      status: 'PUBLISHED'
    }

    if (category && category !== 'Semua') {
      where.category = {
        name: category
      }
    }

    if (featured === 'true') {
      where.isFeatured = true
    }

    if (trending === 'true') {
      where.isTrending = true
    }

    if (search) {
      where.OR = [
        { title: { contains: search } },
        { excerpt: { contains: search } }
      ]
    }

    // ========== NEW FILTERS ==========
    
    // Tag filtering - filter by tag names
    if (tags) {
      const tagList = tags.split(',').map(t => t.trim()).filter(t => t)
      if (tagList.length > 0) {
        where.tags = {
          some: {
            tag: {
              name: { in: tagList }
            }
          }
        }
      }
    }

    // Author filtering - filter by author ID
    if (authorId) {
      const authorIdNum = parseInt(authorId)
      if (!isNaN(authorIdNum)) {
        where.authorId = authorIdNum
      }
    }

    // Date range filtering
    if (dateFrom || dateTo) {
      where.publishedAt = {}
      if (dateFrom) {
        where.publishedAt.gte = new Date(dateFrom)
      }
      if (dateTo) {
        where.publishedAt.lte = new Date(dateTo)
      }
    }

    // Reading time filtering
    if (minReadTime > 0 || maxReadTime > 0) {
      where.readTime = {}
      if (minReadTime > 0) {
        where.readTime.gte = minReadTime
      }
      if (maxReadTime > 0) {
        where.readTime.lte = maxReadTime
      }
    }

    // ========== SORTING ==========
    let orderBy: any = { publishedAt: 'desc' }
    if (sortBy) {
      switch (sortBy) {
        case 'popular':
          orderBy = { likes: 'desc' }
          break
        case 'trending':
          orderBy = { views: 'desc' }
          break
        case 'mostViewed':
          orderBy = { views: 'desc' }
          break
        case 'latest':
        default:
          orderBy = { publishedAt: 'desc' }
      }
    }

    // Get posts from database
    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        include: {
          author: true,
          category: true,
          tags: {
            include: {
              tag: true
            }
          }
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.blogPost.count({ where })
    ])

    // Transform data to match frontend interface
    const transformedPosts = posts.map(post => ({
      id: post.slug, // Use slug as ID for URL routing
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt || '',
      content: post.content,
      date: post.publishedAt ? new Date(post.publishedAt).toISOString().split('T')[0] : post.createdAt.toISOString().split('T')[0],
      readTime: `${post.readTime} min read`,
      category: post.category?.name || 'Uncategorized',
      author: {
        id: post.author.id.toString(),
        name: post.author.name,
        role: post.author.role || 'Author',
        avatar: post.author.avatar || '👤'
      },
      image: post.coverImage || '/blog/default.jpg',
      imageAlt: post.coverImageAlt,
      tags: post.tags.map(t => t.tag.name),
      views: post.views,
      likes: post.likes,
      comments: post.commentsCount,
      featured: post.isFeatured,
      trending: post.isTrending,
      popular: post.isPopular,
      sponsored: post.isSponsored,
      readingTime: post.readTime,
      wordCount: post.wordCount,
      difficulty: post.difficulty,
      estimatedValue: post.estimatedValue,
      seo: post.seoTitle ? {
        title: post.seoTitle,
        description: post.seoDescription || '',
        keywords: post.seoKeywords ? post.seoKeywords.split(',').map(k => k.trim()) : []
      } : undefined,
      language: post.language,
      license: post.license,
      lastUpdated: post.lastUpdated ? post.lastUpdated.toISOString() : post.updatedAt.toISOString()
    }))

    // Get all categories with counts (only PUBLISHED posts)
    const categoriesData = await prisma.blogCategory.findMany({
      where: { isActive: true },
      include: {
        _count: {
          select: { 
            posts: {
              where: { status: 'PUBLISHED' }
            }
          }
        }
      }
    })

    const categories = [
      { name: 'Semua', count: total },
      ...categoriesData.map(cat => ({
        name: cat.name,
        count: cat._count.posts
      }))
    ]

    // Get all tags with counts (only PUBLISHED posts)
    // Tags use a join table (BlogPostTag), need nested include
    const tagsData = await prisma.blogTag.findMany({
      orderBy: { postsCount: 'desc' },
      include: {
        posts: {
          include: {
            post: true
          }
        }
      }
    })

    // Calculate count manually - filter only PUBLISHED posts
    const allTags = tagsData.map(t => t.name)
    const tagCounts: Record<string, number> = {}
    tagsData.forEach(t => {
      const publishedCount = t.posts.filter(pt => pt.post && pt.post.status === 'PUBLISHED').length
      tagCounts[t.name] = publishedCount
    })
    const popularTags = tagsData.map(t => t.name)

    // Get all authors with post counts (only PUBLISHED posts)
    const authorsData = await prisma.blogAuthor.findMany({
      where: { isActive: true },
      orderBy: { postsCount: 'desc' },
      include: {
        _count: {
          select: { 
            posts: {
              where: { status: 'PUBLISHED' }
            }
          }
        }
      }
    })

    const authors = authorsData.map(author => ({
      id: author.id.toString(),
      name: author.name,
      role: author.role || 'Author',
      avatar: author.avatar || '👤',
      bio: author.bio || '',
      posts: author._count.posts,
      followers: author.followers || 0,
      following: author.following || 0,
      social: author.social ? JSON.parse(author.social) : {},
      expertise: author.expertise ? JSON.parse(author.expertise) : [],
      joinedDate: author.joinedDate || author.createdAt.toISOString()
    }))

    // Get all series (simplified without posts count and author relation)
    const seriesData = await prisma.blogSeries.findMany({
      where: { isActive: true }
    })

    const series = seriesData.map(s => ({
      id: s.id.toString(),
      name: s.name,
      description: s.description || '',
      episodes: s.postsCount || 0,
      image: s.coverImage || '',
      author: 'Tim KirimCepat'
    }))

    return NextResponse.json({
      success: true,
      data: transformedPosts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      categories,
      tags: allTags,
      popularTags,
      authors,
      series
    })
  } catch (error) {
    console.error('Error fetching blog posts:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch blog posts' },
      { status: 500 }
    )
  }
}
