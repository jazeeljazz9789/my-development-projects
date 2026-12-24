'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  getAllCategories
} from '@/lib/services/productService';
import { BeforeAfterCard, TransformationItem } from '@/components/home/BeforeAfterCard';
import {
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Download,
  Award,
  FileText,
  ChevronDown,
  ChevronUp,
  Star,
  Sparkles
} from 'lucide-react';

export default function HomePage() {
  const categories = getAllCategories();

  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Are these diet plans personalized or custom generated?',
      a: 'No. We sell pre-created, standardized, professionally reviewed nutrition blueprints created in advance by certified sports nutritionists. You purchase and download existing battle-tested digital products designed for specific goals (weight loss, weight gain, recomp, or Ramadan) without waiting for automated or AI generation.',
    },
    {
      q: 'How do I receive my diet plan after payment?',
      a: 'Instantly! Immediately after completing your payment via Razorpay, the PDF is unlocked on your order confirmation page and permanently saved in your Customer Dashboard. You can download and save the PDF on your phone, tablet, or laptop.',
    },
    {
      q: 'Are the meals suitable for Indian kitchens and budgets?',
      a: 'Yes. We specifically created plans for Indian pantries, budget-friendly student lifestyles, vegetarian lifters, and traditional South Indian cooking, alongside high-protein non-vegetarian options. No difficult-to-find ingredients or expensive imported foods required.',
    },
    {
      q: 'Can I download the plan on multiple devices?',
      a: 'Absolutely. Your purchase is tied to your account. Simply log in from any phone, laptop, or desktop at any time to access your Customer Dashboard and re-download your high-resolution PDF blueprints.',
    },
    {
      q: 'What if I have medical conditions or severe food allergies?',
      a: 'All plans include full ingredient lists, macronutrient targets, and food allergy disclosures. However, our digital plans are educational nutrition protocols and not medical treatments. If you have kidney disease, insulin-dependent diabetes, cardiovascular issues, or chronic gastrointestinal disorders, consult your primary care doctor before starting.',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* ================= 1. HERO SECTION ================= */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 border-b border-surface-border">
        {/* Soft Background Accent */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[400px] w-[600px] rounded-full bg-brand-soft/70 blur-[100px] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-4 py-1.5 mb-8 animate-in fade-in slide-in-from-top-2 duration-300">
            <span className="flex h-2 w-2 rounded-full bg-brand animate-ping" />
            <span className="text-xs font-bold uppercase tracking-wider text-brand">
              Professional Digital Nutrition Storefront
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-text-primary uppercase max-w-5xl mx-auto leading-[1.08]">
            BUILD YOUR BODY. <br />
            <span className="text-brand">FUEL YOUR GOALS.</span>
          </h1>

          {/* Supporting Text */}
          <p className="mt-6 text-base sm:text-xl text-text-secondary max-w-3xl mx-auto leading-relaxed">
            Science-informed nutrition plans designed to help you achieve your fitness goals with practical, affordable and sustainable meals.
          </p>

          {/* CTA Buttons */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/plans"
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-xl bg-brand px-8 py-4 text-sm font-extrabold text-white shadow-brand hover:bg-brand-hover hover:scale-105 transition-all"
            >
              Explore Diet Plans
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/recommendation"
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-brand/20 bg-brand-soft px-8 py-4 text-sm font-bold text-brand hover:border-brand hover:bg-brand hover:text-white shadow-sm transition-all"
            >
              <Sparkles className="h-4 w-4 text-brand" />
              Find My Plan
            </Link>

            <Link
              href="#how-it-works"
              className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-surface-border bg-white px-8 py-4 text-sm font-bold text-text-primary hover:border-brand hover:text-brand shadow-sm transition-all"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* ================= 2. FEATURED CATEGORIES ================= */}
      <section className="py-20 lg:py-28 bg-white border-b border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
                Targeted Protocols
              </span>
              <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
                FOUR CORE NUTRITION DISCIPLINES
              </h2>
            </div>
            <p className="text-sm text-text-secondary max-w-md mt-2 md:mt-0 font-medium">
              Select your primary physiological goal to discover pre-calibrated nutritional roadmaps.
            </p>
          </div>

          {/* 4 Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-card-hover"
              >
                <div className="relative h-48 w-full overflow-hidden bg-surface-secondary">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                  <span className="absolute bottom-3 left-4 rounded-full bg-white/95 backdrop-blur-md px-3 py-0.5 text-[11px] font-bold text-brand shadow-sm">
                    {cat.itemCount || 5} Plans Available
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="text-lg font-black text-text-primary group-hover:text-brand transition-colors">
                      {cat.name}
                    </h3>
                    <p className="mt-2 text-xs text-text-secondary leading-relaxed line-clamp-3">
                      {cat.description}
                    </p>
                  </div>

                  <Link
                    href={`/category/${cat.slug}`}
                    className="mt-6 flex items-center justify-between rounded-xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-xs font-bold text-text-primary group-hover:border-brand group-hover:text-brand group-hover:bg-white transition-all"
                  >
                    <span>Explore Plans</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= NEW SECTION: SMART DIET PLAN RECOMMENDATION ================= */}
      <section className="relative overflow-hidden py-20 lg:py-28 bg-gradient-to-b from-white via-surface-secondary/40 to-background border-b border-surface-border">
        {/* Soft Background Accent Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[350px] w-[550px] rounded-full bg-brand-soft/80 blur-[90px] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-brand/20 bg-white p-8 sm:p-14 shadow-card-hover relative overflow-hidden">
            {/* Ambient Background Accent Pill */}
            <div className="absolute top-0 right-0 h-64 w-64 bg-brand-soft/40 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16" />

            <div className="relative max-w-3xl mx-auto text-center">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-4 py-1.5 mb-6">
                <Sparkles className="h-4 w-4 text-brand" />
                <span className="text-xs font-bold uppercase tracking-wider text-brand">
                  Verified Nutrition Matching Engine
                </span>
              </div>

              {/* Exact Required Title */}
              <h2 className="text-3xl sm:text-5xl font-black text-text-primary uppercase tracking-tight leading-tight">
                YOUR BODY. YOUR GOAL. <br />
                <span className="text-brand">YOUR PLAN.</span>
              </h2>

              {/* Exact Required Subtitle */}
              <p className="mt-4 text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl mx-auto">
                Tell us about your fitness goals and discover nutrition plans that match your preferences.
              </p>

              {/* Features / Steps Trio Preview */}
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                <div className="rounded-2xl border border-surface-border bg-surface-secondary/50 p-4">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="h-6 w-6 rounded-lg bg-brand text-white flex items-center justify-center text-xs font-bold">1</span>
                    <h3 className="text-xs font-bold uppercase text-text-primary">Body Metrics</h3>
                  </div>
                  <p className="text-[11px] text-text-secondary leading-relaxed">
                    Enter your current weight, target weight, height, and age to establish nutritional thresholds.
                  </p>
                </div>

                <div className="rounded-2xl border border-surface-border bg-surface-secondary/50 p-4">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="h-6 w-6 rounded-lg bg-brand text-white flex items-center justify-center text-xs font-bold">2</span>
                    <h3 className="text-xs font-bold uppercase text-text-primary">Diet & Routine</h3>
                  </div>
                  <p className="text-[11px] text-text-secondary leading-relaxed">
                    Select your goal (Loss, Gain, Recomp, Maintenance) and food preference (Veg, Non-Veg, Eggetarian).
                  </p>
                </div>

                <div className="rounded-2xl border border-surface-border bg-surface-secondary/50 p-4">
                  <div className="flex items-center gap-2.5 mb-1.5">
                    <span className="h-6 w-6 rounded-lg bg-brand text-white flex items-center justify-center text-xs font-bold">3</span>
                    <h3 className="text-xs font-bold uppercase text-text-primary">Verified Match</h3>
                  </div>
                  <p className="text-[11px] text-text-secondary leading-relaxed">
                    Instantly view pre-created blueprints uploaded by platform nutritionists matching your profile.
                  </p>
                </div>
              </div>

              {/* Exact Required Prominent Button */}
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link
                  href="/recommendation"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-brand px-10 py-4 text-sm font-extrabold text-white shadow-brand hover:bg-brand-hover hover:scale-105 transition-all uppercase tracking-wide"
                >
                  <Sparkles className="h-4 w-4" />
                  FIND MY DIET PLAN
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <p className="text-[11px] text-text-muted mt-4">
                Strict adherence to verified nutritionist-created blueprints. No automated AI hallucinations.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 4. WHY CHOOSE OUR PLANS? ================= */}
      <section className="py-20 lg:py-28 bg-white border-y border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              The Evidence-Based Edge
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              WHY THOUSANDS TRUST OUR BLUEPRINTS
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Unlike generic AI prompts or crash starvation diets, our plans are grounded in exercise science, metabolic adaptation, and real food logistics.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="rounded-2xl border border-surface-border bg-white p-7 shadow-card transition-all hover:border-brand/40 hover:shadow-card-hover">
              <div className="h-12 w-12 rounded-2xl bg-brand-soft flex items-center justify-center text-brand mb-5">
                <Award className="h-6 w-6" />
              </div>
              <h3 className="text-base font-extrabold text-text-primary">Professionally Reviewed</h3>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Every calorie target and macronutrient ratio is calibrated by certified sports nutritionists. No crash starvation or unproven fads.
              </p>
            </div>

            <div className="rounded-2xl border border-surface-border bg-white p-7 shadow-card transition-all hover:border-brand/40 hover:shadow-card-hover">
              <div className="h-12 w-12 rounded-2xl bg-brand-soft flex items-center justify-center text-brand mb-5">
                <FileText className="h-6 w-6" />
              </div>
              <h3 className="text-base font-extrabold text-text-primary">Realistic & Affordable Meals</h3>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Featuring everyday local staples like oats, paneer, eggs, chicken, lentils, and seasonal vegetables. No expensive imported superfoods.
              </p>
            </div>

            <div className="rounded-2xl border border-surface-border bg-white p-7 shadow-card transition-all hover:border-brand/40 hover:shadow-card-hover">
              <div className="h-12 w-12 rounded-2xl bg-brand-soft flex items-center justify-center text-brand mb-5">
                <Download className="h-6 w-6" />
              </div>
              <h3 className="text-base font-extrabold text-text-primary">Instant Lifetime Ownership</h3>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                No monthly recurring subscriptions. Pay once, download your high-resolution PDF immediately, and keep it on all your devices forever.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 5. HOW IT WORKS ================= */}
      <section id="how-it-works" className="py-20 lg:py-28 bg-background scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Simple 3-Step Process
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              HOW DIGITAL PURCHASES WORK
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Browse pre-created plans, complete instant checkout, and start your nutrition journey immediately.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="rounded-2xl border border-surface-border bg-white p-7 text-center shadow-card">
              <div className="h-12 w-12 mx-auto rounded-2xl bg-brand text-white font-black text-lg flex items-center justify-center mb-5 shadow-brand">
                1
              </div>
              <h3 className="text-base font-extrabold text-text-primary">Select Your Diet Plan</h3>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Browse by goal, duration (7-day to 60-day), food preference (Veg / Non-Veg), or Ramadan nutrition. Preview sample day macros for free.
              </p>
            </div>

            {/* Step 2 */}
            <div className="rounded-2xl border border-surface-border bg-white p-7 text-center shadow-card">
              <div className="h-12 w-12 mx-auto rounded-2xl bg-brand text-white font-black text-lg flex items-center justify-center mb-5 shadow-brand">
                2
              </div>
              <h3 className="text-base font-extrabold text-text-primary">Complete Secure Checkout</h3>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Check out safely via Razorpay UPI, Cards, or Net Banking. Server-side payment verification ensures immediate order confirmation.
              </p>
            </div>

            {/* Step 3 */}
            <div className="rounded-2xl border border-surface-border bg-white p-7 text-center shadow-card">
              <div className="h-12 w-12 mx-auto rounded-2xl bg-brand text-white font-black text-lg flex items-center justify-center mb-5 shadow-brand">
                3
              </div>
              <h3 className="text-base font-extrabold text-text-primary">Download & Follow Your Plan</h3>
              <p className="mt-2 text-xs text-text-secondary leading-relaxed">
                Instantly download your watermarked PDF guide. Print it, view it on your phone, and consult the included grocery lists.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SPOTLIGHT: PERSONAL TRAINING ================= */}
      <section className="py-16 bg-white border-b border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-surface-border bg-gradient-to-br from-surface-secondary/80 via-white to-brand-soft/40 p-8 sm:p-12 shadow-card flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl text-left space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3 py-1 text-xs font-bold text-brand">
                <span className="h-2 w-2 rounded-full bg-brand animate-ping" />
                NEW FEATURE • 1-ON-1 COACHING
              </div>
              <h2 className="text-2xl sm:text-4xl font-black text-text-primary uppercase leading-tight">
                LOOKING FOR CUSTOM 1-ON-1 GUIDANCE?
              </h2>
              <p className="text-sm text-text-secondary leading-relaxed">
                Work directly with our credentialed strength & conditioning specialists. Weekly biomechanical video reviews, custom periodized workouts, and daily direct WhatsApp accountability.
              </p>
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/training"
                  className="inline-flex items-center gap-2 rounded-2xl bg-brand px-7 py-3.5 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all uppercase tracking-wider"
                >
                  Explore Personal Training
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/training#packages"
                  className="inline-flex items-center gap-2 rounded-2xl border border-surface-border bg-white px-6 py-3.5 text-xs font-bold text-text-primary hover:border-brand hover:text-brand shadow-sm transition-all"
                >
                  View Monthly & 3-Month Packages
                </Link>
              </div>
            </div>

            <div className="w-full lg:w-96 flex-shrink-0">
              <div className="relative overflow-hidden rounded-2xl border border-surface-border bg-white p-3 shadow-elevated">
                <div className="aspect-[4/3] rounded-xl overflow-hidden relative">
                  <img
                    src="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=600&auto=format&fit=crop"
                    alt="1-on-1 Personal Training Coaching"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute bottom-3 left-3 right-3 p-3 rounded-xl bg-white/95 backdrop-blur-md border border-white/50 text-left text-xs">
                    <p className="font-bold text-text-primary">CSCS & ACE Certified Coaches</p>
                    <p className="text-[10px] text-text-secondary">Weekly video audits & customized programming</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 6. REAL CLIENT TRANSFORMATIONS ================= */}
      <section className="py-20 lg:py-28 bg-[#F6F7F9] border-t border-surface-border">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#17191C]">
              Client transformations.
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-[#68717D] font-medium">
              Drag the handle to compare before and after.
            </p>
          </div>

          {/* 4-Card Interactive Before / After Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(
              [
                {
                  id: 'tr-1',
                  image: '/transformations/transformation-1.jpeg',
                  clientLabel: 'Client 1',
                  duration: '12 Weeks',
                  widthPercent: 204,
                  objectPosition: 'center top',
                  beforeTranslateX: '-0.8%',
                  afterTranslateX: '-50.2%',
                },
                {
                  id: 'tr-2',
                  image: '/transformations/transformation-2.jpeg',
                  clientLabel: 'Client 2',
                  duration: '16 Weeks',
                  widthPercent: 204,
                  objectPosition: 'center top',
                  beforeTranslateX: '-0.8%',
                  afterTranslateX: '-50.2%',
                },
                {
                  id: 'tr-3',
                  image: '/transformations/transformation-3.jpeg',
                  clientLabel: 'Client 3',
                  duration: '10 Weeks',
                  widthPercent: 200,
                  objectPosition: 'center 27%',
                  beforeTranslateX: '0%',
                  afterTranslateX: '-50%',
                },
                {
                  id: 'tr-4',
                  image: '/transformations/transformation-4.jpeg',
                  clientLabel: 'Client 4',
                  duration: '14 Weeks',
                  isQuadGrid: true,
                  widthPercent: 206,
                  objectPosition: 'center top',
                  beforeTranslateX: '-1.2%',
                  afterTranslateX: '-50.2%',
                },
              ] satisfies TransformationItem[]
            ).map((item) => (
              <BeforeAfterCard key={item.id} item={item} />
            ))}
          </div>

          {/* Centered Dark Pill CTA */}
          <div className="mt-10 text-center">
            <Link
              href="/recommendation"
              className="inline-flex items-center justify-center rounded-full bg-[#1C1E22] px-7 py-3 text-xs font-semibold text-white hover:bg-[#2B323D] shadow-sm transition-all"
            >
              Start your transformation
            </Link>
          </div>
        </div>
      </section>

      {/* ================= 7. VERIFIED CUSTOMER REVIEWS ================= */}
      <section className="py-20 lg:py-28 bg-background border-y border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Verified Buyer Ratings
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              WHAT OUR CUSTOMERS SAY
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Authentic feedback and review scores from verified customers who purchased and downloaded our digital blueprints.
            </p>

            {/* Aggregate Score Bar */}
            <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-surface-border bg-white px-5 py-2.5 shadow-sm">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber-500" />
                ))}
              </div>
              <span className="text-xs font-black text-text-primary">4.9 / 5.0 Rating</span>
              <span className="text-xs text-text-muted hidden sm:inline">•</span>
              <span className="text-xs font-medium text-text-secondary">500+ Verified Buyers</span>
              <span className="text-xs text-text-muted hidden sm:inline">•</span>
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> 100% Verified Purchases
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="rounded-2xl border border-surface-border bg-white p-7 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-500" />
                    ))}
                  </div>
                  <span className="text-[10px] text-text-muted font-mono font-bold">Feb 2025</span>
                </div>
                <h4 className="text-xs font-bold text-text-primary mb-2">“Seamless meal prep for long desk hours”</h4>
                <p className="text-xs text-text-secondary leading-relaxed italic">
                  &ldquo;The meal prep batching guide saves me 4 hours every weekend. The ingredient swaps mean I can eat normal Indian food with my family without calculating every grain on a kitchen scale.&rdquo;
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-text-primary">Vikram Mehta</h4>
                  <p className="text-[11px] font-semibold text-brand">30-Day Sustainable Weight Loss</p>
                </div>
                <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Verified
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-surface-border bg-white p-7 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-500" />
                    ))}
                  </div>
                  <span className="text-[10px] text-text-muted font-mono font-bold">Mar 2025</span>
                </div>
                <h4 className="text-xs font-bold text-text-primary mb-2">“Kept all strength during fasting month”</h4>
                <p className="text-xs text-text-secondary leading-relaxed italic">
                  &ldquo;Option B for post-Iftar workouts completely changed my Ramadan. For the first time in 5 years, I didn’t lose muscle or feel dizzy during heavy training. Immediate PDF download was seamless.&rdquo;
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-text-primary">Tariq Al-Mansoor</h4>
                  <p className="text-[11px] font-semibold text-brand">Ramadan Gym Nutrition Plan</p>
                </div>
                <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Verified
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-surface-border bg-white p-7 shadow-card flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-500" />
                    ))}
                  </div>
                  <span className="text-[10px] text-text-muted font-mono font-bold">Jan 2025</span>
                </div>
                <h4 className="text-xs font-bold text-text-primary mb-2">“South Indian food with real high protein”</h4>
                <p className="text-xs text-text-secondary leading-relaxed italic">
                  &ldquo;Having dosas, idlis, and sambar with calculated macro ratios made consistency effortless. Lost 4.8 kg without giving up traditional food. The grocery list is super practical.&rdquo;
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-text-primary">Ananya Sharma</h4>
                  <p className="text-[11px] font-semibold text-brand">South Indian Weight Loss Plan</p>
                </div>
                <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Verified
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 7. FAQS ================= */}
      <section className="py-20 lg:py-28 bg-background">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Got Questions?
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              FREQUENTLY ASKED QUESTIONS
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-surface-border bg-white overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                  className="flex w-full items-center justify-between p-5 text-left text-sm font-bold text-text-primary hover:text-brand"
                >
                  <span>{faq.q}</span>
                  {activeFaq === idx ? (
                    <ChevronUp className="h-4 w-4 text-brand flex-shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-text-muted flex-shrink-0" />
                  )}
                </button>
                {activeFaq === idx && (
                  <div className="px-5 pb-5 text-xs text-text-secondary leading-relaxed border-t border-surface-border pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
