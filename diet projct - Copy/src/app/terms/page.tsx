import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <div className="rounded-3xl border border-surface-border bg-white p-8 sm:p-12 shadow-card">
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary mb-6 uppercase">
            TERMS OF SERVICE & DIGITAL PRODUCT LICENSE
          </h1>

          <div className="text-xs sm:text-sm text-text-secondary space-y-6 leading-relaxed font-medium">
            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                1. Single-User Digital License
              </h3>
              <p>
                When you purchase a diet plan from this digital storefront, you are granted a revocable, non-exclusive, non-transferable, single-user license to download and view the PDF document on your personal devices.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                2. Prohibition of Redistribution & Resale
              </h3>
              <p>
                You may not redistribute, resell, share on public cloud drives, publish online, watermark-strip, or commercially exploit any part of our digital plans. Digital files may contain cryptographic watermarks with your email and order number to detect unauthorized piracy.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                3. Pre-Created Standardized Architecture
              </h3>
              <p>
                You acknowledge that this platform operates on a digital storefront model selling pre-created digital products. We do not provide one-on-one personalized consultations, custom recipe tailoring, or live coaching under the standard single-purchase digital license.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                4. Payment Processing
              </h3>
              <p>
                All financial transactions are conducted through our authorized payment partner, Razorpay. By placing an order, you agree to provide accurate and valid billing details.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
