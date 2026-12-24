import { NextRequest, NextResponse } from 'next/server';
import { getRazorpayCredentials, isDemoMode } from '@/lib/security/env';
import { verifyPaymentSchema } from '@/lib/security/validation';
import { verifyRazorpaySignature } from '@/lib/security/paymentSignature';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import {
  ApiError,
  handleApiError,
  rateLimitHeaders,
  verifyRequestOrigin,
} from '@/lib/security/apiHelpers';
import { calculateServerOrderTotal } from '@/lib/pricing';

export async function POST(req: NextRequest) {
  try {
    if (!verifyRequestOrigin(req)) {
      throw new ApiError('Invalid request origin.', 403, 'FORBIDDEN_ORIGIN');
    }

    const clientIp = getClientIp(req.headers);
    const limitResult = checkRateLimit(`verify-payment:${clientIp}`, {
      limit: 25,
      windowMs: 60_000,
    });

    if (!limitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many verification attempts. Please try again shortly.' },
        { status: 429, headers: rateLimitHeaders(limitResult) }
      );
    }

    const rawBody = await req.json();
    const parsed = verifyPaymentSchema.parse(rawBody);

    // Optional authoritative total re-check when items are provided
    if (parsed.items && parsed.items.length > 0 && parsed.total !== undefined) {
      const serverTotals = calculateServerOrderTotal(parsed.items, parsed.couponCode);
      if (serverTotals.missingIds.length > 0 || Math.abs(parsed.total - serverTotals.total) > 1) {
        throw new ApiError(
          'Order verification failed due to catalog price mismatch.',
          400,
          'AMOUNT_MISMATCH'
        );
      }
    }

    const { keySecret, isConfigured } = getRazorpayCredentials();

    let isValid = false;

    if (isConfigured && keySecret) {
      if (!parsed.razorpay_signature) {
        throw new ApiError('Missing payment signature.', 400, 'MISSING_SIGNATURE');
      }

      isValid = verifyRazorpaySignature({
        orderId: parsed.razorpay_order_id,
        paymentId: parsed.razorpay_payment_id,
        signature: parsed.razorpay_signature,
        keySecret,
      });
    } else if (isDemoMode()) {
      // Simulated sandbox payments are strictly restricted to non-production/demo mode
      const isSimulatedDemoIds =
        parsed.razorpay_order_id.startsWith('order_demo_') &&
        parsed.razorpay_payment_id.startsWith('pay_test_');
      isValid = isSimulatedDemoIds;
    } else {
      throw new ApiError(
        'Payment verification service is not configured.',
        503,
        'PAYMENT_UNAVAILABLE'
      );
    }

    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Payment signature verification failed.' },
        { status: 400, headers: rateLimitHeaders(limitResult) }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Payment verified successfully. Digital product unlocked.',
        orderId: parsed.razorpay_order_id,
        paymentId: parsed.razorpay_payment_id,
      },
      { headers: rateLimitHeaders(limitResult) }
    );
  } catch (error: unknown) {
    return handleApiError(error, 'PAYMENT_VERIFY');
  }
}
