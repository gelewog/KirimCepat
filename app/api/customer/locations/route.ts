import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { getServerSession } from "next-auth"
import { authOptions } from '@/lib/auth'

const prisma = new PrismaClient()

// 🔐 GET dengan autentikasi (Critical Fix #1.3 & #5.1)
export async function GET(request: NextRequest) {
  try {
    // Pengecekan autentikasi
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized - Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')
    const city = searchParams.get('city')
    // 🔧 Pagination support (Fix #2.3)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')

    const where: any = { isActive: true }
    if (type && type !== 'all') {
      where.type = type
    }
    if (city) {
      where.city = city
    }

    // 🔧 Optimized query dengan pagination
    const [locations, total] = await Promise.all([
      prisma.serviceLocation.findMany({
        where,
        orderBy: { name: 'asc' },
        skip: (page - 1) * limit,
        take: limit
      }),
      prisma.serviceLocation.count({ where })
    ])

    return NextResponse.json({ 
      locations,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching locations:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// 🔐 POST dengan autentikasi
export async function POST(request: NextRequest) {
  try {
    // Pengecekan autentikasi
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized - Silakan login terlebih dahulu' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const { name, type, address, city, province, postalCode, latitude, longitude, phone, operatingHours } = body

    if (!name || !type || !address || !city || !province) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const location = await prisma.serviceLocation.create({
      data: {
        name,
        type,
        address,
        city,
        province,
        postalCode: postalCode || null,
        latitude: latitude || null,
        longitude: longitude || null,
        phone: phone || null,
        operatingHours: operatingHours || null,
        isActive: true
      }
    })

    return NextResponse.json({ location }, { status: 201 })
  } catch (error) {
    console.error('Error creating location:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
