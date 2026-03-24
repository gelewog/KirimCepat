import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// CSRF Protection
const CSRF_TOKEN_COOKIE = 'csrf-token'
const CSRF_HEADER_NAME = 'x-csrf-token'

// Generate a random CSRF token
export function generateCSRFToken(): string {
  const array = new Uint8Array(32)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

// Get CSRF token from cookies (server-side)
export async function getCSRFToken(): Promise<string | undefined> {
  const cookieStore = await cookies()
  return cookieStore.get(CSRF_TOKEN_COOKIE)?.value
}

// Validate CSRF token (server-side)
export async function validateCSRFToken(request: NextRequest): Promise<boolean> {
  const cookieToken = await getCSRFToken()
  const headerToken = request.headers.get(CSRF_HEADER_NAME)
  
  // If no token in header, check form data
  const formToken = !headerToken 
    ? (await request.formData()).get(CSRF_HEADER_NAME) as string | null
    : null

  const submittedToken = headerToken || formToken

  // If no cookie token, it's likely first visit - allow it for GET
  if (!cookieToken && request.method === 'GET') {
    return true
  }

  // For non-GET requests, token is required
  if (!submittedToken || !cookieToken) {
    return false
  }

  // Compare tokens using timing-safe comparison
  return timingSafeEqual(submittedToken, cookieToken)
}

// Timing-safe string comparison
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false
  }
  
  let result = 0
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return result === 0
}

// CSRF middleware for API routes
export function withCSRF(handler: (request: NextRequest) => Promise<NextResponse>) {
  return async function csrfMiddleware(request: NextRequest): Promise<NextResponse> {
    // Skip CSRF for GET, HEAD, OPTIONS
    if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
      return handler(request)
    }

    const isValid = await validateCSRFToken(request)
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'CSRF validation failed' },
        { status: 403 }
      )
    }

    return handler(request)
  }
}

// Rate Limiting
interface RateLimitEntry {
  count: number
  resetTime: number
}

// In-memory store for rate limiting (use Redis in production)
const rateLimitStore = new Map<string, RateLimitEntry>()

interface RateLimitConfig {
  windowMs: number      // Time window in milliseconds
  maxRequests: number   // Maximum requests per window
  message?: string      // Custom error message
}

const defaultConfigs: Record<string, RateLimitConfig> = {
  default: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 60,     // 60 requests per minute
    message: 'Terlalu banyak permintaan, coba lagi nanti',
  },
  auth: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 5,          // 5 attempts per 15 minutes
    message: 'Terlalu banyak percobaan login, coba lagi dalam 15 menit',
  },
  submit: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 10,     // 10 submissions per minute
    message: 'Terlalu banyak pengiriman, coba lagi nanti',
  },
  api: {
    windowMs: 60 * 1000, // 1 minute
    maxRequests: 100,    // 100 API calls per minute
    message: 'Batas API tercapai, coba lagi nanti',
  },
}

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key)
    }
  }
}, 60 * 1000) // Clean every minute

// Get client identifier (IP + user ID if available)
function getClientIdentifier(request: NextRequest, userId?: string): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const ip = forwarded ? forwarded.split(',')[0].trim() : 'unknown'
  
  if (userId) {
    return `user:${userId}:${ip}`
  }
  
  return `ip:${ip}`
}

// Check rate limit
export function checkRateLimit(
  request: NextRequest,
  configKey: string = 'default',
  userId?: string
): { allowed: boolean; remaining: number; resetTime: number } {
  const config = defaultConfigs[configKey] || defaultConfigs.default
  const identifier = getClientIdentifier(request, userId)
  const now = Date.now()

  let entry = rateLimitStore.get(identifier)

  // Reset if window has expired
  if (!entry || entry.resetTime < now) {
    entry = {
      count: 0,
      resetTime: now + config.windowMs,
    }
  }

  entry.count++
  rateLimitStore.set(identifier, entry)

  const remaining = Math.max(0, config.maxRequests - entry.count)
  const resetTime = entry.resetTime

  return {
    allowed: entry.count <= config.maxRequests,
    remaining,
    resetTime,
  }
}

// Rate limiting middleware for API routes
export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  configKey: string = 'default'
) {
  return async function rateLimitMiddleware(request: NextRequest): Promise<NextResponse> {
    const { allowed, remaining, resetTime } = checkRateLimit(request, configKey)
    
    const response = await handler(request)
    
    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', String(defaultConfigs[configKey]?.maxRequests || 60))
    response.headers.set('X-RateLimit-Remaining', String(remaining))
    response.headers.set('X-RateLimit-Reset', String(resetTime))

    if (!allowed) {
      return NextResponse.json(
        { 
          error: defaultConfigs[configKey]?.message || 'Terlalu banyak permintaan',
          code: 'RATE_LIMIT_EXCEEDED'
        },
        { 
          status: 429,
          headers: response.headers
        }
      )
    }

    return response
  }
}

// Input sanitization utilities
export function sanitizeString(input: string, maxLength: number = 1000): string {
  return input
    .slice(0, maxLength)
    .replace(/[<>]/g, '') // Remove HTML tags
    .replace(/javascript:/gi, '') // Remove JS protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim()
}

export function sanitizeObject<T extends Record<string, unknown>>(
  obj: T,
  maxLengths: Partial<Record<keyof T, number>> = {}
): T {
  const sanitized = { ...obj }
  
  for (const [key, value] of Object.entries(sanitized)) {
    if (typeof value === 'string') {
      const maxLength = maxLengths[key as keyof T] || 1000
      sanitized[key as keyof T] = sanitizeString(value, maxLength) as T[keyof T]
    }
  }
  
  return sanitized
}

// Security headers middleware
export function getSecurityHeaders(): Record<string, string> {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  }
}

// Apply security headers to response
export function applySecurityHeaders(response: NextResponse): NextResponse {
  const headers = getSecurityHeaders()
  
  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value)
  }
  
  return response
}
