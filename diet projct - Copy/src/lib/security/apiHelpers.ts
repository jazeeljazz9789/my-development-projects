import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { getAllowedOrigins } from './env';
import { RateLimitResult } from './rateLimit';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: string;

  constructor(message: string, statusCode = 400, code = 'BAD_REQUEST') {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
    ...(result.allowed ? {} : { 'Retry-After': String(result.retryAfterSeconds) }),
  };
}

/**
 * Validates Origin/Host alignment on state-changing API requests (CSRF/CORS defense).
 */
export function verifyRequestOrigin(req: NextRequest): boolean {
  const origin = req.headers.get('origin');
  // Non-browser server-to-server calls without Origin are allowed only if no spoofing mismatch
  if (!origin) return true;

  const host = req.headers.get('host');
  if (host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost === host) return true;
    } catch {
      return false;
    }
  }

  const allowed = getAllowedOrigins(req.nextUrl.origin);
  return allowed.includes(origin);
}

/**
 * Centralized API error handler that avoids leaking stack traces, secrets,
 * or raw database/SDK internals to clients.
 */
export function handleApiError(error: unknown, contextLabel = 'API'): NextResponse {
  if (error instanceof ApiError) {
    return NextResponse.json(
      {
        success: false,
        error: error.message,
        code: error.code,
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return NextResponse.json(
      {
        success: false,
        error: firstIssue?.message || 'Invalid request parameters.',
        code: 'VALIDATION_ERROR',
      },
      { status: 400 }
    );
  }

  if (error instanceof SyntaxError) {
    return NextResponse.json(
      {
        success: false,
        error: 'Malformed JSON request body.',
        code: 'INVALID_JSON',
      },
      { status: 400 }
    );
  }

  console.error(`[${contextLabel}] Unhandled error:`, error instanceof Error ? error.message : error);

  return NextResponse.json(
    {
      success: false,
      error: 'An unexpected server error occurred. Please try again later.',
      code: 'INTERNAL_ERROR',
    },
    { status: 500 }
  );
}
