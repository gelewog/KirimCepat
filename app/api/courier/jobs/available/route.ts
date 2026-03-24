import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { hasActiveJob } from '@/lib/auto-assign'

// GET /api/courier/jobs/available - Get available jobs that can be taken by any courier
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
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

    // Check if courier is verified
    if (!courier.isVerified) {
      return NextResponse.json(
        { error: 'Akun Anda belum diverifikasi. Harap tunggu verifikasi dari admin.' },
        { status: 403 }
      )
    }

    // Get search params
    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status') || 'MENUNGGU'
    const itemType = searchParams.get('itemType')
    const minWeight = searchParams.get('minWeight')
    const maxWeight = searchParams.get('maxWeight')
    const sortBy = searchParams.get('sortBy') || 'createdAt'

    // Build where clause - get jobs that are available (not assigned yet)
    const where: any = {
      // Jobs that are waiting (not assigned to any courier)
      status: status,
      courierId: null, // Available jobs have no courier assigned
    }

    // Filter by item type if provided
    if (itemType) {
      where.itemType = itemType
    }

    // Filter by weight range if provided
    if (minWeight || maxWeight) {
      where.weight = {}
      if (minWeight) where.weight.gte = parseFloat(minWeight)
      if (maxWeight) where.weight.lte = parseFloat(maxWeight)
    }

    // Get available jobs
    const jobs = await prisma.delivery.findMany({
      where,
      orderBy: sortBy === 'weight'
        ? [{ weight: 'asc' }, { createdAt: 'desc' }]
        : { createdAt: 'desc' },
      take: 50, // Limit results
    })

    // Get count of total available jobs
    const totalAvailable = await prisma.delivery.count({
      where: {
        status: 'MENUNGGU',
        courierId: null,
      },
    })

    return NextResponse.json({
      jobs: jobs,
      total: totalAvailable,
      available: jobs.length,
    })
  } catch (error) {
    console.error('Get available jobs error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil job tersedia' },
      { status: 500 }
    )
  }
}

// POST /api/courier/jobs/available/:id/take - Take an available job
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
      )
    }

    // Extract job ID from URL
    const url = request.nextUrl.pathname
    const idMatch = url.match(/\/available\/(\d+)/)
    const jobId = idMatch ? parseInt(idMatch[1]) : null

    if (!jobId) {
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

    // Check if courier already has an active job
    const courierHasActiveJob = await hasActiveJob(courier.id)
    if (courierHasActiveJob) {
      return NextResponse.json(
        { error: 'Anda masih memiliki job aktif. Selesaikan job tersebut terlebih dahulu sebelum mengambil job baru.' },
        { status: 400 }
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
