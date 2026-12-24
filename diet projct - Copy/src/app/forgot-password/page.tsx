'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Zap, Mail, ArrowLeft, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setIsSent(true);
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-3 group mb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand text-white shadow-brand">
              <Zap className="h-6 w-6 fill-white" />
            </div>
            <span className="font-extrabold tracking-wider text-2xl text-text-primary">
              VITAL<span className="text-brand">FORGE</span>
            </span>
          </Link>
          <h2 className="text-2xl font-black text-text-primary">RESET PASSWORD</h2>
          <p className="mt-1 text-xs text-text-secondary">
            Enter your account email to receive a password recovery link.
          </p>
        </div>

        <div className="rounded-3xl border border-surface-border bg-white p-7 sm:p-8 shadow-card">
          {isSent ? (
            <div className="text-center space-y-3">
              <CheckCircle className="h-10 w-10 text-emerald-600 mx-auto" />
              <h3 className="text-sm font-bold text-text-primary">Reset Link Dispatched</h3>
              <p className="text-xs text-text-secondary leading-relaxed font-medium">
                If an account exists for <strong className="text-text-primary">{email}</strong>, a secure reset link has been dispatched to your inbox.
              </p>
              <Link
                href="/login"
                className="mt-4 inline-block text-xs font-bold text-brand hover:underline"
              >
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="athlete@example.com"
                    className="w-full rounded-2xl border border-surface-border bg-surface-secondary pl-10 pr-4 py-2.5 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand font-medium shadow-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-brand py-3 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
              >
                Send Password Reset Link
              </button>

              <div className="text-center pt-2">
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
