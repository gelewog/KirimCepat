import { NextRequest, NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'
import { logCourierLogout } from '@/lib/audit'

export async function POST(request: NextRequest) {
  try {
    // Get the current token to log the logout action
    const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })

    if (token && token.email) {
      // Log the logout action to audit_logs
      await logCourierLogout(token.id as number, token.email).catch(console.error)
      console.log(`User ${token.email} logged out at ${new Date().toISOString()}`)
    }

    // Return success - NextAuth handles the actual session clearing on client side
    return NextResponse.json({
      message: 'Logout berhasil',
    })
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
