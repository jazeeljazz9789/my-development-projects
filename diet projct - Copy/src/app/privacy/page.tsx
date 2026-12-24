import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <div className="rounded-3xl border border-surface-border bg-white p-8 sm:p-12 shadow-card">
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary mb-6 uppercase">
            PRIVACY POLICY & DATA HANDLING
          </h1>

          <div className="text-xs sm:text-sm text-text-secondary space-y-6 leading-relaxed font-medium">
            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                1. Data We Collect
              </h3>
              <p>
                We collect your name, email address, optional contact number, and transaction identifiers when you place an order or create an account. This information is strictly required to bind and deliver your purchased digital licenses and send download receipts.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                2. Payment Information Security
              </h3>
              <p>
                We never store or have access to your full credit card numbers, debit card PINs, or UPI security codes. All payment transactions are encrypted and processed directly by Razorpay in compliance with PCI-DSS standards.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                3. Third-Party Sharing
              </h3>
              <p>
                We do not sell, rent, or trade your personal information to third-party data brokers. Data is processed solely by our secure infrastructure partners (Supabase, Razorpay) for the delivery of your digital products.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
