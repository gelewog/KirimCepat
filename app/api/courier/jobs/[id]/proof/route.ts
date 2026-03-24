import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { logJobCompleted, createAuditLog, COURIER_ACTIONS, AUDIT_ENTITIES } from '@/lib/audit'
import { notifyAdmins } from '@/lib/notifications'

interface RouteParams {
  params: Promise<{ id: string }>
}

// POST /api/courier/jobs/[id]/proof - Upload proof of delivery
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'COURIER') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const { id } = await params

    // Get courier profile
    const courier = await prisma.courier.findUnique({
      where: { userId: session.user.id },
      include: { user: true }
    })

    if (!courier) {
      return NextResponse.json(
        { error: 'Profil kurir tidak ditemukan' },
        { status: 404 }
      )
    }

    const delivery = await prisma.delivery.findUnique({
      where: { id: parseInt(id) },
    })

    if (!delivery) {
      return NextResponse.json(
        { error: 'Job tidak ditemukan' },
        { status: 404 }
      )
    }

    if (delivery.courierId !== courier.id) {
      return NextResponse.json(
        { error: 'Ini bukan job Anda' },
        { status: 403 }
      )
    }

    // Check content type to determine how to parse the request
    const contentType = request.headers.get('content-type') || ''
    
    console.log('Upload proof - Content-Type:', contentType)
    
    let imageUrl: string = ''
    
    // Try to handle JSON request with base64 image (from mobile camera)
    // This works even without explicit Content-Type header (text/plain is also possible)
    if (contentType.includes('application/json') || contentType.includes('text/plain') || !contentType) {
      try {
        // Read the request body as text first
        const text = await request.text()
        console.log('Upload proof - Body preview:', text.substring(0, 100))
        
        const body = JSON.parse(text)
        const { photos, type } = body
        
        if (!photos || !Array.isArray(photos) || photos.length === 0) {
          return NextResponse.json(
            { error: 'Foto harus disediakan' },
            { status: 400 }
          )
        }
        
        // Get the first photo (base64 data URL)
        const base64Photo = photos[0]
        
        // Create uploads directory if not exists
        const uploadsDir = join(process.cwd(), 'public', 'uploads', 'proofs')
        if (!existsSync(uploadsDir)) {
          await mkdir(uploadsDir, { recursive: true })
        }
        
        // Convert base64 to buffer and save
        const base64Data = base64Photo.replace(/^data:image\/\w+;base64,/, '')
        const buffer = Buffer.from(base64Data, 'base64')
        const filename = `proof_${delivery.trackingCode}_${Date.now()}.jpg`
        const filepath = join(uploadsDir, filename)
        await writeFile(filepath, buffer)
        
        imageUrl = `/uploads/proofs/${filename}`
      } catch (parseError) {
        console.error('Failed to parse JSON:', parseError)
        // If JSON parsing fails, check if it's multipart
        if (contentType.includes('multipart/form-data')) {
          return NextResponse.json(
            { error: 'Format request tidak valid' },
            { status: 400 }
          )
        }
      }
    } else if (contentType.includes('multipart/form-data')) {
      // Handle multipart form data (from web upload)
      const formData = await request.formData()
      const file = formData.get('proof') as File
      
      if (!file) {
        return NextResponse.json(
          { error: 'File bukti harus diupload' },
          { status: 400 }
        )
      }
      
      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp']
      if (!validTypes.includes(file.type)) {
        return NextResponse.json(
          { error: 'Format file tidak valid. Gunakan JPG, PNG, atau WebP' },
          { status: 400 }
        )
      }
      
      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024
      if (file.size > maxSize) {
        return NextResponse.json(
          { error: 'Ukuran file terlalu besar. Maksimal 5MB' },
          { status: 400 }
        )
      }
      
      // Create uploads directory if not exists
      const uploadsDir = join(process.cwd(), 'public', 'uploads', 'proofs')
      if (!existsSync(uploadsDir)) {
        await mkdir(uploadsDir, { recursive: true })
      }
      
      // Save file
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      const filename = `proof_${delivery.trackingCode}_${Date.now()}.${file.type.split('/')[1]}`
      const filepath = join(uploadsDir, filename)
      await writeFile(filepath, buffer)
      
      imageUrl = `/uploads/proofs/${filename}`
    } else {
      return NextResponse.json(
        { error: 'Content-Type tidak valid. Gunakan application/json atau multipart/form-data' },
        { status: 400 }
      )
    }

    if (!imageUrl) {
      return NextResponse.json(
        { error: 'Gagal memproses gambar' },
        { status: 400 }
      )
    }

    // Create or update proof of delivery
    const proof = await prisma.proofOfDelivery.upsert({
      where: { deliveryId: delivery.id },
      create: {
        deliveryId: delivery.id,
        imageUrl,
      },
      update: {
        imageUrl,
      },
    })

    // Update delivery status to TERKIRIM if not already
    if (delivery.status !== 'TERKIRIM') {
      await prisma.delivery.update({
        where: { id: delivery.id },
        data: {
          status: 'TERKIRIM',
        },
      })

      // Create delivery log
      await prisma.deliveryLog.create({
        data: {
          deliveryId: delivery.id,
          status: 'TERKIRIM',
          note: 'Bukti pengantaran diupload',
          createdBy: session.user.id,
        },
      })

      // Audit log for job completion
      await logJobCompleted(session.user.id, delivery.id, delivery.trackingCode).catch(console.error)

      // Notify admins about completed delivery
      await notifyAdmins(
        'Delivery Selesai',
        `Kurir ${courier.user?.name || 'Unknown'} telah menyelesaikan pengiriman ${delivery.trackingCode}`,
        'JOB',
        { trackingCode: delivery.trackingCode, courierId: courier.id.toString() }
      ).catch(console.error)
    }

    return NextResponse.json({
      message: 'Bukti pengantaran berhasil diupload',
      proof,
    })
  } catch (error) {
    console.error('Upload proof error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan saat mengupload bukti' },
      { status: 500 }
    )
  }
}
