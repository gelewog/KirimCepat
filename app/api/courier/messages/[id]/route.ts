import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Get messages for a specific conversation
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: conversationIdStr } = await params
    const conversationId = Number(conversationIdStr)
    
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get courier ID from session
    const courier = await prisma.courier.findUnique({
      where: { userId: Number(session.user.id) }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier profile not found' }, { status: 404 })
    }

    // Verify conversation belongs to this courier
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        courierId: courier.id
      }
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    // Get messages
    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' }
    })

    // Mark messages as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        senderType: { not: 'COURIER' },
        isRead: false
      },
      data: { isRead: true }
    })

    // Reset unread count
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { unreadCount: 0 }
    })

    // Get participant info
    let participantInfo = null
    if (conversation.participantType === 'ADMIN') {
      const admin = await prisma.user.findUnique({
        where: { id: conversation.participantId },
        include: { adminProfile: true }
      })
      if (admin) {
        participantInfo = {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: 'ADMIN',
          photo: admin.adminProfile?.profilePhoto
        }
      }
    } else if (conversation.participantType === 'CUSTOMER') {
      const customer = await prisma.customer.findUnique({
        where: { id: conversation.participantId }
      })
      if (customer) {
        participantInfo = {
          id: customer.id,
          name: customer.name,
          phone: customer.phone,
          role: 'CUSTOMER'
        }
      }
    }

    return NextResponse.json({
      conversation: {
        id: conversation.id,
        participant: participantInfo,
        lastMessage: conversation.lastMessage,
        lastMessageAt: conversation.lastMessageAt,
        createdAt: conversation.createdAt
      },
      messages
    })

  } catch (error) {
    console.error('Error fetching messages:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Send a message to an existing conversation
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: conversationIdStr } = await params
    const conversationId = Number(conversationIdStr)
    
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { content } = body

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    // Get courier ID from session
    const courier = await prisma.courier.findUnique({
      where: { userId: Number(session.user.id) }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier profile not found' }, { status: 404 })
    }

    // Verify conversation belongs to this courier
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        courierId: courier.id
      }
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 })
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId: courier.id,
        senderType: 'COURIER',
        content
      }
    })

    // Update conversation
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessage: content.substring(0, 100),
        lastMessageAt: new Date(),
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      message
    })

  } catch (error) {
    console.error('Error sending message:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

