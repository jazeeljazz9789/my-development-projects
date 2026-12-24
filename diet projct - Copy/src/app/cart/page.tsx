'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/store/cartContext';
import { formatINR } from '@/lib/utils';
import { 
  Trash2, 
  ArrowRight, 
  ShoppingBag, 
  ArrowLeft, 
  Lock
} from 'lucide-react';

export default function CartPage() {
  const {
    cart,
    removeFromCart,
    clearCart,
    subtotal,
    discount,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    if (!couponInput.trim()) return;

    const res = applyCoupon(couponInput);
    if (res.success) {
      setCouponSuccess(res.message);
      setCouponInput('');
    } else {
      setCouponError(res.message);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-20 text-center bg-background">
        <div className="h-20 w-20 rounded-3xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand mb-6 shadow-sm">
          <ShoppingBag className="h-10 w-10 text-brand" />
        </div>
        <h1 className="text-2xl font-black text-text-primary">Your Shopping Cart is Empty</h1>
        <p className="text-xs text-text-secondary mt-2 max-w-sm mx-auto leading-relaxed font-medium">
          You haven&apos;t added any diet plans to your cart yet. Explore our scientifically structured blueprints and fuel your fitness goals.
        </p>
        <Link
          href="/plans"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
        >
          Explore All Diet Plans <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-surface-border pb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-brand">Checkout Bag</span>
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary mt-1">
              SHOPPING CART ({cart.length} {cart.length === 1 ? 'PLAN' : 'PLANS'})
            </h1>
          </div>
          <button
            onClick={clearCart}
            className="text-xs text-text-secondary hover:text-rose-600 transition-colors flex items-center gap-1.5 font-semibold"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear Cart
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {cart.map(({ product }) => (
              <div
                key={product.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-3xl border border-surface-border bg-white p-5 shadow-card transition-all hover:border-brand/40"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={product.coverImage}
                    alt={product.title}
                    className="h-20 w-24 rounded-2xl object-cover flex-shrink-0"
                  />
                  <div>
                    <span className="text-[10px] font-bold text-brand uppercase tracking-wider">
                      {product.categoryName} • {product.durationLabel}
                    </span>
                    <Link href={`/plans/${product.slug}`} className="hover:text-brand transition-colors">
                      <h3 className="text-sm font-extrabold text-text-primary mt-0.5">{product.title}</h3>
                    </Link>
                    <p className="text-xs text-text-secondary mt-1 line-clamp-1">{product.shortDescription}</p>
                    <div className="mt-2 flex items-center gap-2 text-[11px] text-text-muted font-medium">
                      <span>Instant PDF Delivery</span>
                      <span>•</span>
                      <span>{product.pdfPageCount} Pages</span>
                    </div>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-surface-border">
                  <div className="text-left sm:text-right">
                    <span className="text-base font-black text-text-primary">
                      {formatINR(product.sellingPrice)}
                    </span>
                    {product.originalPrice > product.sellingPrice && (
                      <span className="block text-xs text-text-muted line-through font-medium">
                        {formatINR(product.originalPrice)}
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => removeFromCart(product.id)}
                    className="text-xs text-text-muted hover:text-rose-600 font-semibold flex items-center gap-1 mt-2 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}

            <Link
              href="/plans"
              className="inline-flex items-center gap-2 text-xs font-bold text-text-secondary hover:text-brand mt-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" /> Continue Browsing Diet Plans
            </Link>
          </div>

          {/* Order Summary & Coupon Card */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-4 pb-3 border-b border-surface-border">
                Order Summary
              </h3>

              {/* Coupon Form */}
              <div className="mb-6">
                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800">
                    <div>
                      <span className="font-bold">Code: {appliedCoupon.code}</span>
                      <span className="block text-[11px] text-emerald-700">
                        {appliedCoupon.discountPercentage}% Discount Applied
                      </span>
                    </div>
                    <button
                      onClick={removeCoupon}
                      className="text-xs text-rose-600 hover:underline font-bold"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Coupon (e.g. VITAL20)"
                        className="flex-1 rounded-xl border border-surface-border bg-surface-secondary px-3.5 py-2.5 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm font-semibold"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-surface-secondary border border-surface-border px-4 py-2 text-xs font-bold text-text-primary hover:border-brand hover:text-brand transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-rose-600 font-medium">{couponError}</p>}
                    {couponSuccess && <p className="text-[11px] text-emerald-600 font-medium">{couponSuccess}</p>}
                    <p className="text-[11px] text-text-muted">
                      Try demo code: <span className="text-brand font-mono font-bold">VITAL20</span> (20% OFF)
                    </p>
                  </form>
                )}
              </div>

              {/* Price Details */}
              <div className="space-y-3 text-xs text-text-secondary pb-4 border-b border-surface-border">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-text-primary">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Coupon Discount</span>
                    <span>- {formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-text-secondary text-[11px]">
                  <span>Digital Delivery</span>
                  <span className="text-emerald-600 font-bold">FREE (INSTANT)</span>
                </div>
              </div>

              {/* Total */}
              <div className="flex justify-between items-baseline py-4">
                <span className="text-sm font-bold text-text-primary">Total Amount</span>
                <span className="text-2xl font-black text-brand">{formatINR(total)}</span>
              </div>

              {/* Checkout Button */}
              <Link
                href="/checkout"
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand py-4 text-sm font-extrabold text-white shadow-brand hover:bg-brand-hover transition-all"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-text-secondary">
                <Lock className="h-3.5 w-3.5 text-brand" />
                <span>Encrypted 256-Bit Razorpay Checkout</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
