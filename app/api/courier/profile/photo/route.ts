import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir, unlink, readdir } from 'fs/promises'
import path from 'path'
import { logProfileUpdate } from '@/lib/audit'

// POST /api/courier/profile/photo - Upload profile photo
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized. Hanya kurir yang dapat mengakses' },
        { status: 403 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const type = formData.get('type') as string || 'profile' // 'profile' or 'cover'

    if (!file) {
      return NextResponse.json(
        { error: 'File tidak ditemukan' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Tipe file tidak diizinkan. Gunakan JPEG, PNG, WebP, atau GIF' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Ukuran file maksimal 5MB' },
        { status: 400 }
      )
    }

    // Get courier
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Create uploads directory if it doesn't exist
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'couriers', courier.id.toString())
    
    try {
      await mkdir(uploadDir, { recursive: true })
    } catch (err) {
      // Directory might already exist
    }

    // Generate unique filename
    const extension = file.name.split('.').pop()
    const filename = `${type}_${Date.now()}.${extension}`
    const filePath = path.join(uploadDir, filename)

    // Save file
    await writeFile(filePath, buffer)

    // Generate URL
    const fileUrl = `/uploads/couriers/${courier.id}/${filename}`

    // Delete old photo if exists
    const oldConfig = await prisma.systemConfig.findUnique({
      where: { key: configKey },
    })
    
    if (oldConfig && oldConfig.value) {
      try {
        const oldFilePath = path.join(process.cwd(), 'public', oldConfig.value)
        await unlink(oldFilePath)
      } catch (err) {
        // Old file might not exist, continue anyway
        console.log('Old file deletion skipped:', err)
      }
    }

    // Update courier record with photo URL
    // Note: You would need to add profilePhoto and coverPhoto fields to the Courier model
    // For now, we'll store in SystemConfig
    const configKey = type === 'cover' ? `courier_cover_${courier.id}` : `courier_photo_${courier.id}`
    
    await prisma.systemConfig.upsert({
      where: { key: configKey },
      update: { value: fileUrl },
      create: {
        key: configKey,
        value: fileUrl,
        category: 'courier_photo',
        isPublic: true,
      },
    })

    // Audit log for profile photo update
    await logProfileUpdate(session.user.id, `${type} photo uploaded`).catch(console.error)

    return NextResponse.json({
      success: true,
      url: fileUrl,
      message: 'Foto berhasil diupload',
    })
  } catch (error) {
    console.error('Upload photo error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupload foto' },
      { status: 500 }
    )
  }
}
