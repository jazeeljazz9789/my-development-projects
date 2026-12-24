import { NextRequest, NextResponse } from 'next/server';
import { contactFormSchema } from '@/lib/security/validation';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import {
  ApiError,
  handleApiError,
  rateLimitHeaders,
  verifyRequestOrigin,
} from '@/lib/security/apiHelpers';

export async function POST(req: NextRequest) {
  try {
    if (!verifyRequestOrigin(req)) {
      throw new ApiError('Invalid request origin.', 403, 'FORBIDDEN_ORIGIN');
    }

    const clientIp = getClientIp(req.headers);
    const limitResult = checkRateLimit(`contact:${clientIp}`, {
      limit: 10,
      windowMs: 10 * 60_000,
    });

    if (!limitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many messages sent. Please try again in a few minutes.' },
        { status: 429, headers: rateLimitHeaders(limitResult) }
      );
    }

    const rawBody = await req.json();
    const sanitized = contactFormSchema.parse(rawBody);

    const referenceId = `SUP-${Date.now().toString(36).toUpperCase()}`;

    return NextResponse.json(
      {
        success: true,
        referenceId,
        email: sanitized.email,
        message: 'Your support message has been received.',
      },
      { status: 201, headers: rateLimitHeaders(limitResult) }
    );
  } catch (error: unknown) {
    return handleApiError(error, 'CONTACT_SUBMIT');
  }
}
