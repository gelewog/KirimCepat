import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { calculateDistance, hasActiveJob } from '@/lib/auto-assign';

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { deliveryIds, courierId, forceAssign = false } = body;

    if (!deliveryIds || !Array.isArray(deliveryIds) || deliveryIds.length === 0) {
      return NextResponse.json(
        { error: 'deliveryIds array is required' },
        { status: 400 }
      );
    }

    if (!courierId) {
      return NextResponse.json(
        { error: 'courierId is required' },
        { status: 400 }
      );
    }

    // Verify courier exists and is available
    const courier = await prisma.courier.findUnique({
      where: { id: courierId },
      include: { user: true }
    });

    if (!courier || !courier.isVerified) {
      return NextResponse.json(
        { error: 'Courier not found or not verified' },
        { status: 404 }
      );
    }

    // Check if courier has active job (unless forceAssign is true)
    if (!forceAssign) {
      const courierHasActiveJob = await hasActiveJob(courierId);
      if (courierHasActiveJob) {
        return NextResponse.json(
          { error: 'Kurier sedang memiliki job aktif. Gunakan forceAssign=true untuk memaksa penugasan.' },
          { status: 400 }
        );
      }
    }

    // Assign deliveries to courier
    const results = await Promise.all(
      deliveryIds.map(async (deliveryId: number) => {
        const delivery = await prisma.delivery.update({
          where: { id: deliveryId },
          data: { 
            courierId,
            status: 'DITUGASKAN'
          },
          include: {
            courier: {
              include: { user: true }
            }
          }
        });

        // Create log entry
        await prisma.deliveryLog.create({
          data: {
            deliveryId,
            status: 'DITUGASKAN',
            note: `Assigned to courier via auto-assign by admin`,
            createdBy: session.user.id
          }
        });

        // Create notification for courier
        await prisma.pushNotification.create({
          data: {
            userId: courier.userId,
            title: '📦 New Delivery Assigned!',
            body: `Anda mendapat tugas pengiriman ${delivery.trackingCode}`,
            type: 'JOB',
            data: JSON.stringify({ deliveryId, action: 'view_job' })
          }
        });

        return delivery;
      })
    );

    return NextResponse.json({
      assigned: results.length,
      deliveries: results.map(d => ({
        id: d.id,
        trackingCode: d.trackingCode,
        status: d.status
      }))
    });
  } catch (error) {
    console.error('Error in auto-assign:', error);
    return NextResponse.json(
      { error: 'Failed to assign deliveries' },
      { status: 500 }
    );
  }
}

// Get available couriers for auto-assignment
export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const deliveryId = searchParams.get('deliveryId');

    // Get available verified couriers
    const couriers = await prisma.courier.findMany({
      where: {
        isVerified: true
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        deliveries: {
          where: {
            status: {
              in: ['DITUGASKAN', 'DITERIMA', 'DALAM_PERJALANAN']
            }
          },
          select: { id: true }
        },
        locations: {
          orderBy: { timestamp: 'desc' },
          take: 1,
          select: {
            latitude: true,
            longitude: true,
            timestamp: true
          }
        }
      }
    });

    // Get pending deliveries if deliveryId provided
    let pendingDeliveries = [];
    let deliveryLocation = null;
    if (deliveryId) {
      const delivery = await prisma.delivery.findUnique({
        where: { id: parseInt(deliveryId) },
        select: { 
          senderLatitude: true,
          senderLongitude: true,
          senderAddress: true,
          destinationAddress: true 
        }
      });
      
      if (delivery) {
        deliveryLocation = {
          lat: delivery.senderLatitude,
          lng: delivery.senderLongitude,
          address: delivery.senderAddress || delivery.destinationAddress
        };
        
        pendingDeliveries = await prisma.delivery.findMany({
          where: {
            status: 'MENUNGGU',
            courierId: null
          },
          select: {
            id: true,
            trackingCode: true,
            senderAddress: true,
            senderLatitude: true,
            senderLongitude: true
          },
          take: 20
        });
      }
    }

    // Format courier data with stats and calculate distance if delivery location is provided
    const formattedCouriers = couriers.map(c => {
      let distance = null;
      if (deliveryLocation && c.locations[0]) {
        distance = calculateDistance(
          deliveryLocation.lat || 0,
          deliveryLocation.lng || 0,
          c.locations[0].latitude,
          c.locations[0].longitude
        );
      }
      return {
        id: c.id,
        name: c.user.name,
        phone: c.phone,
        vehicleType: c.vehicleType,
        licensePlate: c.licensePlate,
        activeJobs: c.deliveries.length,
        hasActiveJob: c.deliveries.length > 0,
        distance: distance ? parseFloat(distance.toFixed(2)) : null,
        lastLocation: c.locations[0] ? {
          lat: c.locations[0].latitude,
          lng: c.locations[0].longitude,
          timestamp: c.locations[0].timestamp
        } : null
      };
    });

    // Sort couriers by distance if delivery location is provided
    if (deliveryLocation) {
      formattedCouriers.sort((a, b) => {
        if (a.distance === null && b.distance === null) return 0;
        if (a.distance === null) return 1;
        if (b.distance === null) return -1;
        return a.distance - b.distance;
      });
    }

    return NextResponse.json({
      couriers: formattedCouriers,
      pendingDeliveries,
      deliveryLocation
    });
  } catch (error) {
    console.error('Error fetching auto-assign data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}
