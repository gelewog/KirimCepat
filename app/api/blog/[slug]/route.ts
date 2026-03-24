import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    // Get post by slug
    const post = await prisma.blogPost.findFirst({
      where: { 
        slug: slug,
        status: 'PUBLISHED'
      },
      include: {
        author: true,
        category: true,
        tags: {
          include: {
            tag: true
          }
        },
        comments: {
          where: { isDeleted: false },
          orderBy: { createdAt: 'desc' },
          include: {
            likesRelation: true
          }
        }
      }
    })

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Artikel tidak ditemukan' },
        { status: 404 }
      )
    }

    // Get related posts (same category)
    const relatedPosts = await prisma.blogPost.findMany({
      where: {
        id: { not: post.id },
        categoryId: post.categoryId,
        status: 'PUBLISHED'
      },
      include: {
        author: true,
        category: true,
        tags: {
          include: {
            tag: true
          }
        }
      },
      take: 4,
      orderBy: { publishedAt: 'desc' }
    })

    // Get previous post (older than current post)
    const previousPost = await prisma.blogPost.findFirst({
      where: {
        id: { not: post.id },
        publishedAt: { lt: post.publishedAt },
        status: 'PUBLISHED'
      },
      orderBy: { publishedAt: 'desc' },
      select: {
        slug: true,
        title: true
      }
    })

    // Get next post (newer than current post)
    const nextPost = await prisma.blogPost.findFirst({
      where: {
        id: { not: post.id },
        publishedAt: { gt: post.publishedAt },
        status: 'PUBLISHED'
      },
      orderBy: { publishedAt: 'asc' },
      select: {
        slug: true,
        title: true
      }
    })

    // Transform main post
    const transformedPost = {
      id: post.slug, // Use slug for URL routing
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
        avatar: post.author.avatar || '👤',
        bio: post.author.bio,
        social: post.author.social ? JSON.parse(post.author.social) : undefined,
        expertise: post.author.expertise ? JSON.parse(post.author.expertise) : undefined,
        followers: post.author.followers,
        following: post.author.following,
        posts: post.author.postsCount,
        joinedDate: post.author.joinedDate ? post.author.joinedDate.toISOString() : undefined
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
      lastUpdated: post.lastUpdated ? post.lastUpdated.toISOString() : post.updatedAt.toISOString(),
      series: post.seriesId ? {
        id: post.seriesId.toString(),
        name: post.series?.name || '',
        part: post.seriesPart || 1,
        total: post.seriesTotal || 1,
        description: post.series?.description || undefined
      } : undefined,
      previousArticle: previousPost ? {
        slug: previousPost.slug,
        title: previousPost.title
      } : undefined,
      nextArticle: nextPost ? {
        slug: nextPost.slug,
        title: nextPost.title
      } : undefined
    }

    // Transform related posts
    const transformedRelated = relatedPosts.map(rp => ({
      id: rp.slug, // Use slug for URL routing
      slug: rp.slug,
      title: rp.title,
      excerpt: rp.excerpt || '',
      date: rp.publishedAt ? new Date(rp.publishedAt).toISOString().split('T')[0] : rp.createdAt.toISOString().split('T')[0],
      readTime: `${rp.readTime} min read`,
      category: rp.category?.name || 'Uncategorized',
      author: {
        id: rp.author.id.toString(),
        name: rp.author.name,
        role: rp.author.role || 'Author',
        avatar: rp.author.avatar || '👤'
      },
      image: rp.coverImage || '/blog/default.jpg',
      tags: rp.tags.map(t => t.tag.name),
      views: rp.views,
      likes: rp.likes,
      comments: rp.commentsCount,
      featured: rp.isFeatured,
      trending: rp.isTrending,
      popular: rp.isPopular,
      readingTime: rp.readTime,
      difficulty: rp.difficulty
    }))

    // Increment view count
    await prisma.blogPost.update({
      where: { id: post.id },
      data: { views: { increment: 1 } }
    })

    return NextResponse.json({
      success: true,
      data: transformedPost,
      relatedPosts: transformedRelated
    })
  } catch (error) {
    console.error('Error fetching blog post:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch blog post' },
      { status: 500 }
    )
  }
}
