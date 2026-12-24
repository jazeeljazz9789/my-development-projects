import { NextRequest, NextResponse } from 'next/server';
import { getAllowedOrigins } from '@/lib/security/env';

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (!pathname.startsWith('/api/')) {
    return NextResponse.next();
  }

  const origin = req.headers.get('origin');
  const allowedOrigins = getAllowedOrigins(req.nextUrl.origin);
  const isSameHost = (() => {
    if (!origin) return true;
    try {
      return new URL(origin).host === req.headers.get('host');
    } catch {
      return false;
    }
  })();

  const isAllowedOrigin = !origin || isSameHost || allowedOrigins.includes(origin);

  // Reject disallowed cross-origin API calls
  if (!isAllowedOrigin) {
    return NextResponse.json(
      { success: false, error: 'Cross-origin request forbidden.', code: 'CORS_FORBIDDEN' },
      { status: 403 }
    );
  }

  // Handle CORS preflight cleanly
  if (req.method === 'OPTIONS') {
    const preflightHeaders = new Headers();
    if (origin) {
      preflightHeaders.set('Access-Control-Allow-Origin', origin);
      preflightHeaders.set('Vary', 'Origin');
    }
    preflightHeaders.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    preflightHeaders.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    preflightHeaders.set('Access-Control-Max-Age', '86400');
    return new NextResponse(null, { status: 204, headers: preflightHeaders });
  }

  const response = NextResponse.next();
  if (origin) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Vary', 'Origin');
  }
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export const config = {
  matcher: ['/api/:path*'],
};
