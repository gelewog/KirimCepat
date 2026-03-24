import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - List all blog posts with filtering
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search')
    const status = searchParams.get('status')
    const categoryId = searchParams.get('categoryId')
    const sortBy = searchParams.get('sortBy') || 'date'
    const sortOrder = searchParams.get('sortOrder') || 'desc'
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const featured = searchParams.get('featured')
    const trending = searchParams.get('trending')
    const tagId = searchParams.get('tagId')

    const where: any = {}

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Support multiple status (comma-separated)
    if (status && status !== 'all') {
      const statusArray = status.split(',')
      if (statusArray.length > 0) {
        where.status = { in: statusArray }
      }
    }

    // Support multiple categories (comma-separated)
    if (categoryId) {
      const categoryArray = categoryId.split(',').map((id: string) => parseInt(id)).filter((id: number) => !isNaN(id))
      if (categoryArray.length > 0) {
        where.categoryId = { in: categoryArray }
      }
    }

    // Date range filtering
    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) {
        where.createdAt.gte = new Date(startDate)
      }
      if (endDate) {
        where.createdAt.lte = new Date(endDate + 'T23:59:59')
      }
    }

    if (featured === 'true') {
      where.isFeatured = true
    }

    if (trending === 'true') {
      where.isTrending = true
    }

    // Tag filtering
    if (tagId) {
      const tagArray = tagId.split(',').map((id: string) => parseInt(id)).filter((id: number) => !isNaN(id))
      if (tagArray.length > 0) {
        where.tags = {
          some: {
            tagId: { in: tagArray }
          }
        }
      }
    }

    // Build orderBy
    let orderBy: any = { createdAt: sortOrder }
    if (sortBy === 'title') {
      orderBy = { title: sortOrder }
    } else if (sortBy === 'views') {
      orderBy = { views: sortOrder }
    } else if (sortBy === 'likes') {
      orderBy = { likes: sortOrder }
    }

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        include: {
          author: true,
          category: true,
          tags: {
            include: {
              tag: true,
            },
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.blogPost.count({ where }),
    ])

    // Get categories for filter
    const categories = await prisma.blogCategory.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    })

    // Get tags for filter
    const tags = await prisma.blogTag.findMany({
      orderBy: { postsCount: 'desc' },
    })

    // Get stats
    const [
      totalPosts,
      publishedCount,
      draftCount,
      archivedCount,
      totalViews,
      totalLikes,
      totalComments,
      categoriesCount,
      tagsCount,
      // Get actual posts for calculations
      allPosts,
      // Get last month posts for trend calculation
      lastMonthPosts,
      thisMonthPosts,
    ] = await Promise.all([
      prisma.blogPost.count(),
      prisma.blogPost.count({ where: { status: 'PUBLISHED' } }),
      prisma.blogPost.count({ where: { status: 'DRAFT' } }),
      prisma.blogPost.count({ where: { status: 'ARCHIVED' } }),
      prisma.blogPost.aggregate({ _sum: { views: true } }),
      prisma.blogPost.aggregate({ _sum: { likes: true } }),
      prisma.blogPost.aggregate({ _sum: { commentsCount: true } }),
      prisma.blogCategory.count({ where: { isActive: true } }),
      prisma.blogTag.count(),
      prisma.blogPost.findMany({
        select: { readTime: true, seoTitle: true, seoDescription: true, seoKeywords: true }
      }),
      prisma.blogPost.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1),
            lt: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      }),
      prisma.blogPost.count({
        where: {
          createdAt: {
            gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
          }
        }
      }),
    ])

    // Calculate average read time
    const avgReadTime = allPosts.length > 0
      ? Math.round(allPosts.reduce((sum, p) => sum + (p.readTime || 0), 0) / allPosts.length)
      : 0

    // Calculate average SEO score based on SEO fields
    const calculateSeoScore = (post: any) => {
      let score = 0
      let maxScore = 0

      // SEO Title (max 20)
      maxScore += 20
      if (post.seoTitle) {
        if (post.seoTitle.length >= 30 && post.seoTitle.length <= 60) score += 20
        else if (post.seoTitle.length >= 10) score += 10
      }

      // SEO Description (max 15)
      maxScore += 15
      if (post.seoDescription) {
        if (post.seoDescription.length >= 120 && post.seoDescription.length <= 160) score += 15
        else if (post.seoDescription.length >= 50) score += 10
      }

      // SEO Keywords (max 5)
      maxScore += 5
      if (post.seoKeywords) {
        const keywords = post.seoKeywords.split(',').filter((k: string) => k.trim())
        if (keywords.length >= 3) score += 5
        else if (keywords.length >= 1) score += 2
      }

      return maxScore > 0 ? Math.round((score / maxScore) * 100) : 0
    }

    const avgSeoScore = allPosts.length > 0
      ? Math.round(allPosts.reduce((sum, p) => sum + calculateSeoScore(p), 0) / allPosts.length)
      : 0

    // Calculate trend percentage
    const trend = lastMonthPosts > 0
      ? Math.round(((thisMonthPosts - lastMonthPosts) / lastMonthPosts) * 100)
      : thisMonthPosts > 0 ? 100 : 0

    // Get views by day (last 7 days)
    const viewsByDay = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      const dateStr = date.toISOString().split('T')[0]
      
      const count = await prisma.blogPost.count({
        where: {
          createdAt: {
            gte: new Date(dateStr + 'T00:00:00'),
            lt: new Date(dateStr + 'T23:59:59')
          }
        }
      })
      viewsByDay.push({ date: dateStr, count })
    }

    // Get top categories
    const topCategories = await prisma.blogCategory.findMany({
      where: { isActive: true },
      orderBy: { postsCount: 'desc' },
      take: 5,
      select: {
        name: true,
        postsCount: true,
        color: true,
      },
    })

    return NextResponse.json({
      success: true,
      data: posts,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      categories,
      tags,
      stats: {
        total: totalPosts,
        published: publishedCount,
        draft: draftCount,
        archived: archivedCount,
        views: totalViews._sum.views || 0,
        likes: totalLikes._sum.likes || 0,
        comments: totalComments._sum.commentsCount || 0,
        categories: categoriesCount,
        tags: tagsCount,
        avgReadTime: avgReadTime || 5,
        avgSeoScore: avgSeoScore || 0,
        viewsByDay,
        trends: {
          total: { value: Math.abs(trend), positive: trend >= 0 },
          published: { value: Math.abs(trend), positive: trend >= 0 },
          draft: { value: 0, positive: true },
          views: { value: Math.abs(Math.round(((totalViews._sum.views || 0) / (lastMonthPosts > 0 ? lastMonthPosts : 1)) * 100)), positive: (totalViews._sum.views || 0) >= 0 }
        },
        topCategories: topCategories.map(c => ({
          name: c.name,
          count: c.postsCount,
          color: c.color || '#6366f1',
        })),
      },
    })
  } catch (error) {
    console.error('Error fetching blog posts:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch blog posts' },
      { status: 500 }
    )
  }
}

// POST - Create new blog post
export async function POST(request: Request) {
  try {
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

    // Check if slug already exists
    const existingPost = await prisma.blogPost.findUnique({
      where: { slug },
    })

    if (existingPost) {
      return NextResponse.json(
        { success: false, error: 'Slug already exists' },
        { status: 400 }
      )
    }

    // Create post with tags
    const post = await prisma.blogPost.create({
      data: {
        title,
        slug,
        excerpt,
        content,
        coverImage,
        coverImageAlt,
        categoryId: categoryId ? parseInt(categoryId) : null,
        authorId: parseInt(authorId),
        status: status || 'DRAFT',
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
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
        // Add tags if provided
        tags: tags?.length > 0 ? {
          create: tags.map((tagId: number) => ({
            tagId: tagId,
          })),
        } : undefined,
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

    // Update category posts count
    if (categoryId) {
      await prisma.blogCategory.update({
        where: { id: parseInt(categoryId) },
        data: { postsCount: { increment: 1 } },
      })
    }

    return NextResponse.json({
      success: true,
      data: post,
    })
  } catch (error) {
    console.error('Error creating blog post:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create blog post' },
      { status: 500 }
    )
  }
}
