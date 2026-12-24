'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/lib/store/cartContext';
import { useAuth } from '@/lib/store/authContext';
import { formatINR } from '@/lib/utils';
import { createOrder } from '@/lib/services/orderService';
import { isDemoMode } from '@/lib/security/env';
import { 
  Lock, 
  ShieldCheck, 
  ArrowLeft, 
  CreditCard, 
  Zap, 
  FileCheck,
  AlertCircle
} from 'lucide-react';

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, subtotal, discount, total, appliedCoupon, clearCart } = useCart();
  const { user, markPlanAsPurchased } = useAuth();
  const demoModeEnabled = isDemoMode();

  const [formData, setFormData] = useState({
    name: user?.fullName || 'Arjun Verma',
    email: user?.email || 'customer@vitalforge.fit',
    phone: '+91 98765 43210',
    agreeHealthTerms: true,
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Dynamically load Razorpay SDK script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script);
      }
    };
  }, []);

  if (cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center bg-background">
        <h2 className="text-xl font-bold text-text-primary">Your cart is empty</h2>
        <p className="text-xs text-text-secondary mt-2">Add a diet plan to your cart before proceeding to checkout.</p>
        <Link href="/plans" className="mt-4 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white shadow-brand">
          Browse Plans
        </Link>
      </div>
    );
  }

  const handleOrderCompletion = async (paymentDetails: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature?: string;
  }) => {
    try {
      const payloadItems = cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      // 1. Verify payment server-side
      const verifyRes = await fetch('/api/payment/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...paymentDetails,
          customerEmail: formData.email,
          items: payloadItems,
          couponCode: appliedCoupon?.code || null,
          total,
        }),
      });

      const verifyData = await verifyRes.json();
      if (!verifyData.success) {
        throw new Error(verifyData.error || 'Server payment verification failed');
      }

      // 2. Create order record in database
      const orderItems = cart.map((item) => ({
        id: 'item-' + Math.random().toString(36).substring(2, 9),
        productId: item.product.id,
        productTitle: item.product.title,
        productSlug: item.product.slug,
        coverImage: item.product.coverImage,
        price: item.product.sellingPrice,
      }));

      const newOrder = createOrder({
        userId: user?.id || 'usr-guest-' + Date.now(),
        customerName: formData.name,
        customerEmail: formData.email,
        customerPhone: formData.phone,
        items: orderItems,
        subtotal,
        discount,
        couponCode: appliedCoupon?.code,
        total,
        paymentStatus: 'paid',
        paymentMethod: 'razorpay',
        razorpayOrderId: paymentDetails.razorpay_order_id,
        razorpayPaymentId: paymentDetails.razorpay_payment_id,
      });

      // 3. Unlock purchased plans in user's profile
      const purchasedIds = cart.map((item) => item.product.id);
      markPlanAsPurchased(purchasedIds);

      // 4. Clear cart
      clearCart();

      // 5. Navigate to success page
      router.push(`/checkout/success?order_id=${newOrder.orderNumber}`);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Payment processing failed');
      setIsProcessing(false);
    }
  };

  const handleRazorpayPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!formData.agreeHealthTerms) {
      setErrorMessage('Please acknowledge the Health Disclaimer and Terms of Service to proceed.');
      return;
    }

    setIsProcessing(true);

    try {
      const payloadItems = cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      }));

      // Step A: Create order on backend (with server-side total validation)
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: total,
          items: payloadItems,
          couponCode: appliedCoupon?.code || null,
          customerEmail: formData.email,
        }),
      });

      const orderData = await res.json();
      if (!res.ok || orderData.error) {
        throw new Error(orderData.error || 'Failed to initiate payment order');
      }

      // Check if Razorpay script is loaded in browser (when real Razorpay order is created)
      if (typeof window !== 'undefined' && window.Razorpay && orderData.mode !== 'demo') {
        const options = {
          key: orderData.keyId,
          amount: orderData.amount,
          currency: orderData.currency,
          name: 'Digital Diet Plans',
          description: `${cart.length} Digital Diet Plan(s)`,
          image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=200&auto=format&fit=crop',
          order_id: orderData.id,
          prefill: {
            name: formData.name,
            email: formData.email,
            contact: formData.phone,
          },
          theme: {
            color: '#2B323D', // Premium Ash
          },
          handler: function (response: any) {
            handleOrderCompletion(response);
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
            },
          },
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', function (resp: any) {
          setErrorMessage(resp.error.description || 'Payment failed.');
          setIsProcessing(false);
        });
        rzp.open();
      } else {
        // Fallback simulated payment for local/sandbox development
        setTimeout(() => {
          handleOrderCompletion({
            razorpay_order_id: orderData.id,
            razorpay_payment_id: `pay_test_${Math.random().toString(36).substring(2, 10)}`,
            razorpay_signature: 'simulated_valid_test_signature',
          });
        }, 1200);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Payment initiation failed');
      setIsProcessing(false);
    }
  };

  const handleInstantDemoCheckout = () => {
    setIsProcessing(true);
    setTimeout(() => {
      handleOrderCompletion({
        razorpay_order_id: `order_demo_${Date.now()}`,
        razorpay_payment_id: `pay_test_${Math.random().toString(36).substring(2, 10)}`,
        razorpay_signature: 'simulated_valid_test_signature',
      });
    }, 800);
  };

  return (
    <div className="min-h-screen py-12 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between border-b border-surface-border pb-6">
          <div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-brand mb-2 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Cart
            </Link>
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary">SECURE CHECKOUT</h1>
          </div>
          <div className="flex items-center gap-2 text-xs text-brand bg-brand-soft border border-brand/20 px-3.5 py-1.5 rounded-xl font-bold">
            <Lock className="h-4 w-4" /> 256-Bit Encrypted
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Customer & Billing Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleRazorpayPayment} className="space-y-6">
              <div className="rounded-3xl border border-surface-border bg-white p-7 space-y-4 shadow-card">
                <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white text-xs font-black">1</span>
                  Digital License Delivery Details
                </h3>
                <p className="text-xs text-text-secondary">
                  Your PDF download link and official license will be bound to this email address.
                </p>

                <div className="space-y-3.5 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Arjun Verma"
                      className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-4 py-3 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand font-medium shadow-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-xs font-bold text-text-primary mb-1">Email Address</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@email.com"
                        className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-4 py-3 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand font-medium shadow-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-text-primary mb-1">Phone Number (Optional)</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+91 98765 43210"
                        className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-4 py-3 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand font-medium shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Terms & Health Checkbox */}
              <div className="rounded-3xl border border-surface-border bg-white p-7 space-y-4 shadow-card">
                <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white text-xs font-black">2</span>
                  Health Disclaimer & Digital Policy
                </h3>

                <div className="rounded-2xl bg-surface-secondary p-4.5 border border-surface-border text-xs text-text-secondary space-y-2 leading-relaxed font-medium">
                  <p>
                    <strong className="text-text-primary">Pre-Created Products:</strong> You are purchasing existing standardized educational nutrition guides. No customized or individual meal planning is provided.
                  </p>
                  <p>
                    <strong className="text-text-primary">Medical Advisory:</strong> These plans do not substitute for physician consultation or medical treatment. Consult a medical professional if you have allergies or chronic conditions.
                  </p>
                  <p>
                    <strong className="text-text-primary">Non-Refundable:</strong> Due to immediate digital delivery of PDF files, digital purchases cannot be returned once downloaded.
                  </p>
                </div>

                <label className="flex items-start gap-3 cursor-pointer pt-2">
                  <input
                    type="checkbox"
                    checked={formData.agreeHealthTerms}
                    onChange={(e) => setFormData({ ...formData, agreeHealthTerms: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded accent-brand"
                  />
                  <span className="text-xs text-text-secondary font-medium">
                    I acknowledge that these plans are pre-created educational digital guides, I have reviewed the health disclaimer, and agree to the single-user digital license terms.
                  </span>
                </label>
              </div>

              {errorMessage && (
                <div className="flex items-center gap-2 rounded-2xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-700 font-medium">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Main Pay Button */}
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-brand py-4 text-sm font-black text-white shadow-brand hover:bg-brand-hover disabled:opacity-50 transition-all"
                >
                  <CreditCard className="h-4 w-4" />
                  {isProcessing ? 'Connecting to Razorpay...' : `Pay & Download (${formatINR(total)})`}
                </button>

                {/* Instant Demo Sandbox Checkout (Demo Mode Only) */}
                {demoModeEnabled && (
                  <button
                    type="button"
                    onClick={handleInstantDemoCheckout}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border border-brand/30 bg-brand-soft py-3 text-xs font-bold text-brand hover:bg-brand/10 transition-colors"
                  >
                    <Zap className="h-3.5 w-3.5" />
                    ⚡ Instant 1-Click Demo Checkout (Bypasses Razorpay Popup)
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right Column: Order Review */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-surface-border bg-white p-7 shadow-card">
              <h3 className="text-sm font-bold text-text-primary uppercase tracking-wider mb-4 pb-3 border-b border-surface-border">
                Your Order Items ({cart.length})
              </h3>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {cart.map(({ product }) => (
                  <div key={product.id} className="flex items-center gap-3.5 rounded-2xl bg-surface-secondary/70 p-3.5 border border-surface-border">
                    <img
                      src={product.coverImage}
                      alt={product.title}
                      className="h-14 w-14 rounded-xl object-cover flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-text-primary truncate">{product.title}</h4>
                      <p className="text-[10px] text-brand font-semibold">{product.durationLabel} • {product.categoryName}</p>
                      <span className="text-xs font-black text-text-primary mt-1 block">
                        {formatINR(product.sellingPrice)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Details */}
              <div className="mt-6 pt-4 border-t border-surface-border space-y-2 text-xs text-text-secondary">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-text-primary">{formatINR(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Coupon ({appliedCoupon?.code})</span>
                    <span>- {formatINR(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-text-secondary">
                  <span>Digital Delivery</span>
                  <span className="text-emerald-600 font-bold">FREE (INSTANT)</span>
                </div>
                <div className="flex justify-between text-sm font-extrabold text-text-primary pt-2 border-t border-surface-border">
                  <span>Total Payable</span>
                  <span className="text-brand text-2xl font-black">{formatINR(total)}</span>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-2xl bg-surface-secondary/70 border border-surface-border space-y-2 text-[11px] text-text-secondary font-medium">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-brand" />
                  <span>Licensed to your email account</span>
                </div>
                <div className="flex items-center gap-2">
                  <FileCheck className="h-4 w-4 text-brand" />
                  <span>Instant high-resolution PDF download</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
