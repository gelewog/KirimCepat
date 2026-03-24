import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logCustomerCreate } from '@/lib/audit'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || ''
    const status = searchParams.get('status')
    const tag = searchParams.get('tag')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Build where clause
    const where: any = {}
    
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' as const } },
        { phone: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } },
      ]
    }

    if (status === 'active') {
      where.isActive = true
    } else if (status === 'inactive') {
      where.isActive = false
    }

    // Get customers with delivery count
    const customers = await prisma.customer.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { deliveries: true }
        }
      }
    })

    // Transform to add computed fields
    const customersWithStats = await Promise.all(
      customers.map(async (customer) => {
        // Get last order
        const lastDelivery = await prisma.delivery.findFirst({
          where: { customerId: customer.id },
          orderBy: { createdAt: 'desc' },
          select: { createdAt: true }
        })

        // Get total spent from earnings via deliveries
        const earnings = await prisma.earning.aggregate({
          _sum: {
            amount: true
          },
          where: {
            delivery: {
              customerId: customer.id
            }
          }
        })

        // Parse tags from JSON string
        let tags: string[] = []
        if (customer.tags) {
          try {
            tags = JSON.parse(customer.tags)
          } catch {
            // If not valid JSON, treat as single tag
            tags = [customer.tags]
          }
        }

        // Filter by tag if specified
        if (tag && !tags.includes(tag)) {
          return null
        }

        return {
          ...customer,
          tags,
          alternativePhones: customer.alternativePhones 
            ? JSON.parse(customer.alternativePhones) 
            : [],
          totalOrders: customer._count.deliveries,
          totalSpent: earnings._sum.amount || 0,
          lastOrderAt: lastDelivery?.createdAt?.toISOString() || null,
        }
      })
    )

    // Filter out null results (from tag filter)
    const filteredCustomers = customersWithStats.filter(Boolean)

    const total = await prisma.customer.count({ where })

    return NextResponse.json({
      customers: filteredCustomers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    console.error('Get customers error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      name, 
      phone, 
      email, 
      address,
      addressDetail,
      city,
      province,
      postalCode,
      notes,
      tags,
      alternativePhones,
      isActive
    } = body

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Nama dan nomor HP wajib diisi' },
        { status: 400 }
      )
    }

    // Convert arrays to JSON strings
    const tagsJson = tags ? JSON.stringify(tags) : null
    const phonesJson = alternativePhones ? JSON.stringify(alternativePhones) : null

    const customer = await prisma.customer.create({
      data: {
        name,
        phone,
        email,
        address,
        addressDetail,
        city,
        province,
        postalCode,
        notes,
        tags: tagsJson,
        alternativePhones: phonesJson,
        isActive: isActive ?? true,
      },
    })

    // Log audit
    await logCustomerCreate(session.user.id, customer.id, name)

    // Return with parsed fields
    return NextResponse.json({
      ...customer,
      tags: tags || [],
      alternativePhones: alternativePhones || [],
    }, { status: 201 })
  } catch (error) {
    console.error('Create customer error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
