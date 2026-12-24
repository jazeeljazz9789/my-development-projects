import React from 'react';
import Link from 'next/link';
import { ArrowLeft, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20 bg-background">
      <div className="max-w-md w-full rounded-3xl border border-surface-border bg-white p-8 text-center shadow-card">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand border border-brand/20">
          <SearchX className="h-6 w-6" />
        </div>
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand">
          Error 404
        </span>
        <h1 className="mt-1 text-2xl font-black text-text-primary uppercase">
          Page Not Found
        </h1>
        <p className="mt-2 text-xs text-text-secondary leading-relaxed">
          The page or diet blueprint you requested could not be found. It may have been moved or unpublished.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
          <Link
            href="/plans"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-surface-border bg-white px-5 py-2.5 text-xs font-bold text-text-primary hover:border-brand transition-all"
          >
            Explore Plans
          </Link>
        </div>
      </div>
    </div>
  );
}
