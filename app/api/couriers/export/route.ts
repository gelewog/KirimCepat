import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// GET /api/couriers/export - Export couriers data to CSV
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'csv'
    
    // Get filter parameters
    const search = searchParams.get('search') || ''
    const verified = searchParams.get('verified')
    const status = searchParams.get('status')
    const vehicleType = searchParams.get('vehicleType')

    // Build where clause
    const where: any = {}

    if (search) {
      where.OR = [
        { user: { name: { contains: search, mode: 'insensitive' } } } as any,
        { user: { email: { contains: search, mode: 'insensitive' } } } as any,
        { phone: { contains: search } } as any,
        { licensePlate: { contains: search, mode: 'insensitive' } } as any,
      ]
    }

    if (verified !== null && verified !== undefined) {
      where.isVerified = verified === 'true'
    }

    if (status) {
      where.user = {
        ...where.user,
        status: status,
      } as any
    }

    if (vehicleType) {
      where.vehicleType = vehicleType.toUpperCase()
    }

    // Limit export to prevent memory issues
    const MAX_EXPORT = 10000
    const take = Math.min(1000, MAX_EXPORT)

    // Fetch couriers with limit for export
    const couriers = await prisma.courier.findMany({
      where,
      take,
      include: {
        user: {
          select: {
            name: true,
            email: true,
            status: true,
            createdAt: true,
          },
        },
        profile: {
          select: {
            address: true,
            city: true,
            province: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    })

    if (format === 'json') {
      return NextResponse.json({
        couriers: couriers.map(c => ({
          id: c.id,
          name: c.user.name,
          email: c.user.email,
          phone: c.phone,
          vehicleType: c.vehicleType,
          vehicleBrand: c.vehicleBrand || '',
          vehicleYear: c.vehicleYear || '',
          licensePlate: c.licensePlate || '',
          isVerified: c.isVerified,
          status: c.user.status,
          city: c.profile?.city || '',
          province: c.profile?.province || '',
          createdAt: c.createdAt.toISOString(),
        })),
        total: couriers.length,
      })
    }

    // CSV Export
    const headers = [
      'ID',
      'Nama',
      'Email',
      'No. HP',
      'Jenis Kendaraan',
      'Merek',
      'Tahun',
      'Plat Nomor',
      'Status Verifikasi',
      'Status Akun',
      'Kota',
      'Provinsi',
      'Tanggal Daftar',
    ]

    const csvRows = [headers.join(',')]

    for (const courier of couriers) {
      const row = [
        courier.id,
        `"${courier.user.name.replace(/"/g, '""')}"`,
        `"${courier.user.email.replace(/"/g, '""')}"`,
        `"${courier.phone.replace(/"/g, '""')}"`,
        courier.vehicleType,
        `"${(courier.vehicleBrand || '').replace(/"/g, '""')}"`,
        courier.vehicleYear || '',
        `"${(courier.licensePlate || '').replace(/"/g, '""')}"`,
        courier.isVerified ? 'Terverifikasi' : 'Belum Terverifikasi',
        courier.user.status,
        `"${(courier.profile?.city || '').replace(/"/g, '""')}"`,
        `"${(courier.profile?.province || '').replace(/"/g, '""')}"`,
        courier.createdAt.toISOString(),
      ]
      csvRows.push(row.join(','))
    }

    const csvContent = csvRows.join('\n')

    return new NextResponse(csvContent, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename=couriers-${new Date().toISOString().split('T')[0]}.csv`,
      },
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
