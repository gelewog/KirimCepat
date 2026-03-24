import { NextRequest, NextResponse } from 'next/server'
import { authOptions } from '@/lib/auth'
import { getServerSession } from 'next-auth'
import { prisma } from '@/lib/prisma'

// GET - Fetch all FAQs for admin
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    
    // Check if user is authenticated and is admin
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const faqs = await prisma.fAQ.findMany({
      orderBy: { order: 'asc' }
    })

    return NextResponse.json({
      success: true,
      message: 'FAQs retrieved successfully',
      faqs
    })
  } catch (error) {
    console.error('Error fetching FAQs:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to fetch FAQs' },
      { status: 500 }
    )
  }
}

// POST - Create new FAQ
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Check if user is authenticated and is admin
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { question, answer, category, order, isActive } = body

    // Validation
    if (!question || !answer || !category) {
      return NextResponse.json(
        { success: false, message: 'Question, answer, and category are required' },
        { status: 400 }
      )
    }

    const faq = await prisma.fAQ.create({
      data: {
        question,
        answer,
        category,
        order: order || 0,
        isActive: isActive !== undefined ? isActive : true
      }
    })

    return NextResponse.json({
      success: true,
      message: 'FAQ created successfully',
      faq
    })
  } catch (error) {
    console.error('Error creating FAQ:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to create FAQ' },
      { status: 500 }
    )
  }
}

// PATCH - Update FAQ
export async function PATCH(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Check if user is authenticated and is admin
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { id, question, answer, category, order, isActive } = body

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'FAQ ID is required' },
        { status: 400 }
      )
    }

    // Check if FAQ exists
    const existingFaq = await prisma.fAQ.findUnique({
      where: { id }
    })

    if (!existingFaq) {
      return NextResponse.json(
        { success: false, message: 'FAQ not found' },
        { status: 404 }
      )
    }

    const faq = await prisma.fAQ.update({
      where: { id },
      data: {
        ...(question && { question }),
        ...(answer && { answer }),
        ...(category && { category }),
        ...(order !== undefined && { order }),
        ...(isActive !== undefined && { isActive })
      }
    })

    return NextResponse.json({
      success: true,
      message: 'FAQ updated successfully',
      faq
    })
  } catch (error) {
    console.error('Error updating FAQ:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to update FAQ' },
      { status: 500 }
    )
  }
}

// DELETE - Delete FAQ
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Check if user is authenticated and is admin
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')

    if (!id) {
      return NextResponse.json(
        { success: false, message: 'FAQ ID is required' },
        { status: 400 }
      )
    }

    // Check if FAQ exists
    const existingFaq = await prisma.fAQ.findUnique({
      where: { id: parseInt(id) }
    })

    if (!existingFaq) {
      return NextResponse.json(
        { success: false, message: 'FAQ not found' },
        { status: 404 }
      )
    }

    await prisma.fAQ.delete({
      where: { id: parseInt(id) }
    })

    // Clear customer FAQ cache after any modification
    try {
      await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/customer/faqs`, {
        method: 'POST'
      })
    } catch (cacheError) {
      console.error('Failed to clear cache:', cacheError)
    }

    return NextResponse.json({
      success: true,
      message: 'FAQ deleted successfully'
    })
  } catch (error) {
    console.error('Error deleting FAQ:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to delete FAQ' },
      { status: 500 }
    )
  }
}
