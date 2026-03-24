import { NextRequest, NextResponse } from 'next/server'
import { checkRateLimit, getClientIdentifier, RateLimitConfig } from './rateLimit'

export function rateLimitMiddleware(
  req: NextRequest,
  config: RateLimitConfig
): NextResponse | null {
  const identifier = getClientIdentifier(req)
  const result = checkRateLimit(identifier, config)

  if (!result.allowed) {
    const response = NextResponse.json(
      {
        error: 'Too many requests',
        message: `Rate limit exceeded. Try again after ${Math.ceil((result.resetTime - Date.now()) / 1000)} seconds.`,
      },
      { status: 429 }
    )
    
    // Add rate limit headers
    response.headers.set('X-RateLimit-Limit', String(config.maxRequests))
    response.headers.set('X-RateLimit-Remaining', String(result.remaining))
    response.headers.set('X-RateLimit-Reset', String(Math.ceil(result.resetTime / 1000)))
    
    return response
  }

  // Add rate limit headers to successful responses
  const response = NextResponse.next()
  response.headers.set('X-RateLimit-Limit', String(config.maxRequests))
  response.headers.set('X-RateLimit-Remaining', String(result.remaining))
  response.headers.set('X-RateLimit-Reset', String(Math.ceil(result.resetTime / 1000)))
  
  return response
}

// Helper to apply rate limiting to API routes
export function withRateLimit(
  handler: (req: NextRequest) => Promise<NextResponse>,
  config: RateLimitConfig
) {
  return async function (req: NextRequest) {
    const rateLimitResult = rateLimitMiddleware(req, config)
    if (rateLimitResult) {
      return rateLimitResult
    }
    return handler(req)
  }
}
