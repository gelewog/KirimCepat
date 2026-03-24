import { NextResponse } from 'next/server'
import { getServerSession } from 'nextauth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Simple in-memory rate limiting (Note: This resets on server restart)
// For production, use Redis or database-backed rate limiting
const rateLimitMap = new Map<string, { count: number; timestamp: number }>()
const RATE_LIMIT = 5 // Max requests
const RATE_WINDOW = 60 * 1000 // 1 minute in milliseconds

function checkRateLimit(ipAddress: string | null): boolean {
  if (!ipAddress) return true // Allow if no IP
  
  const now = Date.now()
  const record = rateLimitMap.get(ipAddress)
  
  if (!record || now - record.timestamp > RATE_WINDOW) {
    rateLimitMap.set(ipAddress, { count: 1, timestamp: now })
    return true
  }
  
  if (record.count >= RATE_LIMIT) {
    return false
  }
  
  record.count++
  return true
}

export async function POST(request: Request) {
  try {
    // Rate limiting check
    const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 
                      request.headers.get('x-real-ip') || 
                      'anonymous'
    
    if (!checkRateLimit(ipAddress)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Terlalu banyak permintaan. Silakan coba lagi dalam 1 menit.'
        },
        { status: 429 }
      )
    }
    
    // Require authentication - user must be logged in to send contact form
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: 'Silakan login terlebih dahulu untuk mengirim pesan.'
        },
        { status: 401 }
      )
    }
    
    const body = await request.json()
    const { name, email, subject, message } = body

    // Server-side validation
    if (!name || !email || !message) {
      return NextResponse.json(
        {
          success: false,
          message: 'Nama, email, dan pesan wajib diisi'
        },
        { status: 400 }
      )
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Format email tidak valid'
        },
        { status: 400 }
      )
    }

    // Validate message length
    if (message.length < 10) {
      return NextResponse.json(
        {
          success: false,
          message: 'Pesan minimal 10 karakter'
        },
        { status: 400 }
      )
    }

    // Get user ID from session if available
    let userId = null
    if (session?.user?.id) {
      userId = parseInt(session.user.id)
    }

    // Get user agent for tracking
    const userAgent = request.headers.get('user-agent') || null

    // Save contact message to database
    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject: subject || '',
        message,
        userId,
        status: 'new',
        ipAddress,
        userAgent
      }
    })

    console.log('Contact form submitted and saved:', { 
      id: contactMessage.id, 
      name, 
      email, 
      subject, 
      message 
    })

    return NextResponse.json({
      success: true,
      message: 'Pesan Anda telah terkirim. Tim kami akan merespons dalam 24 jam.'
    })
  } catch (error) {
    console.error('Error processing contact form:', error)
    return NextResponse.json(
      {
        success: false,
        message: 'Terjadi kesalahan. Silakan coba lagi nanti.'
      },
      { status: 500 }
    )
  }
}
