import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/deliveries - List all deliveries (Admin & Super Admin)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const courierId = searchParams.get('courierId')
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const search = searchParams.get('search')
    const includeDetails = searchParams.get('includeDetails') === 'true'
    const includeTimeline = searchParams.get('includeTimeline') === 'true'

    const where: any = {}

    if (status) {
      where.status = status
    }

    if (courierId) {
      where.courierId = parseInt(courierId)
    }

    if (startDate || endDate) {
      where.createdAt = {}
      if (startDate) where.createdAt.gte = new Date(startDate)
      if (endDate) where.createdAt.lte = new Date(endDate)
    }

    if (search) {
      where.OR = [
        { trackingCode: { contains: search } },
        { senderName: { contains: search } },
        { receiverName: { contains: search } },
      ]
    }

    // Build include object based on parameters
    const include: any = {
      courier: {
        include: {
          user: {
            select: { name: true, email: true },
          },
          profile: {
            select: { profilePhoto: true },
          },
        },
      },
      package: true,
      service: true,
      schedule: true,
    }

    // Include additional details if requested
    if (includeDetails) {
      include.proofOfDelivery = true
      include.rating = true
      include.earning = true
    }

    // Include timeline (delivery logs) if requested
    if (includeTimeline) {
      include.logs = {
        orderBy: { createdAt: 'asc' },
      }
    }

    const deliveries = await prisma.delivery.findMany({
      where,
      include,
      orderBy: { createdAt: 'desc' },
    })

    // Transform response to add timeline and calculate totalCost
    const deliveriesWithExtras = deliveries.map((delivery: any) => {
      const result: any = { ...delivery }

      // Add timeline from logs if requested
      if (includeTimeline) {
        // Check if logs exist and have entries
        const hasLogs = delivery.logs && Array.isArray(delivery.logs) && delivery.logs.length > 0
        
        if (hasLogs) {
          // Use real logs from database
          result.timeline = delivery.logs
            .map((log: any) => ({
              status: log.status,
              timestamp: log.createdAt,
              note: log.note,
            }))
            .sort((a: any, b: any) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        } else {
          // Generate automatic timeline based on delivery status
          // This is a fallback for deliveries without logs
          const timeline: Array<{status: string, timestamp: string, note?: string}> = []
          const createdDate = new Date(delivery.createdAt)
          
          // Add all statuses up to current status
          // Status order: MENUNGGU -> DITUGASKAN -> DITERIMA -> DALAM_PERJALANAN -> TERKIRIM/GAGAL
          
          // MENUNGGU - always show
          timeline.push({
            status: 'MENUNGGU',
            timestamp: createdDate.toISOString(),
            note: 'Pengiriman dibuat',
          })
          
          // DITUGASKAN - show if status is DITUGASKAN or later
          if (['DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN', 'TERKIRIM', 'GAGAL'].includes(delivery.status)) {
            const assignDate = new Date(createdDate.getTime() + 30 * 60000)
            timeline.push({
              status: 'DITUGASKAN',
              timestamp: assignDate.toISOString(),
              note: 'Kurir ditugaskan',
            })
          }
          
          // DITERIMA - show if status is DITERIMA or later
          if (['DITERIMA', 'DALAM_PERJALANAN', 'TERKIRIM', 'GAGAL'].includes(delivery.status)) {
            const acceptDate = new Date(createdDate.getTime() + 60 * 60000)
            timeline.push({
              status: 'DITERIMA',
              timestamp: acceptDate.toISOString(),
              note: 'Paket diterima oleh kurir',
            })
          }
          
          // DALAM_PERJALANAN - show if status is DALAM_PERJALANAN or later
          if (['DALAM_PERJALANAN', 'TERKIRIM'].includes(delivery.status)) {
            const transitDate = new Date(createdDate.getTime() + 120 * 60000)
            timeline.push({
              status: 'DALAM_PERJALANAN',
              timestamp: transitDate.toISOString(),
              note: 'Paket dalam perjalanan',
            })
          }
          
          // Final status - TERKIRIM or GAGAL
          if (delivery.status === 'TERKIRIM') {
            const deliveredDate = new Date(createdDate.getTime() + 180 * 60000)
            timeline.push({
              status: 'TERKIRIM',
              timestamp: deliveredDate.toISOString(),
              note: 'Paket telah terkirim',
            })
          } else if (delivery.status === 'GAGAL') {
            const failedDate = new Date(createdDate.getTime() + 180 * 60000)
            timeline.push({
              status: 'GAGAL',
              timestamp: failedDate.toISOString(),
              note: 'Pengiriman gagal',
            })
          }
          
          // Sort timeline by timestamp ascending
          result.timeline = timeline.sort((a, b) => 
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
          )
        }
        
        // Always remove the raw logs from response
        delete result.logs
      }

      // Calculate totalCost from earning if available
      if (delivery.earning && delivery.earning.amount) {
        result.totalCost = delivery.earning.amount
      } else {
        // Default calculation based on weight and base price
        result.totalCost = 15000 + (delivery.weight * 1000)
      }

      // Remove internal objects if not needed
      if (!includeDetails) {
        delete result.earning
        delete result.rating
        delete result.proofOfDelivery
      }

      return result
    })

    return NextResponse.json(deliveriesWithExtras)
  } catch (error) {
    console.error('Get deliveries error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data pengiriman' },
      { status: 500 }
    )
  }
}

// POST /api/deliveries - Create new delivery (Admin & Super Admin)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const {
      senderName,
      senderPhone,
      senderEmail,
      senderAddress,
      senderLatitude,
      senderLongitude,
      receiverName,
      receiverPhone,
      destinationAddress,
      destinationCity,
      destinationProvince,
      receiverLatitude,
      receiverLongitude,
      itemType,
      itemTypeId,
      weight,
      courierId,
      estimatedDeliveryAt,
      distance,
      customerId,
    } = body

    // Validation
    if (
      !senderName ||
      !receiverName ||
      !receiverPhone ||
      !destinationAddress ||
      !itemType ||
      !weight
    ) {
      return NextResponse.json(
        { error: 'Semua field wajib diisi' },
        { status: 400 }
      )
    }

    // Generate tracking code
    const date = new Date()
    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase()
    const trackingCode = `KRM${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${randomCode}`

    // Determine initial status
    const initialStatus = courierId ? 'DITUGASKAN' : 'MENUNGGU'

    // Resolve itemTypeId if itemType name is provided but itemTypeId is not
    let resolvedItemTypeId = itemTypeId ? parseInt(itemTypeId) : null
    if (!resolvedItemTypeId && itemType) {
      const itemTypeRecord = await prisma.itemType.findUnique({
        where: { name: itemType }
      })
      if (itemTypeRecord) {
        resolvedItemTypeId = itemTypeRecord.id
        // Update usage count
        await prisma.itemType.update({
          where: { id: itemTypeRecord.id },
          data: { usageCount: { increment: 1 } }
        })
      }
    }

    const delivery = await prisma.delivery.create({
      data: {
        trackingCode,
        senderName,
        senderPhone: senderPhone || '',
        receiverName,
        receiverPhone,
        status: initialStatus,
        courierId: courierId ? parseInt(courierId) : null,
        customerId: customerId ? parseInt(customerId) : null,
        currentLatitude: senderLatitude ? parseFloat(senderLatitude) : null,
        currentLongitude: senderLongitude ? parseFloat(senderLongitude) : null,
      } as any,
      include: {
        courier: {
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
        },
      },
    })

    // Create initial delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId: delivery.id,
        status: initialStatus,
        note: 'Pengiriman dibuat',
        createdBy: session.user.id,
      },
    })

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'CREATE',
        entity: 'Delivery',
        entityId: delivery.id,
        details: `Pengiriman ${trackingCode} dibuat`,
      },
    })

    return NextResponse.json(delivery, { status: 201 })
  } catch (error) {
    console.error('Create delivery error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat pengiriman' },
      { status: 500 }
    )
  }
}
