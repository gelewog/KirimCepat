import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const userRole = session.user.role

    const { searchParams } = new URL(request.url)
    // Sanitize search input to prevent injection
    const rawSearch = searchParams.get('search') || ''
    const search = rawSearch.replace(/[<>"\'%;()&+]/g, '').trim()
    const verified = searchParams.get('verified')
    const available = searchParams.get('available')
    const status = searchParams.get('status')
    const vehicleType = searchParams.get('vehicleType')
    const includeStats = searchParams.get('includeStats') === 'true'
    const includeDocuments = searchParams.get('includeDocuments') === 'true'
    const page = parseInt(searchParams.get('page') || '1')
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100)
    const skip = (page - 1) * limit

    // Sorting parameters
    const sortBy = searchParams.get('sortBy') || 'createdAt'
    const sortDirection = searchParams.get('sortDirection') || 'desc'

    const where: any = {}

    if (search) {
      // MySQL is case-insensitive by default, so we don't need mode: 'insensitive'
      where.OR = [
        { user: { name: { contains: search } } } as any,
        { user: { email: { contains: search } } } as any,
        { phone: { contains: search } } as any,
        { licensePlate: { contains: search } } as any,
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

    // Map frontend vehicle types to database values
    const vehicleTypeMap: Record<string, string> = {
      'truck': 'PICKUP', // Map truck to pickup
      'motor': 'MOTOR',
      'mobil': 'MOBIL',
      'MOTOR': 'MOTOR',
      'MOBIL': 'MOBIL',
      'PICKUP': 'PICKUP',
    }
    if (vehicleType && vehicleType !== 'all') {
      where.vehicleType = vehicleTypeMap[vehicleType] || vehicleType.toUpperCase()
    }

    if (available === 'true') {
      where.isVerified = true
      where.user = {
        ...where.user,
        status: 'ACTIVE',
      } as any
    }

    // FIX DB-001: Optimized include dengan select yang spesifik
    const include: any = {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
        }
      },
      profile: {
        select: {
          id: true,
          profilePhoto: true,
          coverPhoto: true,
          dateOfBirth: true,
          gender: true,
          address: true,
          city: true,
          province: true,
          postalCode: true,
          bankName: true,
          accountNumber: true,
          accountName: true,
          idCardNumber: true,
          idCardPhoto: true,
          simPhoto: true,
          vehiclePhoto: true,
        }
      },
    }

    // FIX SEC-002: Filter sensitive data berdasarkan role
    // Hanya ADMIN dan SUPER_ADMIN yang bisa melihat data sensitif
    const canViewSensitiveData = userRole === 'ADMIN' || userRole === 'SUPER_ADMIN'

    // Map courier data dengan filter sensitive data berdasarkan role
    const mapCourierData = (courier: any) => {
      const baseData: any = {
        ...courier,
        vehicleBrand: courier.vehicleBrand,
        vehicleYear: courier.vehicleYear,
        verifiedAt: courier.verifiedAt ? courier.verifiedAt.toISOString() : null,
        updatedAt: courier.updatedAt ? courier.updatedAt.toISOString() : courier.createdAt.toISOString(),
        createdAt: courier.createdAt.toISOString(),
      }

      // Hanya include sensitive fields untuk ADMIN dan SUPER_ADMIN
      if (canViewSensitiveData) {
        baseData.verifiedBy = courier.verifiedBy
        baseData.rejectionReason = courier.rejectionReason
        baseData.emergencyContact = courier.emergencyContact
        baseData.emergencyPhone = courier.emergencyPhone
      }

      return baseData
    }

    // Build orderBy based on sort parameters
    const orderBy: any = {}
    switch (sortBy) {
      case 'name':
        orderBy.user = { name: sortDirection }
        break
      case 'totalDeliveries':
      case 'averageRating':
        // Sorting akan dilakukan setelah stats di-fetch
        orderBy.createdAt = sortDirection
        break
      default:
        orderBy.createdAt = sortDirection
    }

    // FIX DB-001: Use Promise.all untuk parallel queries
    const [couriers, total] = await Promise.all([
      prisma.courier.findMany({
        where,
        skip,
        take: limit,
        include,
        orderBy,
      }),
      prisma.courier.count({ where }),
    ])

    // Add stats and documents if requested
    let couriersWithExtras = couriers.map(mapCourierData)

    if (includeStats) {
      const courierIds = couriers.map(c => c.id)

      // FIX DB-001: Fetch all stats in parallel dengan single queries
      const [deliveryStats, completedStats, ratings, earnings] = await Promise.all([
        // Get delivery stats - single query dengan index optimization
        prisma.delivery.groupBy({
          by: ['courierId'],
          where: {
            courierId: { in: courierIds },
          } as any,
          _count: {
            id: true,
          },
        }),

        // Get completed deliveries count
        prisma.delivery.groupBy({
          by: ['courierId'],
          where: {
            courierId: { in: courierIds },
            status: 'TERKIRIM',
          } as any,
          _count: {
            id: true,
          },
        }),

        // Get average rating
        prisma.courierRating.groupBy({
          by: ['courierId'],
          where: {
            courierId: { in: courierIds },
          } as any,
          _avg: {
            rating: true,
          },
        }),

        // Get total earnings
        prisma.earning.groupBy({
          by: ['courierId'],
          where: {
            courierId: { in: courierIds },
          } as any,
          _sum: {
            amount: true,
          },
        }),
      ])

      // Create stats map for efficient lookup
      const statsMap = new Map()
      for (const stat of deliveryStats) {
        statsMap.set(stat.courierId, {
          ...statsMap.get(stat.courierId),
          totalDeliveries: stat._count.id,
        })
      }
      for (const stat of completedStats) {
        statsMap.set(stat.courierId, {
          ...statsMap.get(stat.courierId),
          completedDeliveries: stat._count.id,
        })
      }
      for (const rating of ratings) {
        statsMap.set(rating.courierId, {
          ...statsMap.get(rating.courierId),
          averageRating: rating._avg.rating || 0,
        })
      }
      for (const earning of earnings) {
        statsMap.set(earning.courierId, {
          ...statsMap.get(earning.courierId),
          totalEarnings: earning._sum.amount || 0,
        })
      }

      couriersWithExtras = couriers.map(courier => ({
        ...mapCourierData(courier),
        stats: statsMap.get(courier.id) || {
          totalDeliveries: 0,
          completedDeliveries: 0,
          averageRating: 0,
          totalEarnings: 0,
        },
      }))
    }

    // Add documents if requested - map from CourierProfile
    if (includeDocuments) {
      couriersWithExtras = couriersWithExtras.map(courier => {
        const profile = courier.profile
        return {
          ...courier,
          documents: {
            sim: profile?.simPhoto ? {
              name: 'SIM',
              url: profile.simPhoto,
              uploadedAt: courier.createdAt?.toISOString() || new Date().toISOString()
            } : null,
            ktp: profile?.idCardPhoto ? {
              name: 'KTP',
              url: profile.idCardPhoto,
              uploadedAt: courier.createdAt?.toISOString() || new Date().toISOString()
            } : null,
            vehiclePhoto: profile?.vehiclePhoto ? {
              name: 'Foto Kendaraan',
              url: profile.vehiclePhoto,
              uploadedAt: courier.createdAt?.toISOString() || new Date().toISOString()
            } : null,
          }
        }
      })
    }

    return NextResponse.json({
      couriers: couriersWithExtras,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    console.error('Get couriers error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
