import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

// POST /api/customer/deliveries/photos - Upload package photos
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('photo') as File | null
    const deliveryId = formData.get('deliveryId') as string | null

    if (!file) {
      return NextResponse.json({ error: 'No photo provided' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: 'Invalid file type. Only JPEG, PNG, WebP, and GIF are allowed' 
      }, { status: 400 })
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json({ 
        error: 'File too large. Maximum size is 5MB' 
      }, { status: 400 })
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads', 'deliveries')
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch (err) {
      // Directory might already exist
    }

    // Generate unique filename
    const timestamp = Date.now()
    const randomSuffix = Math.random().toString(36).substring(2, 8)
    const extension = file.name.split('.').pop() || 'jpg'
    const filename = `delivery_${timestamp}_${randomSuffix}.${extension}`

    // Save file
    const buffer = Buffer.from(await file.arrayBuffer())
    const filePath = path.join(uploadsDir, filename)
    await writeFile(filePath, buffer)

    // Return the URL to the saved file
    const photoUrl = `/uploads/deliveries/${filename}`

    return NextResponse.json({
      success: true,
      photoUrl,
      filename,
      message: 'Photo uploaded successfully'
    }, { status: 201 })

  } catch (error) {
    console.error('Upload photo error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/customer/deliveries/photos - Delete a photo
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const photoUrl = searchParams.get('url')

    if (!photoUrl) {
      return NextResponse.json({ error: 'Photo URL required' }, { status: 400 })
    }

    // Extract filename from URL
    const filename = photoUrl.split('/').pop()
    if (!filename) {
      return NextResponse.json({ error: 'Invalid photo URL' }, { status: 400 })
    }

    // Delete file from filesystem
    const filePath = path.join(process.cwd(), 'public', 'uploads', 'deliveries', filename)
    
    try {
      const { unlink } = await import('fs/promises')
      await unlink(filePath)
    } catch (err) {
      // File might not exist, continue anyway
      console.warn('Could not delete file:', err)
    }

    return NextResponse.json({
      success: true,
      message: 'Photo deleted successfully'
    })

  } catch (error) {
    console.error('Delete photo error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
