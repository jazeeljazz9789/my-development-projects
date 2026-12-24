import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function RefundPolicyPage() {
  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <div className="rounded-3xl border border-surface-border bg-white p-8 sm:p-12 shadow-card">
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary mb-6 uppercase">
            REFUND & DIGITAL PRODUCT CANCELLATION POLICY
          </h1>

          <div className="text-xs sm:text-sm text-text-secondary space-y-6 leading-relaxed font-medium">
            <div className="rounded-2xl border border-surface-border bg-surface-secondary/70 p-5 text-text-secondary">
              <p className="font-bold text-text-primary mb-1">Standard Digital Goods Policy:</p>
              <p>
                Because all products sold on this digital storefront are downloadable digital PDF blueprints that are delivered immediately upon successful payment verification, all digital sales are final and non-refundable.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                1. Why Digital Goods Are Non-Refundable
              </h3>
              <p>
                Unlike physical merchandise, digital intellectual property (PDF books, nutrition guides, meal timetables) cannot be returned once access has been granted or the file has been downloaded.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                2. Corrupted or Inaccessible Files
              </h3>
              <p>
                If you encounter any technical difficulty downloading or opening your purchased PDF, our support team will immediately re-issue or email you a fresh copy of your file within 24 hours of notification.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                3. Duplicate Charges
              </h3>
              <p>
                In the rare event that an inadvertent duplicate payment occurs during checkout, any accidental duplicate transaction will be refunded in full to your original payment method via Razorpay within 5–7 business days.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
