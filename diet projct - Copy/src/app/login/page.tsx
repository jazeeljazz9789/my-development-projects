'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/store/authContext';
import { isDemoMode } from '@/lib/security/env';
import { authLoginSchema } from '@/lib/security/validation';
import { Zap, Lock, Mail, ArrowRight, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, isLoading } = useAuth();
  const demoModeEnabled = isDemoMode();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = authLoginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please enter valid credentials.');
      return;
    }

    try {
      await login(parsed.data.email, 'customer', parsed.data.password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed. Please check credentials.');
    }
  };

  const handleQuickDemoCustomer = async () => {
    if (!demoModeEnabled) return;
    await login('customer@vitalforge.fit', 'customer');
    router.push('/dashboard');
  };

  const handleQuickDemoAdmin = async () => {
    if (!demoModeEnabled) return;
    await login('admin@vitalforge.fit', 'admin');
    router.push('/admin');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-background">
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
          <h2 className="text-2xl font-black text-text-primary">WELCOME BACK</h2>
          <p className="mt-1 text-xs text-text-secondary">
            Sign in to access your purchased diet plans and order history.
          </p>
        </div>

        {/* Demo Fast Login Pills (strictly visible in Demo / Development Mode) */}
        {demoModeEnabled && (
          <div className="rounded-3xl border border-surface-border bg-white p-4.5 space-y-2.5 shadow-card">
            <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary block text-center">
              ⚡ Quick Demo Access (1-Click Switcher)
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={handleQuickDemoCustomer}
                className="rounded-xl border border-brand/20 bg-brand-soft py-2.5 text-xs font-bold text-brand hover:bg-brand/10 transition-colors shadow-sm"
              >
                Demo Customer
              </button>
              <button
                onClick={handleQuickDemoAdmin}
                className="rounded-xl border border-amber-200 bg-amber-50 py-2.5 text-xs font-bold text-amber-700 hover:bg-amber-100 transition-colors shadow-sm"
              >
                Demo Administrator
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="rounded-3xl border border-surface-border bg-white p-7 sm:p-8 space-y-4.5 shadow-card">
          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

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

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-text-primary">Password</label>
              <Link href="/forgot-password" className="text-[11px] text-brand hover:underline font-bold">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full rounded-2xl border border-surface-border bg-surface-secondary pl-10 pr-10 py-2.5 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm font-medium"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-brand py-3 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
          >
            {isLoading ? 'Signing In...' : 'Sign In to Account'}
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-xs text-text-secondary pt-2">
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-bold text-brand hover:underline">
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
