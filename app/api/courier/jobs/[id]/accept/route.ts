import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logJobAccepted, createAuditLog, COURIER_ACTIONS, AUDIT_ENTITIES } from '@/lib/audit'
import { notifyAdmins } from '@/lib/notifications'

interface RouteParams {
  params: Promise<{ id: string }>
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

    // Check if job is available for taking (MENUNGGU status and no courier assigned)
    if (delivery.status !== 'MENUNGGU') {
      return NextResponse.json(
        { error: `Job dengan status ${delivery.status} tidak bisa diterima. Status harus MENUNGGU` },
        { status: 400 }
      )
    }

    if (delivery.courierId !== null) {
      return NextResponse.json(
        { error: 'Job ini sudah diambil oleh kurir lain' },
        { status: 400 }
      )
    }

    // Check if courier already has an active job
    const activeJob = await prisma.delivery.findFirst({
      where: {
        courierId: courier.id,
        status: {
          in: ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN']
        }
      }
    })

    if (activeJob) {
      return NextResponse.json(
        { error: 'Anda masih memiliki job aktif. Selesaikan job tersebut terlebih dahulu sebelum mengambil job baru.' },
        { status: 400 }
      )
    }

    // Update status to DITUGASKAN (job has been assigned to courier)
    const updatedDelivery = await prisma.delivery.update({
      where: { id: parseInt(id) },
      data: {
        courierId: courier.id,
        status: 'DITUGASKAN',
      },
    })

    // Create delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId: delivery.id,
        status: 'DITUGASKAN',
        note: `Job diambil oleh kurir ${courier.licensePlate || courier.phone}`,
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
