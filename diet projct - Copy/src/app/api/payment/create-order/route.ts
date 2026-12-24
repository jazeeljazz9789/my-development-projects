import { NextRequest, NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { getRazorpayCredentials, isDemoMode } from '@/lib/security/env';
import { createOrderSchema } from '@/lib/security/validation';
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
    const limitResult = checkRateLimit(`create-order:${clientIp}`, {
      limit: 20,
      windowMs: 60_000,
    });

    if (!limitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many order attempts. Please wait a moment.' },
        { status: 429, headers: rateLimitHeaders(limitResult) }
      );
    }

    const rawBody = await req.json();
    const parsed = createOrderSchema.parse(rawBody);

    // Authoritative server-side total calculation when cart items are provided
    let payableAmount = parsed.amount ?? 0;
    if (parsed.items && parsed.items.length > 0) {
      const serverTotals = calculateServerOrderTotal(parsed.items, parsed.couponCode);
      if (serverTotals.missingIds.length > 0) {
        throw new ApiError(
          'One or more selected diet plans are no longer available.',
          400,
          'INVALID_ITEMS'
        );
      }

      if (parsed.amount !== undefined && Math.abs(parsed.amount - serverTotals.total) > 1) {
        throw new ApiError(
          'Order amount mismatch detected. Please refresh your cart and try again.',
          400,
          'AMOUNT_MISMATCH'
        );
      }

      payableAmount = serverTotals.total;
    }

    if (!Number.isFinite(payableAmount) || payableAmount <= 0) {
      throw new ApiError('Payable order amount must be greater than zero.', 400, 'INVALID_AMOUNT');
    }

    const { keyId, keySecret, isConfigured } = getRazorpayCredentials();

    if (isConfigured && keyId && keySecret) {
      const razorpay = new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

      const order = await razorpay.orders.create({
        amount: Math.round(payableAmount * 100),
        currency: parsed.currency,
        receipt: parsed.receipt || `rcpt_${Date.now()}`,
        notes: {
          customerEmail: parsed.customerEmail || 'guest@vitalforge.fit',
          platform: 'VitalForge Nutrition',
        },
      });

      return NextResponse.json(
        {
          id: order.id,
          amount: order.amount,
          currency: order.currency,
          keyId,
          mode: 'razorpay',
        },
        { headers: rateLimitHeaders(limitResult) }
      );
    }

    // Fail closed outside explicit demo/development mode
    if (!isDemoMode()) {
      throw new ApiError(
        'Payment gateway is temporarily unavailable. Please contact support.',
        503,
        'PAYMENT_UNAVAILABLE'
      );
    }

    return NextResponse.json(
      {
        id: `order_demo_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
        amount: Math.round(payableAmount * 100),
        currency: parsed.currency,
        keyId: keyId || 'rzp_test_demo_sandbox',
        mode: 'demo',
      },
      { headers: rateLimitHeaders(limitResult) }
    );
  } catch (error: unknown) {
    return handleApiError(error, 'PAYMENT_CREATE_ORDER');
  }
}
