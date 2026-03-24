import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '6')

    // Get published videos from database
    const videos = await prisma.blogVideo.findMany({
      where: {
        isPublished: true
      },
      include: {
        author: true
      },
      orderBy: {
        publishedAt: 'desc'
      },
      take: limit
    })

    // Transform videos to match frontend interface
    const transformedVideos = videos.map(video => ({
      id: video.id.toString(),
      slug: video.slug,
      title: video.title,
      description: video.description,
      videoUrl: video.videoUrl,
      thumbnailUrl: video.thumbnailUrl,
      duration: video.duration,
      views: video.views,
      author: video.author ? {
        id: video.author.id.toString(),
        name: video.author.name,
        avatar: video.author.avatar || '👤'
      } : undefined,
      publishedAt: video.publishedAt ? video.publishedAt.toISOString() : undefined
    }))

    return NextResponse.json({
      success: true,
      data: transformedVideos
    })
  } catch (error) {
    console.error('Error fetching videos:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch videos' },
      { status: 500 }
    )
  }
}
