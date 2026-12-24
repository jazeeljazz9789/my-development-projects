'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import confetti from 'canvas-confetti';
import { getOrderById, getAllOrders } from '@/lib/services/orderService';
import { getProductBySlug } from '@/lib/services/productService';
import { generateDietPlanPDF } from '@/lib/pdf/generator';
import { formatINR, formatDate } from '@/lib/utils';
import { useAuth } from '@/lib/store/authContext';
import {
  CheckCircle,
  Download,
  ArrowRight
} from 'lucide-react';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('order_id');
  const { user } = useAuth();

  const [order, setOrder] = useState<any>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    // Fire confetti celebration!
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#2B323D', '#16A36A', '#475569', '#64748B'],
      });
    } catch (e) {
      console.error(e);
    }

    if (orderId) {
      const found = getOrderById(orderId);
      if (found) {
        setOrder(found);
      } else {
        // Fallback to latest order
        const orders = getAllOrders();
        if (orders.length > 0) setOrder(orders[0]);
      }
    } else {
      const orders = getAllOrders();
      if (orders.length > 0) setOrder(orders[0]);
    }
  }, [orderId]);

  const handleDownload = (item: any) => {
    setDownloadingId(item.productId);
    try {
      const product = getProductBySlug(item.productSlug);
      if (product) {
        const doc = generateDietPlanPDF(product, {
          customerName: order?.customerName || user?.fullName || 'Verified Athlete',
          customerEmail: order?.customerEmail || user?.email || 'customer@vitalforge.fit',
          orderNumber: order?.orderNumber || 'VF-OFFICIAL',
          isSample: false,
        });
        doc.save(`${product.slug}-diet-plan.pdf`);
      }
    } catch (e) {
      console.error('PDF download error:', e);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        {/* Success Card */}
        <div className="rounded-3xl border border-surface-border bg-white p-8 sm:p-12 text-center shadow-card relative overflow-hidden">
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-soft border border-brand/20 text-brand shadow-sm mb-6">
            <CheckCircle className="h-10 w-10 text-brand" />
          </div>

          <span className="text-xs font-black uppercase tracking-widest text-brand">
            Payment Verified & Unlocked
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-text-primary mt-2">
            THANK YOU FOR YOUR PURCHASE!
          </h1>
          <p className="mt-3 text-sm text-text-secondary max-w-xl mx-auto leading-relaxed">
            Your diet blueprint digital license has been generated and unlocked. You can download your official PDF documents below or access them anytime from your account.
          </p>

          {/* Order Meta Bar */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-2xl bg-surface-secondary border border-surface-border p-4 text-left text-xs font-medium">
            <div>
              <span className="text-text-muted block text-[10px] font-bold uppercase">Order Number</span>
              <span className="text-text-primary font-mono font-bold">{order?.orderNumber || 'VF-2025-DEMO'}</span>
            </div>
            <div>
              <span className="text-text-muted block text-[10px] font-bold uppercase">Payment Status</span>
              <span className="text-emerald-600 font-bold uppercase">PAID (Razorpay)</span>
            </div>
            <div>
              <span className="text-text-muted block text-[10px] font-bold uppercase">Amount Paid</span>
              <span className="text-text-primary font-bold">{formatINR(order?.total || 999)}</span>
            </div>
            <div>
              <span className="text-text-muted block text-[10px] font-bold uppercase">Licensed To</span>
              <span className="text-text-primary font-bold truncate block">{order?.customerEmail || 'customer@vitalforge.fit'}</span>
            </div>
          </div>

          {/* Unlocked Products List */}
          <div className="mt-10 text-left">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text-primary mb-4">
              Your Purchased Diet Blueprints:
            </h3>

            <div className="space-y-4">
              {order?.items?.map((item: any) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl border border-surface-border bg-white p-5 shadow-sm transition-all hover:border-brand/40"
                >
                  <div className="flex items-center gap-4">
                    <img
                      src={item.coverImage}
                      alt={item.productTitle}
                      className="h-16 w-16 rounded-2xl object-cover flex-shrink-0"
                    />
                    <div>
                      <span className="rounded-full bg-brand-soft border border-brand/20 px-2.5 py-0.5 text-[9px] font-bold text-brand uppercase">
                        Digital PDF Blueprint
                      </span>
                      <h4 className="text-sm font-extrabold text-text-primary mt-1">{item.productTitle}</h4>
                      <p className="text-[11px] text-text-secondary mt-0.5">
                        High-Resolution • Licensed Single User • Printable Grocery Lists
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownload(item)}
                    disabled={downloadingId === item.productId}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all flex-shrink-0"
                  >
                    <Download className="h-4 w-4" />
                    {downloadingId === item.productId ? 'Generating PDF...' : 'Download Official PDF'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Dashboard Navigation */}
          <div className="mt-10 pt-8 border-t border-surface-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-left text-xs text-text-secondary">
              <p className="font-bold text-text-primary">Need to download later?</p>
              <p>Your purchases are saved permanently in your Customer Dashboard.</p>
            </div>

            <div className="flex gap-3 w-full sm:w-auto">
              <Link
                href="/dashboard"
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl border border-surface-border bg-white px-6 py-3 text-xs font-bold text-text-primary hover:border-brand hover:text-brand shadow-sm transition-all"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/plans"
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 rounded-xl bg-surface-secondary px-6 py-3 text-xs font-bold text-text-secondary hover:text-text-primary transition-all"
              >
                Browse More Plans
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen py-20 text-center text-xs text-text-muted">Loading order receipt...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
