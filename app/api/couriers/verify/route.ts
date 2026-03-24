import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

// Simple in-memory rate limiting store (for production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

const RATE_LIMIT = {
  windowMs: 60 * 1000, // 1 minute
  maxRequests: 10, // 10 requests per minute
}

// Rate limiting middleware
function checkRateLimit(identifier: string): { success: boolean; remaining: number; resetTime: number } {
  const now = Date.now()
  const record = rateLimitStore.get(identifier)

  if (!record || now > record.resetTime) {
    // New window
    rateLimitStore.set(identifier, {
      count: 1,
      resetTime: now + RATE_LIMIT.windowMs,
    })
    return { success: true, remaining: RATE_LIMIT.maxRequests - 1, resetTime: now + RATE_LIMIT.windowMs }
  }

  if (record.count >= RATE_LIMIT.maxRequests) {
    // Rate limited
    return { success: false, remaining: 0, resetTime: record.resetTime }
  }

  // Increment count
  record.count++
  rateLimitStore.set(identifier, record)
  return { success: true, remaining: RATE_LIMIT.maxRequests - record.count, resetTime: record.resetTime }
}

// CSRF token validation
function validateCSRFToken(request: NextRequest, session: any): boolean {
  // For API calls from the same origin, we check the Origin header
  const origin = request.headers.get('origin')
  const host = request.headers.get('host')
  
  // If origin is present, it should match the host
  if (origin) {
    try {
      const originUrl = new URL(origin)
      if (originUrl.host !== host) {
        return false
      }
    } catch {
      return false
    }
  }
  
  // Check for CSRF token in header (optional, for extra security)
  const csrfToken = request.headers.get('x-csrf-token')
  if (csrfToken) {
    // Validate against session token if available
    const sessionToken = request.cookies.get('next-auth.session-token')?.value
    return csrfToken === sessionToken
  }
  
  // If no CSRF token, allow if origin matches (same-origin requests)
  return true
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // FIX SEC-001: CSRF Protection
    const csrfValid = validateCSRFToken(request, session)
    if (!csrfValid) {
      return NextResponse.json(
        { error: 'CSRF token invalid' },
        { status: 403 }
      )
    }

    // FIX API-002: Rate Limiting
    const rateLimitResult = checkRateLimit(`verify:${session.user.id}`)
    if (!rateLimitResult.success) {
      const retryAfter = Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
      return NextResponse.json(
        { 
          error: 'Terlalu banyak request. Silakan coba lagi nanti.',
          retryAfter: retryAfter,
        },
        { 
          status: 429,
          headers: {
            'X-RateLimit-Limit': RATE_LIMIT.maxRequests.toString(),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': Math.ceil(rateLimitResult.resetTime / 1000).toString(),
            'Retry-After': retryAfter.toString(),
          }
        }
      )
    }

    const body = await request.json()
    let { courierIds, courierId, action, reason } = body

    // Handle single courier verification (legacy support)
    if (courierId && !courierIds) {
      courierIds = courierId
    }

    if (courierIds && !Array.isArray(courierIds)) {
      const courierId = courierIds
      return await verifySingleCourier(courierId, action, reason, session)
    }

    if (!courierIds || !Array.isArray(courierIds) || courierIds.length === 0) {
      return NextResponse.json(
        { error: 'Array ID kurir wajib diisi' },
        { status: 400 }
      )
    }

    // Validation: reject action requires a reason
    if (action === 'reject' && !reason) {
      return NextResponse.json(
        { error: 'Alasan penolakan wajib diisi' },
        { status: 400 }
      )
    }

    if (!action) {
      return NextResponse.json(
        { error: 'Aksi wajib diisi' },
        { status: 400 }
      )
    }

    // Limit bulk actions to prevent abuse
    if (courierIds.length > 500) {
      return NextResponse.json(
        { error: 'Maksimal 500 kurir per aksi massal' },
        { status: 400 }
      )
    }

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[]
    }

    for (const courierId of courierIds) {
      try {
        const courier = await prisma.courier.findUnique({
          where: { id: courierId },
          include: { user: true },
        })

        if (!courier) {
          results.failed++
          results.errors.push(`Kurir dengan ID ${courierId} tidak ditemukan`)
          continue
        }

        if (action === 'approve') {
          // Update courier verification status
          await prisma.courier.update({
            where: { id: courierId },
            data: { 
              isVerified: true,
              verifiedAt: new Date(),
              verifiedBy: session.user.id,
              rejectionReason: null,
            },
          })

          // Also activate the user account
          await prisma.user.update({
            where: { id: courier.userId },
            data: { status: 'ACTIVE' },
          })

          // Create notification for the courier
          await prisma.pushNotification.create({
            data: {
              userId: courier.userId,
              title: 'Akun Kurir Diverifikasi',
              body: `Selamat! Akun kurir Anda telah diverifikasi oleh admin. Sekarang Anda dapat menerima pengiriman.`,
              type: 'SYSTEM',
              role: 'COURIER'
            }
          })

          await prisma.auditLog.create({
            data: {
              userId: session.user.id,
              action: 'APPROVE_COURIER',
              entity: 'Courier',
              entityId: courierId,
              details: JSON.stringify({
                courierName: courier.user.name,
                reason: reason || 'Approved by admin (bulk)',
              }),
            },
          })

          results.success++
        } else if (action === 'reject') {
          // Optionally suspend the user
          if (reason) {
            await prisma.user.update({
              where: { id: courier.userId },
              data: { status: 'REJECTED' },
            })
          }

          // Update courier with rejection reason
          await prisma.courier.update({
            where: { id: courierId },
            data: {
              isVerified: false,
              verifiedAt: null,
              verifiedBy: null,
              rejectionReason: reason || null,
            },
          })

          // Create notification for the courier
          await prisma.pushNotification.create({
            data: {
              userId: courier.userId,
              title: 'Akun Kurir Ditolak',
              body: `Mohon maaf, permintaan verifikasi kurir Anda ditolak. ${reason ? 'Alasan: ' + reason : 'Silakan hubungi admin untuk informasi lebih lanjut.'}`,
              type: 'SYSTEM',
              role: 'COURIER'
            }
          })

          await prisma.auditLog.create({
            data: {
              userId: session.user.id,
              action: 'REJECT_COURIER',
              entity: 'Courier',
              entityId: courierId,
              details: JSON.stringify({
                courierName: courier.user.name,
                reason: reason || 'Rejected by admin (bulk)',
              }),
            },
          })

          results.success++
        } else if (action === 'suspend') {
          // Suspend the courier
          await prisma.user.update({
            where: { id: courier.userId },
            data: { status: 'SUSPENDED' },
          })

          // Create notification for the courier
          await prisma.pushNotification.create({
            data: {
              userId: courier.userId,
              title: 'Akun Kurir Ditangguhkan',
              body: `Mohon maaf, akun kurir Anda telah ditangguhkan oleh admin. Silakan hubungi admin untuk informasi lebih lanjut.`,
              type: 'SYSTEM',
              role: 'COURIER'
            }
          })

          await prisma.auditLog.create({
            data: {
              userId: session.user.id,
              action: 'SUSPEND_COURIER',
              entity: 'Courier',
              entityId: courierId,
              details: JSON.stringify({
                courierName: courier.user.name,
                reason: reason || 'Suspended by admin',
              }),
            },
          })

          results.success++
        } else if (action === 'activate') {
          // Reactivate the courier
          await prisma.user.update({
            where: { id: courier.userId },
            data: { status: 'ACTIVE' },
          })

          // Create notification for the courier
          await prisma.pushNotification.create({
            data: {
              userId: courier.userId,
              title: 'Akun Kurir Diaktifkan Kembali',
              body: `Selamat! Akun kurir Anda telah diaktifkan kembali oleh admin. Sekarang Anda dapat menerima pengiriman kembali.`,
              type: 'SYSTEM',
              role: 'COURIER'
            }
          })

          await prisma.auditLog.create({
            data: {
              userId: session.user.id,
              action: 'ACTIVATE_COURIER',
              entity: 'Courier',
              entityId: courierId,
              details: JSON.stringify({
                courierName: courier.user.name,
              }),
            },
          })

          results.success++
        } else {
          results.failed++
          results.errors.push(`Aksi tidak valid untuk kurir ID ${courierId}`)
        }
      } catch (error) {
        console.error(`Error processing courier ${courierId}:`, error)
        results.failed++
        results.errors.push(`Error processing kurir ID ${courierId}`)
      }
    }

    return NextResponse.json({
      message: `Berhasil memproses ${results.success} kurir, ${results.failed} gagal`,
      results
    })
  } catch (error) {
    console.error('Bulk verify courier error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Helper function for single courier verification (legacy support)
async function verifySingleCourier(courierId: number, action: string | undefined, reason: string | undefined, session: any) {
  if (!courierId || !action) {
    return NextResponse.json(
      { error: 'ID kurir dan aksi wajib diisi' },
      { status: 400 }
    )
  }

  // Validation: reject action requires a reason
  if (action === 'reject' && !reason) {
    return NextResponse.json(
      { error: 'Alasan penolakan wajib diisi' },
      { status: 400 }
    )
  }

  const courier = await prisma.courier.findUnique({
    where: { id: courierId },
    include: { user: true },
  })

  if (!courier) {
    return NextResponse.json({ error: 'Kurir tidak ditemukan' }, { status: 404 })
  }

  if (action === 'approve') {
    // Update courier verification status
    await prisma.courier.update({
      where: { id: courierId },
      data: { 
        isVerified: true,
        verifiedAt: new Date(),
        verifiedBy: session.user.id,
        rejectionReason: null,
      },
    })

    // Also activate the user account
    await prisma.user.update({
      where: { id: courier.userId },
      data: { status: 'ACTIVE' },
    })

    // Create notification for the courier
    await prisma.pushNotification.create({
      data: {
        userId: courier.userId,
        title: 'Akun Kurir Diverifikasi',
        body: `Selamat! Akun kurir Anda telah diverifikasi oleh admin. Sekarang Anda dapat menerima pengiriman.`,
        type: 'SYSTEM',
        role: 'COURIER'
      }
    })

    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'APPROVE_COURIER',
        entity: 'Courier',
        entityId: courierId,
        details: JSON.stringify({
          courierName: courier.user.name,
          reason: reason || 'Approved by admin',
        }),
      },
    })

    return NextResponse.json({ message: 'Kurir berhasil diverifikasi' })
  } else if (action === 'reject') {
    // Set user status to REJECTED
    await prisma.user.update({
      where: { id: courier.userId },
      data: { status: 'REJECTED' },
    })

    // Update courier with rejection reason
    await prisma.courier.update({
      where: { id: courierId },
      data: {
        isVerified: false,
        verifiedAt: null,
        verifiedBy: null,
        rejectionReason: reason || null,
      },
    })

    // Create notification for the courier
    await prisma.pushNotification.create({
      data: {
        userId: courier.userId,
        title: 'Akun Kurir Ditolak',
        body: `Mohon maaf, permintaan verifikasi kurir Anda ditolak. ${reason ? 'Alasan: ' + reason : 'Silakan hubungi admin untuk informasi lebih lanjut.'}`,
        type: 'SYSTEM',
        role: 'COURIER'
      }
    })

    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'REJECT_COURIER',
        entity: 'Courier',
        entityId: courierId,
        details: JSON.stringify({
          courierName: courier.user.name,
          reason: reason || 'Rejected by admin',
        }),
      },
    })

    return NextResponse.json({ message: 'Kurir ditolak' })
  } else if (action === 'suspend') {
    // Suspend the courier
    await prisma.user.update({
      where: { id: courier.userId },
      data: { status: 'SUSPENDED' },
    })

    // Create notification for the courier
    await prisma.pushNotification.create({
      data: {
        userId: courier.userId,
        title: 'Akun Kurir Ditangguhkan',
        body: `Mohon maaf, akun kurir Anda telah ditangguhkan oleh admin. Silakan hubungi admin untuk informasi lebih lanjut.`,
        type: 'SYSTEM',
        role: 'COURIER'
      }
    })

    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'SUSPEND_COURIER',
        entity: 'Courier',
        entityId: courierId,
        details: JSON.stringify({
          courierName: courier.user.name,
          reason: reason || 'Suspended by admin',
        }),
      },
    })

    return NextResponse.json({ message: 'Kurir ditangguhkan' })
  } else if (action === 'activate') {
    // Reactivate the courier
    await prisma.user.update({
      where: { id: courier.userId },
      data: { status: 'ACTIVE' },
    })

    // Create notification for the courier
    await prisma.pushNotification.create({
      data: {
        userId: courier.userId,
        title: 'Akun Kurir Diaktifkan Kembali',
        body: `Selamat! Akun kurir Anda telah diaktifkan kembali oleh admin. Sekarang Anda dapat menerima pengiriman kembali.`,
        type: 'SYSTEM',
        role: 'COURIER'
      }
    })

    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'ACTIVATE_COURIER',
        entity: 'Courier',
        entityId: courierId,
        details: JSON.stringify({
          courierName: courier.user.name,
        }),
      },
    })

    return NextResponse.json({ message: 'Kurir diaktifkan kembali' })
  }

  return NextResponse.json({ error: 'Aksi tidak valid' }, { status: 400 })
}
