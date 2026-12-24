'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/store/authContext';
import { authRegisterSchema } from '@/lib/security/validation';
import { Zap, Lock, Mail, User, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const parsed = authRegisterSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please fill in all required fields.');
      return;
    }

    try {
      await register(parsed.data.name, parsed.data.email, parsed.data.password);
      router.push('/dashboard');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    }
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
          <h2 className="text-2xl font-black text-text-primary">CREATE YOUR ACCOUNT</h2>
          <p className="mt-1 text-xs text-text-secondary">
            Sign up to access and redownload your purchased diet blueprints anytime.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-3xl border border-surface-border bg-white p-7 sm:p-8 space-y-4.5 shadow-card">
          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-medium">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Rahul Sharma"
                className="w-full rounded-2xl border border-surface-border bg-surface-secondary pl-10 pr-4 py-2.5 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand font-medium shadow-sm"
              />
            </div>
          </div>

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
            <label className="block text-xs font-bold text-text-primary mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full rounded-2xl border border-surface-border bg-surface-secondary pl-10 pr-4 py-2.5 text-xs text-text-primary placeholder-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-brand py-3 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
          >
            {isLoading ? 'Creating Account...' : 'Complete Registration'}
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-xs text-text-secondary pt-2">
            Already registered?{' '}
            <Link href="/login" className="font-bold text-brand hover:underline">
              Sign In
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
