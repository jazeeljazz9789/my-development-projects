'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Clock, MessageSquare, ArrowLeft, CheckCircle2, Send, ShieldCheck, Sparkles, AlertCircle } from 'lucide-react';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [referenceId, setReferenceId] = useState('');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Unable to send your message right now. Please try again.');
      }

      setReferenceId(data.referenceId || '');
      setSubmitted(true);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Network error. Please verify your connection and retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen py-12 sm:py-16 bg-background">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Back Link */}
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-brand mb-8 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Support Channels & Information */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft border border-brand/20 px-3 py-1 text-[11px] font-bold text-brand uppercase tracking-wider">
                <Sparkles className="h-3 w-3" /> Client Support
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-text-primary mt-3 uppercase tracking-tight">
                CONTACT & NUTRITION SUPPORT
              </h1>
              <p className="mt-2.5 text-xs sm:text-sm text-text-secondary leading-relaxed font-medium">
                Have questions about accessing your purchased PDF blueprint, coupon codes, or need technical help? Our customer desk is here to assist.
              </p>
            </div>

            {/* Support Info Cards */}
            <div className="space-y-3.5">
              <div className="flex items-start gap-4 rounded-2xl border border-surface-border bg-white p-5 shadow-sm hover:border-brand/30 transition-colors">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft border border-brand/20 text-brand flex-shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">Email Desk</h4>
                  <a
                    href="mailto:support@nutritionplans.fit"
                    className="text-xs font-bold text-brand hover:underline block mt-0.5 break-all"
                  >
                    support@nutritionplans.fit
                  </a>
                  <p className="text-[11px] text-text-secondary mt-0.5">Direct line to our support specialists</p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-surface-border bg-white p-5 shadow-sm hover:border-brand/30 transition-colors">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft border border-brand/20 text-brand flex-shrink-0">
                  <Clock className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">Response Window</h4>
                  <p className="text-xs font-bold text-text-primary mt-0.5">Within 4–12 Hours</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">Mon – Sat (9:00 AM – 7:00 PM IST)</p>
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-2xl border border-surface-border bg-white p-5 shadow-sm hover:border-brand/30 transition-colors">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft border border-brand/20 text-brand flex-shrink-0">
                  <MessageSquare className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-text-primary">Digital Blueprint Access</h4>
                  <p className="text-xs font-bold text-text-primary mt-0.5">Instant 24/7 Automated</p>
                  <p className="text-[11px] text-text-secondary mt-0.5">Immediate download link post-payment</p>
                </div>
              </div>
            </div>

            {/* Quick Customer Dashboard Callout */}
            <div className="rounded-2xl border border-brand/20 bg-brand-soft/40 p-4 sm:p-5 flex items-center gap-3.5">
              <ShieldCheck className="h-5 w-5 text-brand flex-shrink-0" />
              <p className="text-xs text-text-secondary font-medium">
                Already purchased? You can view and redownload your diet plans anytime inside your{' '}
                <Link href="/dashboard" className="font-bold text-brand hover:underline">
                  Customer Dashboard
                </Link>
                .
              </p>
            </div>
          </div>

          {/* Right Column: Contact Message Form */}
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-10 shadow-card">
              <div className="mb-6 border-b border-surface-border pb-5">
                <h2 className="text-lg font-black text-text-primary uppercase tracking-tight">
                  Send Us a Message
                </h2>
                <p className="text-xs text-text-secondary mt-1">
                  Leave your details and enquiry below. We will review and reply to your email promptly.
                </p>
              </div>

              {submitted ? (
                <div className="rounded-2xl border border-brand/20 bg-brand-soft/40 p-8 text-center space-y-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white mx-auto shadow-brand">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-text-primary">Message Dispatched Successfully!</h3>
                    <p className="text-xs text-text-secondary max-w-sm mx-auto mt-1.5 leading-relaxed">
                      Thank you for reaching out. A client support specialist will follow up at{' '}
                      <strong className="text-text-primary font-bold">{form.email}</strong> shortly.
                    </p>
                    {referenceId && (
                      <p className="text-[11px] font-mono font-bold text-brand mt-2">
                        Ticket Reference: {referenceId}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setReferenceId('');
                      setForm({ name: '', email: '', subject: '', message: '' });
                    }}
                    className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-white px-5 py-2.5 text-xs font-bold text-text-primary hover:bg-surface-secondary shadow-sm transition-all"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs font-medium">
                  {errorMessage && (
                    <div className="flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700 font-semibold">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      <span>{errorMessage}</span>
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-text-primary mb-1.5">
                        Your Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="e.g. Arjun Verma"
                        className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 px-4 py-3 text-xs text-text-primary placeholder:text-text-muted focus:border-brand focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand shadow-sm transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-text-primary mb-1.5">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="e.g. athlete@example.com"
                        className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 px-4 py-3 text-xs text-text-primary placeholder:text-text-muted focus:border-brand focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand shadow-sm transition-all"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">
                      Subject <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="e.g. Question regarding South Indian Weight Loss plan"
                      className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 px-4 py-3 text-xs text-text-primary placeholder:text-text-muted focus:border-brand focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand shadow-sm transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-text-primary mb-1.5">
                      Your Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Please describe how we can assist you..."
                      className="w-full rounded-xl border border-surface-border bg-surface-secondary/50 p-4 text-xs text-text-primary placeholder:text-text-muted focus:border-brand focus:bg-white focus:outline-none focus:ring-1 focus:ring-brand shadow-sm transition-all resize-none"
                    />
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-8 py-3.5 text-xs font-bold text-white hover:bg-brand-hover disabled:opacity-50 shadow-brand transition-all"
                    >
                      {isSubmitting ? 'Sending...' : 'Send Message'} <Send className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[11px] text-text-muted text-center sm:text-right">
                      We respect your privacy. No spam guaranteed.
                    </span>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
