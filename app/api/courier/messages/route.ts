import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET - Get all conversations for courier
export async function GET(req: NextRequest) {
  try {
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

    // Get conversations with participant details
    const conversations = await prisma.conversation.findMany({
      where: { courierId: courier.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    })

    // Format conversations with participant info
    const formattedConversations = await Promise.all(
      conversations.map(async (conv) => {
        let participantInfo = null
        
        if (conv.participantType === 'ADMIN') {
          const admin = await prisma.user.findUnique({
            where: { id: conv.participantId },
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
        } else if (conv.participantType === 'CUSTOMER') {
          const customer = await prisma.customer.findUnique({
            where: { id: conv.participantId }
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

        return {
          id: conv.id,
          participant: participantInfo,
          lastMessage: conv.lastMessage,
          lastMessageAt: conv.lastMessageAt,
          unreadCount: conv.unreadCount,
          createdAt: conv.createdAt,
          updatedAt: conv.updatedAt
        }
      })
    )

    return NextResponse.json({ conversations: formattedConversations })

  } catch (error) {
    console.error('Error fetching conversations:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST - Send a new message or create a new conversation
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { participantId, participantType, content } = body

    if (!participantId || !participantType || !content) {
      return NextResponse.json(
        { error: 'participantId, participantType, and content are required' },
        { status: 400 }
      )
    }

    // Get courier ID from session
    const courier = await prisma.courier.findUnique({
      where: { userId: Number(session.user.id) }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier profile not found' }, { status: 404 })
    }

    // Find or create conversation
    let conversation = await prisma.conversation.findFirst({
      where: {
        courierId: courier.id,
        participantId: Number(participantId),
        participantType
      }
    })

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          courierId: courier.id,
          participantId: Number(participantId),
          participantType
        }
      })
    }

    // Create message
    const message = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        senderId: courier.id,
        senderType: 'COURIER',
        content
      }
    })

    // Update conversation
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: {
        lastMessage: content.substring(0, 100),
        lastMessageAt: new Date(),
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      conversationId: conversation.id,
      message
    })

  } catch (error) {
    console.error('Error sending message:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
