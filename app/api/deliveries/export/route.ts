import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get query params for date range
    const searchParams = req.nextUrl.searchParams
    const startDate = searchParams.get('startDate')
    const endDate = searchParams.get('endDate')
    const format = searchParams.get('format') || 'json'

    // Build date filter
    const dateFilter: any = {}
    if (startDate) {
      dateFilter.gte = new Date(startDate)
    }
    if (endDate) {
      dateFilter.lte = new Date(endDate)
    }

    // Fetch deliveries with related data
    const where: any = {}
    if (startDate || endDate) {
      where.createdAt = dateFilter
    }

    const deliveries = await prisma.delivery.findMany({
      where,
      include: {
        sender: true,
        receiver: true,
        courier: {
          include: {
            user: true
          }
        },
        item: true,
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // If JSON format, return JSON
    if (format === 'json') {
      return NextResponse.json({ deliveries })
    }

    // For PDF/Excel, return the data that can be processed client-side
    const exportData = deliveries.map(d => ({
      'Kode Tracking': d.trackingCode,
      'Tanggal': new Date(d.createdAt).toLocaleDateString('id-ID'),
      'Nama Pengirim': d.senderName,
      'Alamat Pengirim': d.senderAddress,
      'Nama Penerima': d.receiverName,
      'Alamat Penerima': d.receiverAddress,
      'No. Telepon Penerima': d.receiverPhone,
      'Nama Kurir': d.courier?.user?.name || '-',
      'Jenis Kendaraan': d.vehicleType || '-',
      'Plat Nomor': d.vehicleNumber || '-',
      'Nama Barang': d.item?.name || '-',
      'Berat (kg)': d.weight || '-',
      'Status': d.status,
      'Biaya': d.totalCost || 0,
    }))

    return NextResponse.json({ 
      data: exportData, 
      total: deliveries.length,
      summary: {
        totalDeliveries: deliveries.length,
        completed: deliveries.filter(d => d.status === 'TERKIRIM').length,
        failed: deliveries.filter(d => d.status === 'GAGAL').length,
        inProgress: deliveries.filter(d => ['DITUGASKAN', 'DIAMBIL', 'DALAM_PERJALANAN', 'MENUJU_TUJUAN'].includes(d.status)).length,
        totalRevenue: deliveries.reduce((sum, d) => sum + (d.totalCost || 0), 0),
      }
    })

  } catch (error) {
    console.error('Error exporting deliveries:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
