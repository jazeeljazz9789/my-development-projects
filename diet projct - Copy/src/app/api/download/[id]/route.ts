import { NextRequest, NextResponse } from 'next/server';
import { INITIAL_PRODUCTS } from '@/data/mockData';
import { downloadQuerySchema } from '@/lib/security/validation';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import { isDemoMode } from '@/lib/security/env';
import {
  ApiError,
  handleApiError,
  rateLimitHeaders,
} from '@/lib/security/apiHelpers';
import { getSupabaseAdminClient } from '@/lib/supabase/admin';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const clientIp = getClientIp(req.headers);
    const limitResult = checkRateLimit(`download:${clientIp}`, {
      limit: 30,
      windowMs: 60_000,
    });

    if (!limitResult.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many download requests. Please wait a moment.' },
        { status: 429, headers: rateLimitHeaders(limitResult) }
      );
    }

    const searchParams = req.nextUrl.searchParams;
    const parsed = downloadQuerySchema.parse({
      productId: params.id,
      orderId: searchParams.get('order_id') ?? '',
      email: searchParams.get('email') || undefined,
    });

    const product = INITIAL_PRODUCTS.find(
      (p) => (p.id === parsed.productId || p.slug === parsed.productId) && p.isPublished
    );

    if (!product) {
      throw new ApiError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
    }

    // Verify paid order ownership in Supabase when server admin credentials are configured
    let verifiedEmail = parsed.email || 'verified.customer@vitalforge.fit';
    let isAuthorized = false;

    try {
      const supabaseAdmin = getSupabaseAdminClient();
      const { data: orderRecord, error: orderError } = await supabaseAdmin
        .from('orders')
        .select('id, order_number, customer_email, payment_status, order_items(product_id)')
        .or(`order_number.eq.${parsed.orderId},id.eq.${parsed.orderId}`)
        .eq('payment_status', 'paid')
        .maybeSingle();

      if (orderError || !orderRecord) {
        throw new ApiError('Valid paid order not found for this blueprint.', 403, 'FORBIDDEN_DOWNLOAD');
      }

      const items = (orderRecord as { order_items?: Array<{ product_id: string }> }).order_items || [];
      const ownsProduct = items.some((item) => item.product_id === product.id);
      if (!ownsProduct) {
        throw new ApiError('This order does not grant access to the requested blueprint.', 403, 'FORBIDDEN_DOWNLOAD');
      }

      verifiedEmail = orderRecord.customer_email;
      isAuthorized = true;
    } catch (adminOrAuthErr: unknown) {
      if (adminOrAuthErr instanceof ApiError) {
        throw adminOrAuthErr;
      }

      // If Supabase server admin keys are not configured, allow only in explicit demo mode with valid order reference prefix
      if (!isDemoMode()) {
        throw new ApiError('Download authorization service unavailable.', 503, 'AUTH_UNAVAILABLE');
      }

      const validDemoOrderRef =
        parsed.orderId.startsWith('VF-') || parsed.orderId.startsWith('ord-');
      if (!validDemoOrderRef) {
        throw new ApiError('A valid order reference is required to download this blueprint.', 403, 'INVALID_ORDER_REF');
      }
      isAuthorized = true;
    }

    return NextResponse.json(
      {
        success: true,
        productTitle: product.title,
        productSlug: product.slug,
        isAuthorized,
        watermark: `LICENSED TO: ${verifiedEmail} | ORDER: ${parsed.orderId}`,
      },
      { headers: rateLimitHeaders(limitResult) }
    );
  } catch (error: unknown) {
    return handleApiError(error, 'DOWNLOAD_AUTHORIZE');
  }
}
