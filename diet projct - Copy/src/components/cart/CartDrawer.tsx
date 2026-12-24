'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/store/cartContext';
import { formatINR } from '@/lib/utils';
import { X, Trash2, ArrowRight, Tag, ShieldCheck } from 'lucide-react';

export const CartDrawer = () => {
  const {
    cart,
    removeFromCart,
    subtotal,
    discount,
    total,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    isCartOpen,
    setIsCartOpen,
  } = useCart();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  if (!isCartOpen) return null;

  const handleApply = (e: React.FormEvent) => {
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

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer */}
      <div className="relative flex h-full w-full max-w-md flex-col bg-white border-l border-surface-border p-6 shadow-2xl z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-surface-border">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-black text-text-primary">Your Cart</h3>
            <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-extrabold text-brand">
              {cart.length} {cart.length === 1 ? 'Plan' : 'Plans'}
            </span>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="rounded-xl p-1.5 text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3.5">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="h-16 w-16 rounded-2xl bg-brand-soft flex items-center justify-center text-brand mb-4">
                <Tag className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-text-primary">Your cart is empty</p>
              <p className="text-xs text-text-secondary mt-1 max-w-xs">
                Browse our professionally structured diet plans and fuel your body today.
              </p>
              <Link
                href="/plans"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
              >
                Browse Diet Plans
              </Link>
            </div>
          ) : (
            cart.map(({ product }) => (
              <div
                key={product.id}
                className="flex gap-3.5 rounded-2xl border border-surface-border bg-surface-secondary/40 p-3.5 transition-all hover:border-brand/40"
              >
                <img
                  src={product.coverImage}
                  alt={product.title}
                  className="h-20 w-20 rounded-xl object-cover flex-shrink-0"
                />
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex items-start justify-between gap-1">
                      <h4 className="text-xs font-bold text-text-primary line-clamp-1">{product.title}</h4>
                      <button
                        onClick={() => removeFromCart(product.id)}
                        className="text-text-muted hover:text-rose-600 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-[11px] font-semibold text-brand mt-0.5">{product.durationLabel} • {product.categoryName}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs text-text-muted line-through">
                      {formatINR(product.originalPrice)}
                    </span>
                    <span className="text-sm font-black text-text-primary">
                      {formatINR(product.sellingPrice)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer / Checkout */}
        {cart.length > 0 && (
          <div className="border-t border-surface-border pt-4 space-y-4">
            {/* Coupon Code Input */}
            <div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                  <span className="font-semibold">
                    Code <span className="font-bold tracking-wider">{appliedCoupon.code}</span> applied ({appliedCoupon.discountPercentage}% OFF)
                  </span>
                  <button
                    onClick={removeCoupon}
                    className="text-xs text-text-secondary hover:text-rose-600 underline font-medium"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApply} className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (e.g. VITAL20)"
                    className="flex-1 rounded-xl border border-surface-border bg-white px-3.5 py-2 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-surface-secondary border border-surface-border px-4 py-2 text-xs font-bold text-text-primary hover:border-brand hover:text-brand transition-colors"
                  >
                    Apply
                  </button>
                </form>
              )}
              {couponError && <p className="mt-1.5 text-[11px] text-rose-600 font-medium">{couponError}</p>}
              {couponSuccess && <p className="mt-1.5 text-[11px] text-emerald-600 font-medium">{couponSuccess}</p>}
            </div>

            {/* Calculations */}
            <div className="space-y-1.5 text-xs text-text-secondary">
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
              <div className="flex justify-between border-t border-surface-border pt-2 text-sm font-black text-text-primary">
                <span>Total Payable</span>
                <span className="text-brand text-lg">{formatINR(total)}</span>
              </div>
            </div>

            {/* Checkout Button */}
            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3.5 text-sm font-extrabold text-white shadow-brand hover:bg-brand-hover transition-all"
            >
              Proceed to Secure Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="flex items-center justify-center gap-2 text-[11px] text-text-secondary">
              <ShieldCheck className="h-3.5 w-3.5 text-brand" />
              <span>Instant Digital Unlock & 256-Bit Encrypted</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
