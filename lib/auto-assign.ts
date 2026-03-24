import { prisma } from '@/lib/prisma'

/**
 * Calculate distance between two coordinates using Haversine formula
 * @returns Distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180)
}

/**
 * Check if a courier has an active job
 * Active jobs are: DITUGASKAN, DITERIMA, DALAM_PERJALANAN
 */
export async function hasActiveJob(courierId: number): Promise<boolean> {
  const activeJob = await prisma.delivery.findFirst({
    where: {
      courierId,
      status: {
        in: ['DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN']
      }
    },
    select: { id: true }
  })
  return !!activeJob
}

/**
 * Get all available couriers (verified and has no active job)
 * sorted by distance from the given location
 */
export async function getNearestAvailableCourier(
  senderLatitude: number | null,
  senderLongitude: number | null
): Promise<{
  courier: any;
  distance: number;
} | null> {
  
  // If no coordinates provided, just return a random available courier
  if (!senderLatitude || !senderLongitude) {
    const availableCourier = await prisma.courier.findFirst({
      where: {
        isVerified: true,
        user: {
          status: 'ACTIVE'
        }
      },
      include: {
        user: {
          select: { id: true, name: true, email: true }
        },
        locations: {
          orderBy: { timestamp: 'desc' },
          take: 1
        }
      }
    })
    
    if (!availableCourier) return null
    
    // Check if courier has active job
    const hasActive = await hasActiveJob(availableCourier.id)
    if (hasActive) return null
    
    return {
      courier: availableCourier,
      distance: 0
    }
  }

  // Get all verified couriers with their latest location
  const couriers = await prisma.courier.findMany({
    where: {
      isVerified: true,
      user: {
        status: 'ACTIVE'
      }
    },
    include: {
      user: {
        select: { id: true, name: true, email: true }
      },
      locations: {
        orderBy: { timestamp: 'desc' },
        take: 1
      }
    }
  })

  // Filter couriers and calculate distance
  const availableCouriersWithDistance = await Promise.all(
    couriers.map(async (courier) => {
      const location = courier.locations[0]
      
      // Skip couriers without location
      if (!location) return null
      
      // Skip couriers with active job
      const hasActive = await hasActiveJob(courier.id)
      if (hasActive) return null
      
      const distance = calculateDistance(
        senderLatitude,
        senderLongitude,
        location.latitude,
        location.longitude
      )
      
      return {
        courier,
        distance
      }
    })
  )

  // Filter out nulls and sort by distance
  const sortedCouriers = availableCouriersWithDistance
    .filter((item): item is { courier: any; distance: number } => item !== null)
    .sort((a, b) => a.distance - b.distance)

  // Return the nearest courier
  return sortedCouriers.length > 0 ? sortedCouriers[0] : null
}

/**
 * Auto-assign a delivery to the nearest available courier
 */
export async function autoAssignDelivery(deliveryId: number): Promise<{
  success: boolean;
  courierId?: number;
  message: string;
}> {
  try {
    // Get the delivery with address info (using new relation table)
    // Note: Using any type assertion because Prisma client hasn't been regenerated yet
    const delivery = await prisma.delivery.findUnique({
      where: { id: deliveryId },
      include: {
        address: true
      }
    }) as any

    if (!delivery) {
      return { success: false, message: 'Delivery not found' }
    }

    // Check if already assigned
    if (delivery.courierId) {
      return { success: false, message: 'Delivery already assigned to a courier' }
    }

    // Check if status is still MENUNGGU
    if (delivery.status !== 'MENUNGGU') {
      return { success: false, message: 'Delivery status is not MENUNGGU' }
    }

    // Get sender coordinates from new DeliveryAddress table
    const senderLatitude = delivery.address?.senderLatitude || null
    const senderLongitude = delivery.address?.senderLongitude || null

    // Find nearest available courier
    const nearestCourier = await getNearestAvailableCourier(
      senderLatitude,
      senderLongitude
    )

    if (!nearestCourier) {
      return { success: false, message: 'No available courier found' }
    }

    // Assign delivery to courier
    await prisma.delivery.update({
      where: { id: deliveryId },
      data: {
        courierId: nearestCourier.courier.id,
        status: 'DITUGASKAN'
      }
    })

    // Create delivery log
    await prisma.deliveryLog.create({
      data: {
        deliveryId,
        status: 'DITUGASKAN',
        note: `Otomatis ditugaskan ke kurir ${nearestCourier.courier.phone} (jarak: ${nearestCourier.distance.toFixed(2)} km)`,
        createdBy: 0 // System
      }
    })

    // Create notification for courier
    await prisma.pushNotification.create({
      data: {
        userId: nearestCourier.courier.userId,
        title: '📦 Job Baru Ditugaskan!',
        body: `Anda mendapat tugas pengiriman. Jarak: ${nearestCourier.distance.toFixed(2)} km dari lokasi Anda.`,
        type: 'JOB',
        data: JSON.stringify({ deliveryId, action: 'view_job' })
      }
    })

    return {
      success: true,
      courierId: nearestCourier.courier.id,
      message: `Delivery assigned to courier ${nearestCourier.courier.phone} (${nearestCourier.distance.toFixed(2)} km)`
    }
  } catch (error) {
    console.error('Auto-assign error:', error)
    return { success: false, message: 'Failed to auto-assign delivery' }
  }
}
