import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand mb-6">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <div className="rounded-3xl border border-surface-border bg-white p-8 sm:p-12 shadow-card">
          <span className="text-xs font-bold text-brand uppercase tracking-wider">Architecture & Methodology</span>
          <h1 className="text-2xl sm:text-4xl font-black text-text-primary mt-1 mb-4 uppercase">
            HOW OUR DIGITAL DIET PLANS WORK
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary leading-relaxed mb-8 font-medium">
            VitalForge operates on a digital storefront model selling pre-created, evidence-informed nutrition blueprints created by certified sports nutritionists. Here is everything you need to know about our system.
          </p>

          <div className="space-y-6">
            <div className="rounded-3xl border border-surface-border bg-white p-7 shadow-card">
              <h3 className="text-base font-bold text-text-primary mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white text-xs font-black">1</span>
                Pre-Created vs. Custom Generation
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Many online platforms use automated generative AI to spit out haphazard, unverified meal charts. On our storefront, every single plan is designed in advance by qualified nutritionists, vetted for electrolyte balance, amino acid sufficiency, and realistic kitchen prep times before being published to the store.
              </p>
            </div>

            <div className="rounded-3xl border border-surface-border bg-white p-7 shadow-card">
              <h3 className="text-base font-bold text-text-primary mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white text-xs font-black">2</span>
                Instant Digital Delivery
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                As soon as your Razorpay transaction clears, the complete high-resolution PDF is unlocked on your screen. You also receive access inside your Customer Dashboard to re-download your files across all your devices at any time.
              </p>
            </div>

            <div className="rounded-3xl border border-surface-border bg-white p-7 shadow-card">
              <h3 className="text-base font-bold text-text-primary mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand text-white text-xs font-black">3</span>
                Actionable Meal Architecture
              </h3>
              <p className="text-xs text-text-secondary leading-relaxed">
                Each guide includes exact gram measurements, caloric targets, macro breakdowns (protein, carbohydrates, healthy fats), dining out guidelines, hydration schedules, and comprehensive printable grocery checklists.
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-surface-border text-center">
            <Link
              href="/plans"
              className="inline-flex items-center gap-2 rounded-xl bg-brand px-8 py-4 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
            >
              Browse All 20+ Diet Plans <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
