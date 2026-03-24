import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logJobAccepted, createAuditLog, COURIER_ACTIONS, AUDIT_ENTITIES } from '@/lib/audit'
import { notifyAdmins } from '@/lib/notifications'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/courier/jobs/[id] - Get specific job details
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
      include: {
        logs: {
          include: {
            creator: {
              select: { name: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
        proofOfDelivery: true,
      },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Job tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if this delivery belongs to the courier OR is available (not assigned yet)
    // Allow viewing if: courier owns it OR job is available (courierId is null and status is MENUNGGU)
    const isOwner = delivery.courierId === courier.id
    const isAvailable = delivery.courierId === null && delivery.status === 'MENUNGGU'
    
    if (!isOwner && !isAvailable) {
      return NextResponse.json(
        { error: 'Ini bukan job Anda' },
        { status: 403 }
      )
    }

    return NextResponse.json(delivery)
  } catch (error) {
    console.error('Get job details error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil detail job' },
      { status: 500 }
    )
  }
}

// POST /api/courier/jobs/[id]/accept - Accept a job
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Job tidak ditemukan' },
        { status: 404 }
      )
    }

    if (delivery.courierId !== courier.id) {
      return NextResponse.json(
        { error: 'Ini bukan job Anda' },
        { status: 403 }
      )
    }

    if (delivery.status !== 'DITUGASKAN' && delivery.status !== 'DIAMBIL') {
      return NextResponse.json(
        { error: 'Job dengan status ini tidak bisa diterima' },
        { status: 400 }
      )
    }

    // Update status to DIAMBIL (paket sudah diambil)
    const updatedDelivery = await prisma.delivery.update({
      where: { id: parseInt(id) },
      data: {
        status: 'DIAMBIL',
      },
    })

    // Create delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId: delivery.id,
        status: 'DIAMBIL',
        note: 'Job diambil oleh kurir',
        createdBy: session.user.id,
      },
    })

    // Audit log for job acceptance
    await logJobAccepted(session.user.id, delivery.id, delivery.trackingCode).catch(console.error)

    // Notify admins about job acceptance
    await notifyAdmins(
      '📦 Job Diterima Kurir',
      `${session.user.name || 'Kurir'} telah menerima job ${delivery.trackingCode}`,
      'JOB_ACCEPTED'
    )

    return NextResponse.json(updatedDelivery)
  } catch (error) {
    console.error('Accept job error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menerima job' },
      { status: 500 }
    )
  }
}

// POST /api/courier/jobs/[id]/status - Update job status
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { status, note } = body

    const validStatuses = ['DIAMBIL', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN', 'TERKIRIM', 'GAGAL']
    
    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Status tidak valid' },
        { status: 400 }
      )
    }

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Job tidak ditemukan' },
        { status: 404 }
      )
    }

    if (delivery.courierId !== courier.id) {
      return NextResponse.json(
        { error: 'Ini bukan job Anda' },
        { status: 403 }
      )
    }

    // Status flow validation
    const statusOrder: Record<string, number> = {
      'MENUNGGU': 0,
      'DITUGASKAN': 1,
      'DIAMBIL': 2,
      'DALAM_PERJALANAN': 4,
      'SEDANG_DIKIRIM': 4,
      'MENUJU_TUJUAN': 4,
      'TERKIRIM': 5,
      'GAGAL': 5,
    }

    if (statusOrder[status] <= statusOrder[delivery.status]) {
      return NextResponse.json(
        { error: 'Status tidak bisa mundur atau sama' },
        { status: 400 }
      )
    }

    // Update delivery status
    const updatedDelivery = await prisma.delivery.update({
      where: { id: parseInt(id) },
      data: {
        status: status as any,
      },
    })

    // Create delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId: delivery.id,
        status: status as any,
        note: note || null,
        createdBy: session.user.id,
      },
    })

    // FIXED: Auto-calculate and create earning when delivery is completed (TERKIRIM)
    if (status === 'TERKIRIM' && delivery.courierId) {
      try {
        // Get delivery service info for cost calculation
        const deliveryService = await prisma.deliveryService.findUnique({
          where: { deliveryId: delivery.id }
        })
        
        const deliverySchedule = await prisma.deliverySchedule.findUnique({
          where: { deliveryId: delivery.id }
        })

        // Get commission rate from system config (default 70% for courier)
        const commissionConfig = await prisma.systemConfig.findUnique({
          where: { key: 'courier_commission_rate' }
        })
        const courierCommissionRate = commissionConfig ? parseFloat(commissionConfig.value) / 100 : 0.70

        // Calculate earnings for courier
        const totalCost = deliveryService?.totalCost || 0
        const shippingCost = deliveryService?.shippingCost || 0
        const distance = deliverySchedule?.distance || 0
        
        // Base fee calculation: percentage of shipping cost
        const baseFee = Math.round(shippingCost * courierCommissionRate)
        
        // Distance fee: additional fee based on distance (e.g., Rp 200 per km)
        const distanceFeeConfig = await prisma.systemConfig.findUnique({
          where: { key: 'courier_distance_fee_per_km' }
        })
        const distanceFeePerKm = distanceFeeConfig ? parseFloat(distanceFeeConfig.value) : 200
        const distanceFee = Math.round(distance * distanceFeePerKm)
        
        // Total amount for courier (base + distance)
        const courierEarning = baseFee + distanceFee

        // Check if earning already exists for this delivery
        const existingEarning = await prisma.earning.findUnique({
          where: { deliveryId: delivery.id }
        })

        if (!existingEarning) {
          await prisma.earning.create({
            data: {
              courierId: delivery.courierId,
              deliveryId: delivery.id,
              amount: courierEarning,
              baseFee: baseFee,
              distanceFee: distanceFee,
              bonus: 0,
              period: 'DAILY'
            }
          })
          console.log(`✅ Auto-created earning for delivery ${delivery.id}: Rp ${courierEarning}`)
        }
      } catch (earningError) {
        console.error('Error creating earning:', earningError)
        // Don't fail the status update if earning creation fails
      }
    }

    // Audit log for job status update
    const auditAction = status === 'TERKIRIM' 
      ? COURIER_ACTIONS.JOB_COMPLETED 
      : status === 'DALAM_PERJALANAN'
        ? COURIER_ACTIONS.JOB_STARTED
        : null
    
    if (auditAction) {
      await createAuditLog(
        session.user.id,
        auditAction,
        AUDIT_ENTITIES.DELIVERY,
        delivery.id,
        `${auditAction}: ${delivery.trackingCode} - ${status}`
      ).catch(console.error)
    }

    // Notify admins about completion
    if (status === 'TERKIRIM') {
      await notifyAdmins(
        '✅ Job Selesai',
        `Job ${delivery.trackingCode} telah diselesaikan oleh kurir`,
        'JOB_COMPLETED'
      ).catch(console.error)
    }

    return NextResponse.json(updatedDelivery)
  } catch (error) {
    console.error('Update job status error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate status job' },
      { status: 500 }
    )
  }
}
