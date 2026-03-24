import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST /api/courier/jobs/available/[id]/take - Take an available job
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
      )
    }

    // Get job ID from params
    const { id: jobIdStr } = await params
    const jobId = parseInt(jobIdStr)

    if (isNaN(jobId)) {
      return NextResponse.json(
        { error: 'ID job tidak valid' },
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

    if (!courier.isVerified) {
      return NextResponse.json(
        { error: 'Akun Anda belum diverifikasi' },
        { status: 403 }
      )
    }

    // Get the job
    const job = await prisma.delivery.findUnique({
      where: { id: jobId },
    })

    if (!job) {
      return NextResponse.json(
        { error: 'Job tidak ditemukan' },
        { status: 404 }
      )
    }

    // Check if job is available
    if (job.status !== 'MENUNGGU') {
      return NextResponse.json(
        { error: 'Job ini tidak tersedia. Status: ' + job.status },
        { status: 400 }
      )
    }

    if (job.courierId !== null) {
      return NextResponse.json(
        { error: 'Job ini sudah diambil oleh kurir lain' },
        { status: 400 }
      )
    }

    // Update job to assign to this courier
    const updatedJob = await prisma.delivery.update({
      where: { id: jobId },
      data: {
        courierId: courier.id,
        status: 'DITUGASKAN',
      },
    })

    // Create delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId: jobId,
        status: 'DITUGASKAN',
        note: `Job diambil oleh kurir ${courier.licensePlate || courier.phone}`,
        createdBy: session.user.id,
      },
    })

    return NextResponse.json({
      success: true,
      message: 'Job berhasil diambil',
      job: updatedJob,
    })
  } catch (error) {
    console.error('Take available job error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil job' },
      { status: 500 }
    )
  }
}
