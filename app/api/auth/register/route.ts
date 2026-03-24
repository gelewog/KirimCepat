import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { checkRateLimit, getClientIdentifier, authRateLimitConfig } from '@/lib/rateLimit'

export async function POST(request: NextRequest) {
  // Apply rate limiting
  const identifier = getClientIdentifier(request)
  const rateLimitResult = checkRateLimit(identifier, authRateLimitConfig)
  
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      { error: 'Terlalu banyak percobaan. Silakan coba lagi nanti.' },
      { status: 429 }
    )
  }
  
  try {
    let body: Record<string, unknown>
    let contentType: string | null = request.headers.get('content-type')

    // Check if request is FormData or JSON
    if (contentType?.includes('multipart/form-data')) {
      const formData = await request.formData()
      body = {}
      formData.forEach((value, key) => {
        if (key === 'vehicleDocument' || key === 'profileImage') {
          body[key] = value instanceof File ? value.name : value
        } else {
          body[key] = value
        }
      })
    } else {
      body = await request.json()
    }

    const { 
      name, 
      email, 
      password, 
      phone, 
      address,
      vehicleType, 
      licensePlate,
      simNumber,
      role
    } = body

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Nama, email, dan password wajib diisi' },
        { status: 400 }
      )
    }

    // Determine the role (default to COURIER if not specified)
    const userRole = (typeof role === 'string' ? role : 'COURIER') as string

    // Validate role
    if (!['COURIER', 'CUSTOMER'].includes(userRole)) {
      return NextResponse.json(
        { error: 'Role tidak valid' },
        { status: 400 }
      )
    }

    // For COURIER, phone and SIM number are required
    if (userRole === 'COURIER' && (!phone || !simNumber)) {
      return NextResponse.json(
        { error: 'Nomor telepon dan No. SIM wajib diisi untuk kurir' },
        { status: 400 }
      )
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: String(email) },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email sudah terdaftar' },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(String(password), 10)

    // Create user based on role
    if (userRole === 'COURIER') {
      // Create user and courier profile in transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create user with COURIER role - status PENDING until verified by admin
        const user = await tx.user.create({
          data: {
            name: String(name),
            email: String(email),
            password: hashedPassword,
            role: 'COURIER',
            status: 'PENDING',
          },
        })

        // Create courier profile
        const courier = await tx.courier.create({
          data: {
            userId: user.id,
            phone: phone ? String(phone) : '',
            vehicleType: vehicleType ? String(vehicleType).toUpperCase() as 'MOTOR' | 'MOBIL' | 'PICKUP' : 'MOTOR',
            licensePlate: licensePlate ? String(licensePlate) : '',
            simNumber: simNumber ? String(simNumber) : '',
            isVerified: false, // Requires admin approval
          },
        })

        return { user, courier }
      })

      // Create notifications for admins about new courier
      const admins = await prisma.user.findMany({
        where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } }
      })

      if (admins.length > 0) {
        await Promise.all(
          admins.map(admin => 
            prisma.pushNotification.create({
              data: {
                userId: admin.id,
                title: 'Kurir Baru Mendaftar',
                body: `${name} telah mendaftar sebagai kurir dan menunggu verifikasi. No. SIM: ${simNumber}`,
                type: 'SYSTEM',
                role: 'ADMIN'
              }
            })
          )
        )
      }

      return NextResponse.json(
        {
          message: 'Registrasi berhasil. Akun Anda menunggu verifikasi admin.',
          userId: result.user.id,
        },
        { status: 201 }
      )
    } else if (userRole === 'CUSTOMER') {
      // Create user with CUSTOMER role - customer is ACTIVE immediately (no verification needed)
      const user = await prisma.user.create({
        data: {
          name: String(name),
          email: String(email),
          password: hashedPassword,
          role: 'CUSTOMER',
          status: 'ACTIVE',
        },
      })

      // Create notifications for admins about new customer
      const admins = await prisma.user.findMany({
        where: { role: { in: ['ADMIN', 'SUPER_ADMIN'] } }
      })

      if (admins.length > 0) {
        await Promise.all(
          admins.map(admin => 
            prisma.pushNotification.create({
              data: {
                userId: admin.id,
                title: 'Pelanggan Baru',
                body: `${name} telah terdaftar sebagai pelanggan.`,
                type: 'SYSTEM',
                role: 'ADMIN'
              }
            })
          )
        )
      }

      return NextResponse.json(
        {
          message: 'Registrasi berhasil. Silakan login.',
          userId: user.id,
        },
        { status: 201 }
      )
    }

    return NextResponse.json(
      { error: 'Role tidak valid' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Register error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat registrasi' },
      { status: 500 }
    )
  }
}
