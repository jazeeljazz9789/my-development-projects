import React from 'react';
import Link from 'next/link';
import { Shield, FileCheck, RefreshCw, Lock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="border-t border-surface-border bg-white pt-16 pb-12 text-text-secondary">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Trust Badges Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pb-12 border-b border-surface-border text-left">
          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-surface-secondary/70">
            <div className="h-11 w-11 rounded-xl bg-brand-soft flex items-center justify-center border border-brand/20 text-brand flex-shrink-0">
              <FileCheck className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary">Instant Digital Delivery</h4>
              <p className="text-xs text-text-secondary">Download high-res PDF plans immediately</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-surface-secondary/70">
            <div className="h-11 w-11 rounded-xl bg-brand-soft flex items-center justify-center border border-brand/20 text-brand flex-shrink-0">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary">Professionally Reviewed</h4>
              <p className="text-xs text-text-secondary">Evidence-informed nutrition protocols</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-surface-secondary/70">
            <div className="h-11 w-11 rounded-xl bg-brand-soft flex items-center justify-center border border-brand/20 text-brand flex-shrink-0">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary">Secure Razorpay Payments</h4>
              <p className="text-xs text-text-secondary">256-bit encrypted UPI & cards</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-surface-secondary/70">
            <div className="h-11 w-11 rounded-xl bg-brand-soft flex items-center justify-center border border-brand/20 text-brand flex-shrink-0">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-text-primary">Lifetime Account Access</h4>
              <p className="text-xs text-text-secondary">Redownload anytime from any device</p>
            </div>
          </div>
        </div>

        {/* Main Footer Links */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 py-12">
          {/* Brand Col */}
          <div className="md:col-span-2 space-y-4">
            <p className="text-sm text-text-secondary leading-relaxed max-w-sm">
              Science-informed, pre-created nutrition blueprints designed to help active individuals achieve fat loss, lean muscle gain, and athletic performance with sustainable whole foods.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-soft text-brand text-xs font-bold border border-brand/20">
                <span className="h-2 w-2 rounded-full bg-brand animate-pulse"></span>
                Official Digital Storefront
              </span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-extrabold text-text-primary tracking-wider uppercase mb-4">Categories</h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link href="/category/weight-loss" className="hover:text-brand transition-colors">
                  Weight Loss Plans
                </Link>
              </li>
              <li>
                <Link href="/category/weight-gain" className="hover:text-brand transition-colors">
                  Weight Gain Blueprints
                </Link>
              </li>
              <li>
                <Link href="/category/body-recomposition" className="hover:text-brand transition-colors">
                  Body Recomposition
                </Link>
              </li>
              <li>
                <Link href="/category/ramadan-nutrition" className="hover:text-brand transition-colors">
                  Ramadan Nutrition Plans
                </Link>
              </li>
              <li>
                <Link href="/plans" className="hover:text-brand transition-colors">
                  All 20+ Plans Catalog
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h4 className="text-xs font-extrabold text-text-primary tracking-wider uppercase mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link href="/about" className="hover:text-brand transition-colors font-semibold text-text-primary">
                  About Founder (Habeeb Rahman)
                </Link>
              </li>
              <li>
                <Link href="/training" className="hover:text-brand transition-colors">
                  1-on-1 Personal Training
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-brand transition-colors">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-brand transition-colors">
                  Help & Contact
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-brand transition-colors">
                  Customer Dashboard
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-brand transition-colors">
                  Admin Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Health Warning */}
          <div>
            <h4 className="text-xs font-extrabold text-text-primary tracking-wider uppercase mb-4">Legal & Safety</h4>
            <ul className="space-y-2.5 text-sm font-medium">
              <li>
                <Link href="/disclaimer" className="text-amber-700 hover:text-amber-800 transition-colors font-semibold">
                  Health & Medical Disclaimer
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-brand transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-brand transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-brand transition-colors">
                  Refund & Download Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Health Advisory Notice */}
        <div className="rounded-2xl border border-surface-border bg-surface-secondary/60 p-4 mb-8 text-xs text-text-secondary leading-relaxed">
          <p className="font-bold text-text-primary mb-1">
            ⚠️ Nutritional Notice & Health Guidance:
          </p>
          <p>
            All diet plans offered on this storefront are pre-created, standardized educational nutrition products and do not constitute customized medical nutrition therapy or physician consultations. Always consult your primary healthcare physician prior to beginning any dietary regimen, particularly if you have diabetes, kidney dysfunction, metabolic syndromes, food allergies, or are pregnant.
          </p>
        </div>

        {/* Bottom copyright */}
        <div className="flex flex-col sm:flex-row items-center justify-between pt-6 border-t border-surface-border text-xs text-text-muted">
          <p>© {new Date().getFullYear()} All rights reserved.</p>
          <p className="mt-2 sm:mt-0 font-medium">Crafted for serious, sustainable fitness results.</p>
        </div>
      </div>
    </footer>
  );
};
