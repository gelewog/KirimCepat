import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, topics } = body

    // Validate email
    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'Email tidak valid' },
        { status: 400 }
      )
    }

    // Validate topics
    if (!topics || !Array.isArray(topics) || topics.length === 0) {
      return NextResponse.json(
        { success: false, error: 'Pilih minimal 1 topik' },
        { status: 400 }
      )
    }

    // Check if email already subscribed
    const existingSubscriber = await prisma.newsletterSubscriber.findUnique({
      where: { email }
    })

    if (existingSubscriber) {
      // Update existing subscriber
      await prisma.newsletterSubscriber.update({
        where: { email },
        data: {
          topics: topics.join(','),
          subscribedAt: new Date()
        }
      })

      return NextResponse.json({
        success: true,
        message: 'Berhasil memperbarui langganan newsletter'
      })
    }

    // Create new subscriber
    await prisma.newsletterSubscriber.create({
      data: {
        email,
        topics: topics.join(','),
        subscribedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Berhasil berlangganan newsletter!'
    })
  } catch (error) {
    console.error('Error subscribing to newsletter:', error)
    return NextResponse.json(
      { success: false, error: 'Gagal berlangganan newsletter' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    // Get all subscribers (for admin purposes)
    const subscribers = await prisma.newsletterSubscriber.findMany({
      orderBy: { subscribedAt: 'desc' }
    })

    return NextResponse.json({
      success: true,
      data: subscribers
    })
  } catch (error) {
    console.error('Error fetching newsletter subscribers:', error)
    return NextResponse.json(
      { success: false, error: 'Gagal mengambil data subscriber' },
      { status: 500 }
    )
  }
}
