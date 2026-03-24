import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { logAdminProfileUpdate, logAdminProfilePhotoUpdate } from '@/lib/audit'

// GET /api/admin/profile - Get current admin's profile
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya admin yang dapat mengakses' },
        { status: 403 }
      )
    }

    // Get user data
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
      },
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User tidak ditemukan' },
        { status: 404 }
      )
    }

    // Get admin profile
    const adminProfile = await prisma.adminProfile.findUnique({
      where: { userId: session.user.id },
    })

    return NextResponse.json({
      user,
      adminProfile,
    })
  } catch (error) {
    console.error('Get admin profile error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengambil profil' },
      { status: 500 }
    )
  }
}

// PUT /api/admin/profile - Update current admin's profile
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya admin yang dapat mengakses' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { 
      phone, dateOfBirth, gender, address, city, province, postalCode,
      department, position, profilePhoto, coverPhoto
    } = body

    // Check if admin profile exists
    const existingProfile = await prisma.adminProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (existingProfile) {
      // Update existing profile
      await prisma.adminProfile.update({
        where: { userId: session.user.id },
        data: {
          ...(phone && { phone }),
          ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
          ...(gender && { gender }),
          ...(address && { address }),
          ...(city && { city }),
          ...(province && { province }),
          ...(postalCode && { postalCode }),
          ...(department && { department }),
          ...(position && { position }),
          ...(profilePhoto !== undefined && { profilePhoto }),
          ...(coverPhoto !== undefined && { coverPhoto }),
        },
      })

      // Log audit - check if photo was updated
      if (profilePhoto !== undefined) {
        await logAdminProfilePhotoUpdate(session.user.id, 'profile')
      } else if (coverPhoto !== undefined) {
        await logAdminProfilePhotoUpdate(session.user.id, 'cover')
      } else {
        await logAdminProfileUpdate(session.user.id, 'profile information')
      }
    } else {
      // Create new profile
      await prisma.adminProfile.create({
        data: {
          userId: session.user.id,
          phone: phone || null,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          gender: gender || null,
          address: address || null,
          city: city || null,
          province: province || null,
          postalCode: postalCode || null,
          department: department || null,
          position: position || null,
          profilePhoto: profilePhoto || null,
          coverPhoto: coverPhoto || null,
        },
      })

      // Log audit
      await logAdminProfileUpdate(session.user.id, 'new profile created')
    }

    return NextResponse.json({
      success: true,
      message: 'Profil berhasil diperbarui',
    })
  } catch (error) {
    console.error('Update admin profile error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat memperbarui profil' },
      { status: 500 }
    )
  }
}
