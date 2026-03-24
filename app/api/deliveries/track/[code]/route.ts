import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/deliveries/track/[code] - Track delivery by tracking code (Public)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  try {
    const { code: trackingCode } = await params

    if (!trackingCode) {
      return NextResponse.json(
        { error: 'Kode tracking wajib diisi' },
        { status: 400 }
      )
    }

    // Find delivery by tracking code
    const delivery = await prisma.delivery.findUnique({
      where: { trackingCode },
      include: {
        courier: {
          include: {
            user: {
              select: { name: true },
            },
            locations: {
              orderBy: { timestamp: 'desc' },
              take: 1,
            },
          },
        },
        logs: {
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
        proofOfDelivery: true,
        // Include new relation tables
        service: true,
        package: true,
        schedule: true,
        address: true,
      },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Pengiriman tidak ditemukan. Periksa kembali kode tracking Anda.' },
        { status: 404 }
      )
    }

    // Transform logs to history format (for tracking page)
    const history = delivery.logs.map((log) => ({
      id: log.id.toString(),
      status: log.status,
      location: '',
      description: log.note || `Status: ${log.status}`,
      timestamp: log.createdAt.toISOString(),
    }))

    // Get courier's latest location
    const courierLocation = delivery.courier?.locations?.[0] || null

    // Get courier rating from CourierRating table
    let courierRating = 4.5
    let totalDeliveries = 0
    if (delivery.courierId) {
      const ratingStats = await prisma.courierRating.aggregate({
        where: { courierId: delivery.courierId },
        _avg: { rating: true },
        _count: { rating: true }
      })
      courierRating = ratingStats._avg.rating || 4.5
      totalDeliveries = await prisma.delivery.count({
        where: { courierId: delivery.courierId, status: 'TERKIRIM' }
      })
    }

    // Calculate price - use DeliveryService totalCost if available
    const deliveryService = delivery.service
    const deliveryPackage = delivery.package
    const deliverySchedule = delivery.schedule
    const deliveryAddress = delivery.address
    
    const subtotal = deliveryService?.shippingCost || deliveryService?.totalCost || 10000
    const insurance = deliveryService?.insuranceCost || 0
    const tax = Math.round(subtotal * 0.1)
    const total = deliveryService?.totalCost || subtotal + insurance + tax

    // Format response
    const response = {
      id: delivery.id.toString(),
      trackingCode: delivery.trackingCode,
      status: delivery.status,
      senderName: deliveryAddress?.senderName || delivery.senderName || '',
      senderPhone: deliveryAddress?.senderPhone || delivery.senderPhone || '',
      senderEmail: deliveryAddress?.senderEmail || '',
      senderAddress: deliveryAddress?.senderAddress || '',
      receiverName: deliveryAddress?.receiverName || delivery.receiverName || '',
      receiverPhone: deliveryAddress?.receiverPhone || delivery.receiverPhone || '',
      receiverEmail: deliveryAddress?.receiverEmail || '',
      destinationAddress: deliveryAddress?.receiverAddress || '',
      destinationCity: deliveryAddress?.receiverCity || '',
      destinationProvince: deliveryAddress?.receiverProvince || '',
      itemType: 'Barang',
      itemDescription: deliveryPackage?.itemDescription || '',
      weight: deliveryPackage?.weight || 1,
      distance: deliverySchedule?.distance || 0,
      serviceType: deliveryService?.serviceType || 'REGULAR',
      notes: '',
      estimatedDelivery: deliverySchedule?.estimatedDeliveryAt?.toISOString() || new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      estimatedDeliveryAt: deliverySchedule?.estimatedDeliveryAt?.toISOString(),
      actualDelivery: delivery.status === 'TERKIRIM' ? new Date().toISOString() : null,
      createdAt: delivery.createdAt.toISOString(),
      // Koordinat GPS untuk tracking rute
      senderLatitude: deliveryAddress?.senderLatitude,
      senderLongitude: deliveryAddress?.senderLongitude,
      receiverLatitude: deliveryAddress?.receiverLatitude,
      receiverLongitude: deliveryAddress?.receiverLongitude,
      currentLatitude: courierLocation?.latitude || delivery.currentLatitude,
      currentLongitude: courierLocation?.longitude || delivery.currentLongitude,
      courier: delivery.courier
        ? {
            id: delivery.courier.id.toString(),
            name: delivery.courier.user.name,
            phone: delivery.courier.phone,
            photo: null,
            rating: courierRating,
            totalDeliveries: totalDeliveries,
            vehicleType: delivery.courier.vehicleType,
            currentLocation: courierLocation
              ? {
                  lat: courierLocation.latitude,
                  lng: courierLocation.longitude,
                  lastUpdate: courierLocation.timestamp.toISOString(),
                }
              : null,
          }
        : null,
      history,
      proofOfDelivery: delivery.proofOfDelivery
        ? {
            photo: delivery.proofOfDelivery.imageUrl,
            signature: delivery.receiverName || '', // Use receiver name as receivedBy if no signature
            receivedBy: delivery.receiverName || 'Penerima',
            timestamp: delivery.proofOfDelivery.createdAt.toISOString(),
          }
        : null,
      price: {
        subtotal,
        insurance,
        tax,
        total,
      },
      package: {
        length: deliveryPackage?.length || null,
        width: deliveryPackage?.width || null,
        height: deliveryPackage?.height || null,
        description: deliveryPackage?.itemDescription || '',
        category: 'Barang',
        isFragile: deliveryPackage?.isFragile || false,
      },
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Track delivery error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat melacak pengiriman' },
      { status: 500 }
    )
  }
}
