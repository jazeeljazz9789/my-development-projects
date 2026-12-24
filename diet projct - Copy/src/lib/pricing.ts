import { DietProduct, Coupon } from '@/types';
import { INITIAL_PRODUCTS, INITIAL_COUPONS } from '@/data/mockData';

export interface PricedCartItem {
  product: DietProduct;
  quantity: number;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  total: number;
  appliedCoupon: Coupon | null;
}

/**
 * Single source of truth for subtotal, coupon eligibility, discount capping, and payable total.
 * Used identically on both client cart UI and server-side Razorpay order verification.
 */
export function calculateCartTotals(
  items: PricedCartItem[],
  couponCode?: string | null,
  availableCoupons: Coupon[] = INITIAL_COUPONS
): CartTotals {
  const subtotal = items.reduce(
    (acc, item) => acc + Math.max(0, item.product.sellingPrice) * Math.max(1, item.quantity),
    0
  );

  let appliedCoupon: Coupon | null = null;
  let discount = 0;

  if (couponCode && couponCode.trim() && subtotal > 0) {
    const cleanCode = couponCode.trim().toUpperCase();
    const candidate = availableCoupons.find((c) => c.code === cleanCode && c.isActive);

    if (candidate) {
      const notExpired = !candidate.expiresAt || new Date(candidate.expiresAt).getTime() >= Date.now();
      const meetsMinOrder = !candidate.minOrderAmount || subtotal >= candidate.minOrderAmount;

      if (notExpired && meetsMinOrder) {
        appliedCoupon = candidate;
        const rawDiscount = (subtotal * candidate.discountPercentage) / 100;
        discount = candidate.maxDiscount ? Math.min(rawDiscount, candidate.maxDiscount) : rawDiscount;
      }
    }
  }

  const total = Math.max(0, Number((subtotal - discount).toFixed(2)));
  return {
    subtotal: Number(subtotal.toFixed(2)),
    discount: Number(discount.toFixed(2)),
    total,
    appliedCoupon,
  };
}

/**
 * Computes authoritative order total directly from server-side catalog items & coupons.
 */
export function calculateServerOrderTotal(
  itemRequests: Array<{ productId: string; quantity?: number }>,
  couponCode?: string | null,
  catalog: DietProduct[] = INITIAL_PRODUCTS
): { total: number; subtotal: number; discount: number; missingIds: string[] } {
  const resolvedItems: PricedCartItem[] = [];
  const missingIds: string[] = [];

  for (const reqItem of itemRequests) {
    const product = catalog.find(
      (p) => (p.id === reqItem.productId || p.slug === reqItem.productId) && p.isPublished
    );
    if (!product) {
      missingIds.push(reqItem.productId);
    } else {
      resolvedItems.push({
        product,
        quantity: Math.max(1, reqItem.quantity ?? 1),
      });
    }
  }

  const totals = calculateCartTotals(resolvedItems, couponCode);
  return {
    total: totals.total,
    subtotal: totals.subtotal,
    discount: totals.discount,
    missingIds,
  };
}
