import { NextRequest, NextResponse } from 'next/server'
import QRCode from 'qrcode'

// GET /api/qrcode/[trackingCode] - Generate QR code for delivery tracking
// Can return either JSON (with base64 image) or direct image based on Accept header
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ trackingCode: string }> }
) {
  try {
    const { trackingCode } = await params

    if (!trackingCode) {
      return NextResponse.json(
        { error: 'Tracking code is required' },
        { status: 400 }
      )
    }

    // Generate QR code as data URL (base64)
    const qrCodeDataUrl = await QRCode.toDataURL(trackingCode, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    })

    // Check if client wants direct image (img src usage)
    const acceptHeader = request.headers.get('accept') || ''
    
    if (acceptHeader.includes('image/') || request.nextUrl.searchParams.get('format') === 'image') {
      // Return directly as image
      const base64Data = qrCodeDataUrl.split(',')[1]
      const imageBuffer = Buffer.from(base64Data, 'base64')
      
      return new NextResponse(imageBuffer, {
        headers: {
          'Content-Type': 'image/png',
          'Cache-Control': 'public, max-age=31536000',
        },
      })
    }

    // Return JSON with base64 image
    return NextResponse.json({
      trackingCode,
      qrCode: qrCodeDataUrl
    })
  } catch (error) {
    console.error('Generate QR code error:', error)
    return NextResponse.json(
      { error: 'Failed to generate QR code' },
      { status: 500 }
    )
  }
}
