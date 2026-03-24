import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

interface RouteParams {
  params: Promise<{ id: string }>
}

// GET /api/users/[id] - Get user by ID (Super Admin only)
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params

    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      include: {
        courier: true,
        adminProfile: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Remove password from response
    const { password, ...userWithoutPassword } = user

    return NextResponse.json(userWithoutPassword)
  } catch (error) {
    console.error('Get user error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil data user' },
      { status: 500 }
    )
  }
}

// PUT /api/users/[id] - Update user (Super Admin only)
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params
    const body = await request.json()
    const { name, email, role, status, phone, vehicleType, isVerified, newPassword } = body

    const existingUser = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      include: { courier: true, adminProfile: true },
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    const updateData: any = {}

    if (name) updateData.name = name
    if (email && email !== existingUser.email) {
      // Check if new email is already taken
      const emailExists = await prisma.user.findUnique({
        where: { email },
      })
      if (emailExists && emailExists.id !== existingUser.id) {
        return NextResponse.json(
          { error: 'Email sudah terdaftar' },
          { status: 400 }
        )
      }
      updateData.email = email
    }
    if (role && role !== existingUser.role) {
      updateData.role = role
    }
    if (status && status !== existingUser.status) {
      updateData.status = status
    }
    if (newPassword) {
      const bcrypt = require('bcryptjs')
      updateData.password = await bcrypt.hash(newPassword, 10)
    }

    // Update user
    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
      include: {
        courier: true,
        adminProfile: true,
      },
    })

    // Update courier profile if exists or if role is COURIER
    if (user.role === 'COURIER') {
      const courierUpdateData: any = {}
      if (phone) courierUpdateData.phone = phone
      if (vehicleType) courierUpdateData.vehicleType = vehicleType
      
      // Handle verification status
      if (isVerified !== undefined) {
        courierUpdateData.isVerified = isVerified
        
        // If verifying courier (isVerified = true), also activate the user
        if (isVerified === true) {
          await prisma.user.update({
            where: { id: user.id },
            data: { status: 'ACTIVE' },
          })
          
          // Create notification for the courier
          await prisma.pushNotification.create({
            data: {
              userId: user.id,
              title: 'Akun Kurir Diverifikasi',
              body: 'Selamat! Akun kurir Anda telah diverifikasi oleh super admin. Sekarang Anda dapat menerima pengiriman.',
              type: 'SYSTEM',
              role: 'COURIER'
            }
          })
        }
      }

      if (user.courier) {
        await prisma.courier.update({
          where: { id: user.courier.id },
          data: courierUpdateData,
        })
      } else if (phone) {
        await prisma.courier.create({
          data: {
            userId: user.id,
            phone,
            vehicleType: vehicleType || 'MOTOR',
            isVerified: isVerified || false,
          },
        })
      }
    }

    // Create admin profile if role is ADMIN or SUPER_ADMIN and doesn't exist
    if (user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') {
      if (!user.adminProfile) {
        await prisma.adminProfile.create({
          data: {
            userId: user.id,
            department: user.role === 'SUPER_ADMIN' ? 'IT' : 'Operations',
            position: user.role === 'SUPER_ADMIN' ? 'Super Administrator' : 'Administrator',
          },
        })
      }
    }

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'UPDATE',
        entity: 'User',
        entityId: user.id,
        details: `User ${user.name} (${user.email}) diupdate`,
      },
    })

    const { password, ...userWithoutPassword } = user

    return NextResponse.json(userWithoutPassword)
  } catch (error) {
    console.error('Update user error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupdate user' },
      { status: 500 }
    )
  }
}

// DELETE /api/users/[id] - Delete user (Super Admin only)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params
    const userId = parseInt(id)

    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!existingUser) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Prevent deleting own account
    if (existingUser.id === session.user.id) {
      return NextResponse.json(
        { error: 'Tidak dapat menghapus akun sendiri' },
        { status: 400 }
      )
    }

    // Use transaction to delete user and all related records
    await prisma.$transaction(async (tx) => {
      // Delete related records that don't have cascade delete
      
      // Delete delivery logs created by this user
      await tx.deliveryLog.deleteMany({
        where: { createdBy: userId },
      })

      // Delete audit logs created by this user
      await tx.auditLog.deleteMany({
        where: { userId: userId },
      })

      // Delete push notifications for this user
      await tx.pushNotification.deleteMany({
        where: { userId: userId },
      })

      // Delete issues reported by this user
      await tx.deliveryIssue.deleteMany({
        where: { reporterId: userId },
      })

      // Delete issues resolved by this user
      await tx.deliveryIssue.deleteMany({
        where: { resolvedBy: userId },
      })

      // Delete backup histories created by this user
      await tx.backupHistory.deleteMany({
        where: { createdBy: userId },
      })

      // Delete customer profile if exists (has cascade)
      await tx.customer.deleteMany({
        where: { userId: userId },
      })

      // Delete admin profile if exists
      await tx.adminProfile.deleteMany({
        where: { userId: userId },
      })

      // Delete courier (has cascade - will delete related deliveries, earnings, etc.)
      await tx.courier.deleteMany({
        where: { userId: userId },
      })

      // Finally delete the user
      await tx.user.delete({
        where: { id: userId },
      })
    })

    // Create audit log (outside transaction)
    await prisma.auditLog.create({
      data: {
        userId: session.user.id,
        action: 'DELETE',
        entity: 'User',
        entityId: userId,
        details: `User ${existingUser.name} (${existingUser.email}) dihapus`,
      },
    })

    return NextResponse.json({ message: 'User berhasil dihapus' })
  } catch (error) {
    console.error('Delete user error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat menghapus user' },
      { status: 500 }
    )
  }
}
