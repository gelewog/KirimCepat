import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { generateCSRFToken } from '@/lib/security'

const CSRF_TOKEN_COOKIE = 'csrf-token'
const CSRF_TOKEN_MAX_AGE = 60 * 60 * 24 // 24 hours

export async function GET(request: NextRequest) {
  const cookieStore = await cookies()
  let token = cookieStore.get(CSRF_TOKEN_COOKIE)?.value

  // Generate new token if not exists
  if (!token) {
    token = generateCSRFToken()
  }

  const response = NextResponse.json({ 
    token,
    message: 'CSRF token retrieved successfully'
  })

  // Set CSRF token cookie
  response.cookies.set(CSRF_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: CSRF_TOKEN_MAX_AGE,
    path: '/',
  })

  return response
}
