import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// POST - Update courier location
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { latitude, longitude, accuracy, speed, heading, battery, isOnline } = body

    // Validate coordinates
    if (latitude === undefined || longitude === undefined) {
      return NextResponse.json(
        { error: 'Latitude and longitude are required' },
        { status: 400 }
      )
    }

    // Get courier ID from session
    const courier = await prisma.courier.findUnique({
      where: { userId: Number(session.user.id) }
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Courier profile not found' },
        { status: 404 }
      )
    }

    // Save location
    const location = await prisma.courierLocation.create({
      data: {
        courierId: courier.id,
        latitude: Number(latitude),
        longitude: Number(longitude),
        accuracy: accuracy ? Number(accuracy) : null,
        speed: speed ? Number(speed) : null,
        heading: heading ? Number(heading) : null,
        battery: battery ? Number(battery) : null,
        isOnline: isOnline !== false,
      }
    })

    return NextResponse.json({
      success: true,
      locationId: location.id,
      timestamp: location.timestamp,
    })

  } catch (error) {
    console.error('Error updating location:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET - Get courier locations (for admin)
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !['ADMIN', 'SUPER_ADMIN'].includes(session.user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const searchParams = req.nextUrl.searchParams
    const courierId = searchParams.get('courierId')
    const activeOnly = searchParams.get('activeOnly') === 'true'
    const includeStats = searchParams.get('includeStats') === 'true'
    const includeJobs = searchParams.get('includeJobs') === 'true'

    // Get latest location for each active courier
    const couriers = await prisma.courier.findMany({
      where: {
        isVerified: true,
        ...(courierId ? { id: Number(courierId) } : {}),
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          }
        },
        profile: true,
        locations: {
          orderBy: {
            timestamp: 'desc'
          },
          take: 1,
        },
        ...(includeJobs ? {
          deliveries: {
            where: {
              status: {
                in: ['ASSIGNED', 'PICKED_UP', 'IN_TRANSIT']
              }
            },
            take: 1,
            orderBy: {
              createdAt: 'desc'
            }
          }
        } : {})
      }
    })

    // Format response
    const locations = couriers
      .filter(c => !activeOnly || c.locations.length > 0)
      .map(courier => {
        // Get current job if requested
        let currentJob = undefined
        if (includeJobs && courier.deliveries && courier.deliveries.length > 0) {
          const job = courier.deliveries[0]
          currentJob = {
            id: job.id,
            trackingCode: job.trackingCode,
            destination: job.destinationAddress
          }
        }

        return {
          courierId: courier.id,
          courierName: courier.user.name,
          courierAvatar: courier.profile?.profilePhoto || null,
          isOnline: courier.locations[0]?.isOnline || false,
          isActive: !!currentJob,
          currentJob,
          location: courier.locations[0] ? {
            latitude: courier.locations[0].latitude,
            longitude: courier.locations[0].longitude,
            accuracy: courier.locations[0].accuracy,
            speed: courier.locations[0].speed,
            heading: courier.locations[0].heading,
            battery: courier.locations[0].battery,
            timestamp: courier.locations[0].timestamp,
          } : null,
        }
      })

    return NextResponse.json({ locations })

  } catch (error) {
    console.error('Error fetching locations:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
