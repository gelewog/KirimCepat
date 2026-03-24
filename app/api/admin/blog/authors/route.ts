import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET - List all authors
export async function GET() {
  try {
    const authors = await prisma.blogAuthor.findMany({
      orderBy: { postsCount: 'desc' },
    })

    return NextResponse.json({
      success: true,
      data: authors,
    })
  } catch (error) {
    console.error('Error fetching authors:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch authors' },
      { status: 500 }
    )
  }
}

// POST - Create new author
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, role, avatar, bio, email, social, expertise } = body

    const author = await prisma.blogAuthor.create({
      data: {
        name,
        role,
        avatar,
        bio,
        email,
        social: social ? JSON.stringify(social) : null,
        expertise: expertise ? JSON.stringify(expertise) : null,
      },
    })

    return NextResponse.json({
      success: true,
      data: author,
    })
  } catch (error) {
    console.error('Error creating author:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create author' },
      { status: 500 }
    )
  }
}
