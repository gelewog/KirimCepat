import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { autoAssignDelivery } from '@/lib/auto-assign'

// POST /api/customer/deliveries - Create new delivery for authenticated customers
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    // Allow both authenticated customers and guest users
    let userId = null
    let customerId = null
    
    if (session) {
      if (!['ADMIN', 'SUPER_ADMIN', 'BUSINESS', 'CUSTOMER'].includes(session.user.role)) {
        return NextResponse.json(
          { error: 'Unauthorized - Invalid role' },
          { status: 403 }
        )
      }
      userId = session.user.id
      
      // Get customer record if exists
      const customer = await prisma.customer.findFirst({
        where: { userId: userId }
      })
      customerId = customer?.id || null
    }

    const body = await request.json()
    const {
      // Sender Info
      senderName,
      senderPhone,
      senderEmail,
      senderAddress,
      senderCity,
      senderProvince,
      senderPostalCode,
      senderLatitude,
      senderLongitude,
      // Receiver Info
      receiverName,
      receiverPhone,
      receiverEmail,
      destinationAddress,
      destinationCity,
      destinationProvince,
      receiverPostalCode,
      receiverLatitude,
      receiverLongitude,
      // Package Info
      itemType,
      itemTypeId,
      weight,
      itemDescription,
      isFragile,
      isDangerous,
      isPerishable,
      requiresCooling,
      // Service Info
      serviceType,
      totalCost,
      shippingCost,
      insuranceCost,
      packagingCost,
      isInsurance,
      isCOD,
      codAmount,
      packagingType,
      // Schedule Info
      scheduleDate,
      scheduleTimeSlot,
      scheduleIsExpress,
      estimatedDeliveryAt,
      distance,
      // Promo Info
      promoCode,
      promoDiscount,
      isGift,
      giftMessage,
      isReturn,
      // Notes
      senderNote,
      receiverNote,
      deliveryNotes,
      internalNotes,
    } = body

    // Validation
    if (
      !senderName ||
      !senderPhone ||
      !receiverName ||
      !receiverPhone ||
      !destinationAddress ||
      !itemType ||
      !weight
    ) {
      return NextResponse.json(
        { error: 'Data wajib tidak lengkap. Mohon lengkapi semua field yang diperlukan.' },
        { status: 400 }
      )
    }

    // Generate tracking code
    const date = new Date()
    const randomCode = Math.random().toString(36).substring(2, 8).toUpperCase()
    const trackingCode = `KRM${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${randomCode}`

    // Create delivery with all relation tables using transaction
    const delivery = await prisma.$transaction(async (tx) => {
      // Create main delivery record
      const newDelivery = await tx.delivery.create({
        data: {
          trackingCode,
          senderName,
          senderPhone,
          receiverName,
          receiverPhone,
          status: 'MENUNGGU',
          userId,
        },
      })

      // Create DeliveryAddress
      await tx.deliveryAddress.create({
        data: {
          deliveryId: newDelivery.id,
          senderName,
          senderPhone,
          senderEmail: senderEmail || null,
          senderAddress: senderAddress || '',
          senderCity: senderCity || null,
          senderProvince: senderProvince || null,
          senderPostalCode: senderPostalCode || null,
          senderLatitude: senderLatitude ? parseFloat(senderLatitude) : null,
          senderLongitude: senderLongitude ? parseFloat(senderLongitude) : null,
          receiverName,
          receiverPhone,
          receiverEmail: receiverEmail || null,
          receiverAddress: destinationAddress, // Map destinationAddress to receiverAddress
          receiverCity: destinationCity || null,
          receiverProvince: destinationProvince || null,
          receiverPostalCode: receiverPostalCode || null,
          receiverLatitude: receiverLatitude ? parseFloat(receiverLatitude) : null,
          receiverLongitude: receiverLongitude ? parseFloat(receiverLongitude) : null,
        },
      })

      // Create DeliveryPackage
      await tx.deliveryPackage.create({
        data: {
          deliveryId: newDelivery.id,
          itemTypeId: itemTypeId ? parseInt(itemTypeId) : null,
          itemDescription: itemDescription || null,
          weight: parseFloat(weight),
          isFragile: isFragile || false,
          isDangerous: isDangerous || false,
          isPerishable: isPerishable || false,
          requiresCooling: requiresCooling || false,
        },
      })

      // Create DeliveryService
      await tx.deliveryService.create({
        data: {
          deliveryId: newDelivery.id,
          serviceType: serviceType || 'REGULAR',
          totalCost: totalCost ? parseFloat(totalCost) : parseFloat(weight) * 10000,
          shippingCost: shippingCost ? parseFloat(shippingCost) : 0,
          insuranceCost: insuranceCost ? parseFloat(insuranceCost) : 0,
          packagingCost: packagingCost ? parseFloat(packagingCost) : 0,
          isInsurance: isInsurance || false,
          isCOD: isCOD || false,
          codAmount: codAmount ? parseFloat(codAmount) : 0,
          packagingType: packagingType || null,
        },
      })

      // Create DeliverySchedule
      await tx.deliverySchedule.create({
        data: {
          deliveryId: newDelivery.id,
          scheduleDate: scheduleDate ? new Date(scheduleDate) : null,
          scheduleTimeSlot: scheduleTimeSlot || null,
          scheduleIsExpress: scheduleIsExpress || false,
          estimatedDeliveryAt: estimatedDeliveryAt ? new Date(estimatedDeliveryAt) : null,
          distance: distance ? parseFloat(distance) : 0,
        },
      })

      // Create DeliveryPromo
      await tx.deliveryPromo.create({
        data: {
          deliveryId: newDelivery.id,
          promoCode: promoCode || null,
          promoDiscount: promoDiscount ? parseFloat(promoDiscount) : 0,
          isGift: isGift || false,
          giftMessage: giftMessage || null,
          isReturn: isReturn || false,
        },
      })

      // Create DeliveryNote
      await tx.deliveryNote.create({
        data: {
          deliveryId: newDelivery.id,
          senderNote: senderNote || null,
          receiverNote: receiverNote || null,
          deliveryNotes: deliveryNotes || null,
          internalNotes: internalNotes || null,
        },
      })

      // Connect to customer if customerId exists
      if (customerId) {
        await tx.delivery.update({
          where: { id: newDelivery.id },
          data: { customerId },
        })
      }

      // Create initial delivery log - always use a valid user ID
      // Skip if no valid user found (for safety)
      try {
        let validUserId: number | null = null
        
        if (userId) {
          // Verify user exists
          const existingUser = await tx.user.findUnique({
            where: { id: userId },
            select: { id: true }
          })
          validUserId = existingUser?.id || null
        }
        
        // If no valid user, find an admin user
        if (!validUserId) {
          const adminUser = await tx.user.findFirst({
            where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } },
            select: { id: true }
          })
          validUserId = adminUser?.id || null
        }
        
        // If still no valid user, try to find any user
        if (!validUserId) {
          const anyUser = await tx.user.findFirst({
            select: { id: true }
          })
          validUserId = anyUser?.id || null
        }
        
        // Only create log if we have a valid user
        if (validUserId) {
          await tx.deliveryLog.create({
            data: {
              deliveryId: newDelivery.id,
              status: 'MENUNGGU',
              note: userId ? 'Pengiriman dibuat oleh customer' : 'Pengiriman dibuat oleh tamu (guest)',
              createdBy: validUserId,
            },
          })
        }
        // If no valid user, skip delivery log creation
      } catch (logError) {
        console.warn('Failed to create delivery log:', logError)
        // Continue without failing - delivery is still valid
      }

      return newDelivery
    })

    // Create audit log if user is authenticated
    if (userId) {
      await prisma.auditLog.create({
        data: {
          userId,
          action: 'CREATE',
          entity: 'Delivery',
          entityId: delivery.id,
          details: `Pengiriman ${trackingCode} dibuat oleh customer`,
        },
      })
    }

    // Auto-assign delivery to nearest available courier
    // This runs asynchronously - don't wait for it to complete
    autoAssignDelivery(delivery.id).catch(err => 
      console.error('Auto-assign failed:', err)
    )

    return NextResponse.json({
      trackingCode: delivery.trackingCode,
      qrCode: `/api/qrcode/${delivery.trackingCode}`,
      message: 'Pengiriman berhasil dibuat! Tim kami akan segera menugaskan kurir.'
    }, { status: 201 })
  } catch (error) {
    console.error('Create delivery error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat membuat pengiriman. Silakan coba lagi.' },
      { status: 500 }
    )
  }
}

// GET /api/customer/deliveries - Get deliveries for authenticated customer
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const searchParams = request.nextUrl.searchParams
    const status = searchParams.get('status')
    const search = searchParams.get('search')
    
    // Pagination parameters
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const skip = (page - 1) * limit

    // Get customer record (optional - deliveries can be accessed by userId even without customer record)
    const customer = await prisma.customer.findFirst({
      where: { userId: session.user.id }
    })

    // Build query conditions - allow access by customerId OR userId OR senderEmail
    const where: any = {
      OR: [
        ...(customer ? [{ customerId: customer.id }] : []),
        { userId: session.user.id },
      ]
    }

    if (status) {
      where.status = status
    }

    if (search) {
      where.OR = [
        ...where.OR,
        { trackingCode: { contains: search } },
        { receiverName: { contains: search } },
      ]
    }

    // Get total count for pagination
    const total = await prisma.delivery.count({ where })
    const totalPages = Math.ceil(total / limit)

    const deliveries = await prisma.delivery.findMany({
      where,
      include: {
        courier: {
          include: {
            user: {
              select: { name: true, email: true },
            },
          },
        },
        // Include new relation tables
        address: true,
        package: true,
        service: true,
        schedule: true,
        promo: true,
        note: true,
        favoritedBy: customer ? {
          where: { customerId: customer.id },
          select: { id: true }
        } : false
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    })

    // Transform response - flatten relation data for easier access
    const deliveriesWithExtras = deliveries.map((delivery: any) => {
      // Flatten address data
      const flatAddress = delivery.address ? {
        senderName: delivery.address.senderName,
        senderPhone: delivery.address.senderPhone,
        senderEmail: delivery.address.senderEmail,
        senderAddress: delivery.address.senderAddress,
        senderCity: delivery.address.senderCity,
        senderProvince: delivery.address.senderProvince,
        senderPostalCode: delivery.address.senderPostalCode,
        senderLatitude: delivery.address.senderLatitude,
        senderLongitude: delivery.address.senderLongitude,
        receiverName: delivery.address.receiverName,
        receiverPhone: delivery.address.receiverPhone,
        receiverEmail: delivery.address.receiverEmail,
        receiverAddress: delivery.address.receiverAddress,
        receiverCity: delivery.address.receiverCity,
        receiverProvince: delivery.address.receiverProvince,
        receiverPostalCode: delivery.address.receiverPostalCode,
        receiverLatitude: delivery.address.receiverLatitude,
        receiverLongitude: delivery.address.receiverLongitude,
      } : {}

      // Flatten package data
      const flatPackage = delivery.package ? {
        itemTypeId: delivery.package.itemTypeId,
        itemDescription: delivery.package.itemDescription,
        weight: delivery.package.weight,
        isFragile: delivery.package.isFragile,
        isDangerous: delivery.package.isDangerous,
        isPerishable: delivery.package.isPerishable,
        requiresCooling: delivery.package.requiresCooling,
        length: delivery.package.length,
        width: delivery.package.width,
        height: delivery.package.height,
      } : {}

      // Flatten service data
      const flatService = delivery.service ? {
        serviceType: delivery.service.serviceType,
        totalCost: delivery.service.totalCost,
        shippingCost: delivery.service.shippingCost,
        insuranceCost: delivery.service.insuranceCost,
        packagingCost: delivery.service.packagingCost,
        isInsurance: delivery.service.isInsurance,
        isCOD: delivery.service.isCOD,
        codAmount: delivery.service.codAmount,
        packagingType: delivery.service.packagingType,
      } : {}

      // Flatten schedule data
      const flatSchedule = delivery.schedule ? {
        scheduleDate: delivery.schedule.scheduleDate,
        scheduleTimeSlot: delivery.schedule.scheduleTimeSlot,
        scheduleIsExpress: delivery.schedule.scheduleIsExpress,
        estimatedDeliveryAt: delivery.schedule.estimatedDeliveryAt,
        distance: delivery.schedule.distance,
      } : {}

      // Flatten promo data
      const flatPromo = delivery.promo ? {
        promoCode: delivery.promo.promoCode,
        promoDiscount: delivery.promo.promoDiscount,
        isGift: delivery.promo.isGift,
        giftMessage: delivery.promo.giftMessage,
        isReturn: delivery.promo.isReturn,
        returnTrackingCode: delivery.promo.returnTrackingCode,
      } : {}

      // Flatten note data
      const flatNote = delivery.note ? {
        senderNote: delivery.note.senderNote,
        receiverNote: delivery.note.receiverNote,
        deliveryNotes: delivery.note.deliveryNotes,
        internalNotes: delivery.note.internalNotes,
      } : {}

      return {
        ...delivery,
        ...flatAddress,
        ...flatPackage,
        ...flatService,
        ...flatSchedule,
        ...flatPromo,
        ...flatNote,
        isFavorite: customer && delivery.favoritedBy && delivery.favoritedBy.length > 0,
        // Remove nested objects from response
        address: undefined,
        package: undefined,
        service: undefined,
        schedule: undefined,
        promo: undefined,
        note: undefined,
        favoritedBy: undefined
      }
    })

    return NextResponse.json({
      data: deliveriesWithExtras,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages,
      }
    })
  } catch (error) {
    console.error('Get customer deliveries error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data pengiriman' },
      { status: 500 }
    )
  }
}
