import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Valid issue types
const ISSUE_TYPES = [
  'ACCIDENT',
  'TRAFFIC_JAM',
  'VEHICLE_ISSUE',
  'RECIPIENT_NOT_AVAILABLE',
  'PACKAGE_DAMAGED',
  'WEATHER_ISSUE',
  'ROAD_CLOSURE',
  'SECURITY_CONCERN',
  'ADDRESS_ISSUE',
  'DELAYED_PICKUP',
  'CUSTOMER_REQUEST',
  'ADDRESS_WRONG',
  'RECIPIENT_NOT_FOUND',
  'RECIPIENT_REFUSED',
  'DAMAGED',
  'LOST',
  'DELAYED',
  'WEATHER',
  'TRAFFIC',
  'VEHICLE_BREAKDOWN',
  'OTHER'
]

// Valid statuses
const ISSUE_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'REJECTED']

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 })
    }

    // Get deliveries assigned to this courier
    const courierDeliveries = await prisma.delivery.findMany({
      where: { courierId: courier.id },
      select: { id: true }
    })
    
    const deliveryIds = courierDeliveries.map(d => d.id)

    // Build where clause
    const where: any = {
      deliveryId: { in: deliveryIds }
    }

    if (status && ISSUE_STATUSES.includes(status)) {
      where.status = status
    }

    // Get total count
    const totalIssues = await prisma.deliveryIssue.count({ where })

    // Get paginated issues
    const issues = await prisma.deliveryIssue.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      include: {
        delivery: {
          select: {
            id: true,
            trackingCode: true,
            receiverName: true,
            receiverPhone: true,
            destinationAddress: true,
            status: true
          }
        },
        reporter: {
          select: {
            name: true
          }
        },
        resolver: {
          select: {
            name: true
          }
        }
      }
    })

    // Get statistics
    const [openCount, inProgressCount, resolvedCount, rejectedCount] = await Promise.all([
      prisma.deliveryIssue.count({ where: { deliveryId: { in: deliveryIds }, status: 'OPEN' } }),
      prisma.deliveryIssue.count({ where: { deliveryId: { in: deliveryIds }, status: 'IN_PROGRESS' } }),
      prisma.deliveryIssue.count({ where: { deliveryId: { in: deliveryIds }, status: 'RESOLVED' } }),
      prisma.deliveryIssue.count({ where: { deliveryId: { in: deliveryIds }, status: 'REJECTED' } })
    ])

    return NextResponse.json({
      stats: {
        total: totalIssues,
        open: openCount,
        inProgress: inProgressCount,
        resolved: resolvedCount,
        rejected: rejectedCount
      },
      issues: issues.map(issue => ({
        id: issue.id,
        issueType: issue.issueType,
        description: issue.description,
        evidenceUrl: issue.evidenceUrl,
        status: issue.status,
        resolution: issue.resolution,
        resolvedAt: issue.resolvedAt,
        createdAt: issue.createdAt,
        reporterName: issue.reporter.name,
        resolverName: issue.resolver?.name || null,
        delivery: issue.delivery
      })),
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalIssues / limit),
        totalIssues
      }
    })
  } catch (error) {
    console.error('Get courier issues error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { 
      deliveryId, 
      type, 
      severity, 
      description, 
      additionalNotes, 
      attachments, 
      estimatedDelay, 
      location, 
      priority,
      reportedAt 
    } = body

    // Validate required fields
    if (!deliveryId || !type || !description) {
      return NextResponse.json(
        { error: 'Missing required fields: deliveryId, type, and description are required' },
        { status: 400 }
      )
    }

    // Validate issue type
    if (!ISSUE_TYPES.includes(type)) {
      return NextResponse.json(
        { error: `Invalid issue type. Must be one of: ${ISSUE_TYPES.join(', ')}` },
        { status: 400 }
      )
    }

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id }
    })

    if (!courier) {
      return NextResponse.json({ error: 'Courier not found' }, { status: 404 })
    }

    // Verify delivery belongs to this courier
    const delivery = await prisma.delivery.findFirst({
      where: { 
        id: deliveryId,
        courierId: courier.id
      }
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Delivery not found or not assigned to this courier' },
        { status: 404 }
      )
    }

    // Create the issue
    const issue = await prisma.deliveryIssue.create({
      data: {
        deliveryId,
        reporterId: session.user.id,
        issueType: type,
        description,
        severity: severity || 'MEDIUM',
        priority: priority || 'normal',
        additionalNotes,
        estimatedDelay: estimatedDelay || null,
        reportedAt: reportedAt ? new Date(reportedAt) : new Date(),
        locationLat: location?.lat || null,
        locationLng: location?.lng || null,
        attachments: attachments ? JSON.stringify(attachments) : null,
        status: 'OPEN'
      }
    })

    return NextResponse.json({
      success: true,
      message: 'Issue reported successfully',
      issue
    }, { status: 201 })
  } catch (error) {
    console.error('Create courier issue error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
