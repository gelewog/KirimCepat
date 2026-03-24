import { getToken } from 'next-auth/jwt'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export const runtime = 'nodejs'

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
  const pathname = request.nextUrl.pathname

  // Allow access to landing page (/) without authentication
  if (pathname === '/' || pathname === '') {
    return NextResponse.next()
  }

  // Redirect based on role
  if (token && token.role) {
    const role = (token.role as string).toUpperCase().trim()

    // Public auth pages - redirect logged in users to appropriate dashboard based on role
    if (pathname.startsWith('/login') || pathname.startsWith('/register') || pathname.startsWith('/auth')) {
      let redirectUrl = '/dashboard'
      
      if (role === 'COURIER') {
        redirectUrl = '/courier/dashboard'
      } else if (role === 'CUSTOMER') {
        redirectUrl = '/dashboard'
      } else if (role === 'ADMIN') {
        redirectUrl = '/admin/dashboard'
      } else if (role === 'SUPER_ADMIN') {
        redirectUrl = '/super-admin/dashboard'
      }
      
      return NextResponse.redirect(new URL(redirectUrl, request.url))
    }

    // Role-based route access
    // Customer routes: /dashboard, /deliveries, /deliveries/create, /profile, /tracking, /wallet, etc.
    const customerRoutes = ['/dashboard', '/deliveries', '/profile', '/tracking', '/wallet', '/pick-up']
    const isCustomerRoute = customerRoutes.some(route => pathname === route || pathname.startsWith(route + '/'))
    if (isCustomerRoute && role !== 'CUSTOMER' && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }

    if (pathname.startsWith('/courier') && role !== 'COURIER') {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }

    if (pathname.startsWith('/admin') && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }

    if (pathname.startsWith('/super-admin') && role !== 'SUPER_ADMIN') {
      return NextResponse.redirect(new URL('/unauthorized', request.url))
    }
  }

  // Check auth for protected routes
  const publicRoutes = ['/login', '/register', '/unauthorized', '/auth', '/forgot-password', '/reset-password']
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))
  const isApiAuthRoute = pathname.startsWith('/api/auth')
  const isUploadRoute = pathname.startsWith('/uploads')

  if (!isPublicRoute && !isApiAuthRoute && !isUploadRoute && !token) {
    const loginUrl = new URL('/login', request.url)
    loginUrl.searchParams.set('callbackUrl', encodeURI(pathname))
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/deliveries/:path*',
    '/profile/:path*',
    '/tracking/:path*',
    '/wallet/:path*',
    '/pick-up/:path*',
    '/customer/:path*',
    '/courier/:path*',
    '/admin/:path*',
    '/super-admin/:path*',
    '/api/deliveries/:path*',
    '/api/courier/:path*',
    '/api/users/:path*',
    '/api/audit/:path*',
    '/api/customer/wallet/:path*',
    '/login',
    '/register',
  ],
}
