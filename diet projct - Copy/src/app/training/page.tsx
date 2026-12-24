'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { 
  getAllTrainers, 
  getAllTrainingPackages, 
  getAllTrainingCategories 
} from '@/lib/services/trainingService';
import { Trainer, TrainingPackage, TrainingCategory } from '@/types';
import { BookingModal } from '@/components/training/BookingModal';
import { formatINR } from '@/lib/utils';
import {
  Dumbbell,
  ArrowRight,
  CheckCircle2,
  Star,
  ShieldCheck,
  Award,
  Video,
  MessageSquare,
  TrendingUp,
  Zap,
  Calendar,
  Users,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Flame,
  Check
} from 'lucide-react';

export default function PersonalTrainingPage() {
  const trainers = getAllTrainers();
  const packages = getAllTrainingPackages();
  const categories = getAllTrainingCategories();

  // Booking Modal States
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<string | undefined>(packages[1]?.id);
  const [selectedTrainerId, setSelectedTrainerId] = useState<string | undefined>(undefined);

  // Active Category Filter/Highlight
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>(categories[0].slug);

  // FAQ Accordion State
  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const handleOpenBooking = (packageId?: string, trainerId?: string) => {
    setSelectedPackageId(packageId || packages[1]?.id);
    setSelectedTrainerId(trainerId);
    setIsBookingOpen(true);
  };

  const trainingFaqs = [
    {
      q: 'How does 1-on-1 online personal training actually work?',
      a: 'After you submit your consultation request, your assigned coach conducts an in-depth video intake to evaluate your training history, joint mechanics, work schedule, and nutritional baseline. You receive an individualized periodized routine updated weekly through your private coaching portal, submit workout videos for form audits, and maintain direct WhatsApp communication with your coach for daily adjustments.',
    },
    {
      q: 'Do I need a commercial gym membership, or can I train at home?',
      a: 'We design completely customized programs for both setups. Whether you have access to a fully equipped commercial bodybuilding gym, a powerlifting barbell garage, or just a pair of adjustable dumbbells and resistance bands at home, your coach adapts exercise selection and progressive overload directly to your equipment.',
    },
    {
      q: 'How is Personal Training different from the pre-created Diet Plans?',
      a: 'Our digital diet plans are standardized, pre-created digital PDF blueprints that you purchase and execute independently. In contrast, Personal Training is high-touch, 1-on-1 human coaching: an elite sports scientist designs your custom workouts, conducts weekly video check-in reviews, analyzes your lift technique, and dynamically fine-tunes your calories, macros, and workout volume every single week.',
    },
    {
      q: 'What happens during weekly video check-ins and form critiques?',
      a: 'Every week, you submit your weight trend, bio-feedback scores (sleep, stress, recovery, hunger), and video clips of your primary compound lifts. Your coach records a detailed video analysis with frame-by-frame cues to correct sticking points, prevent injuries, and adjust the upcoming week’s working weights and set volume.',
    },
    {
      q: 'Can I pause my coaching package if I get sick or travel?',
      a: 'Yes. In the 3-Month package you can pause for up to 2 weeks, and in the 6-Month package for up to 4 weeks with advance notice. If you travel for business or vacation, your coach will also write you a hotel or bodyweight maintenance routine so you do not lose momentum.',
    },
  ];

  const testimonials = [
    {
      name: 'Rishi Kapoor',
      role: 'Software Architect, Bengaluru',
      metrics: 'Lost 11.5 kg fat • Added 35 kg to Squat',
      coach: 'Coach Habeeb Rahman',
      comment: 'As someone sitting at a desk 10 hours a day, having Coach Habeeb review my squat and deadlift videos every Sunday transformed my posture and strength. Dropped from 26% to 15% body fat in 4 months without feeling starved.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    },
    {
      name: 'Sneha Patel',
      role: 'Product Designer, Mumbai',
      metrics: 'Recomposed Body • -8 cm off Waist',
      coach: 'Coach Habeeb Rahman',
      comment: 'Coach Habeeb completely shifted my relationship with food and lifting heavy. I used to do 45 minutes of cardio and barely eat. Now I eat calibrated calories, lift 4 days a week, and have visible abs for the first time in my life.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    },
    {
      name: 'Karthik Raman',
      role: 'Investment Analyst, Hyderabad',
      metrics: '+6.2 kg Lean Muscle • Pain-Free Lower Back',
      coach: 'Coach Habeeb Rahman',
      comment: 'I had avoided deadlifting for 3 years because of a lower back spasm. Coach Habeeb rebuilt my hip mobility step-by-step. I am now pain-free and pulling 140 kg with textbook form. Worth every single rupee.',
      rating: 5,
      image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
    },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* ================= 1. HERO SECTION ================= */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 border-b border-surface-border">
        {/* Soft Background Glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[450px] w-[650px] rounded-full bg-brand-soft/70 blur-[120px] pointer-events-none" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 text-left space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-4 py-1.5 shadow-sm">
                <span className="flex h-2 w-2 rounded-full bg-brand animate-ping" />
                <span className="text-xs font-bold uppercase tracking-wider text-brand">
                  1-on-1 Elite Coaching & Transformation
                </span>
              </div>

              {/* Motivational Headline */}
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-text-primary uppercase leading-[1.08]">
                YOUR GOALS. <br />
                OUR GUIDANCE. <br />
                <span className="text-brand">YOUR TRANSFORMATION.</span>
              </h1>

              {/* Supporting Copy */}
              <p className="text-base sm:text-lg text-text-secondary leading-relaxed max-w-2xl">
                Step beyond standardized routines. Partner directly with credentialed sports scientists and master strength coaches for weekly biomechanical audits, adaptive periodization, and daily WhatsApp accountability.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                <a
                  href="#packages"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand px-8 py-4 text-sm font-bold text-white shadow-brand hover:bg-brand-hover transition-all"
                >
                  Explore Coaching Packages
                  <ArrowRight className="h-4 w-4" />
                </a>
                <button
                  onClick={() => handleOpenBooking()}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-surface-border bg-white px-8 py-4 text-sm font-bold text-text-primary hover:border-brand hover:text-brand shadow-sm transition-all"
                >
                  <Calendar className="h-4 w-4" />
                  Book Free Consultation
                </button>
              </div>

              {/* Social Proof Stats */}
              <div className="pt-6 border-t border-surface-border grid grid-cols-3 gap-6 text-left">
                <div>
                  <span className="text-2xl sm:text-3xl font-black text-brand">98%</span>
                  <span className="block text-xs text-text-secondary font-medium mt-0.5">
                    Goal Achievement Rate
                  </span>
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-black text-text-primary">1-on-1</span>
                  <span className="block text-xs text-text-secondary font-medium mt-0.5">
                    Direct Coach Access
                  </span>
                </div>
                <div>
                  <span className="text-2xl sm:text-3xl font-black text-text-primary">100%</span>
                  <span className="block text-xs text-text-secondary font-medium mt-0.5">
                    Individualized Plan
                  </span>
                </div>
              </div>
            </div>

            {/* Right Hero Imagery Grid */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="relative overflow-hidden rounded-3xl border border-surface-border bg-white p-3 shadow-elevated">
                  <div className="aspect-[4/5] rounded-2xl overflow-hidden relative">
                    <img
                      src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000&auto=format&fit=crop"
                      alt="Professional Fitness Personal Trainer Coaching"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                    
                    {/* Floating Overlay Badge */}
                    <div className="absolute bottom-6 left-6 right-6 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-white/40 shadow-lg text-left">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-brand text-white flex items-center justify-center font-bold">
                          <Dumbbell className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs font-black text-text-primary uppercase tracking-wide">
                            Evidence-Based Coaching
                          </p>
                          <p className="text-[11px] text-text-secondary">
                            Weekly Video Audits • Daily Nutrition Sync
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Top Badge */}
                <div className="absolute -top-4 -right-4 hidden sm:flex items-center gap-2 rounded-2xl bg-white border border-surface-border px-4 py-2.5 shadow-card">
                  <Award className="h-5 w-5 text-brand" />
                  <span className="text-xs font-black text-text-primary">CSCS & ACE Certified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. COACHING PILLARS INTRODUCTION ================= */}
      <section className="py-20 lg:py-28 bg-white border-b border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              The 1-on-1 Coaching Advantage
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              WHY 1-ON-1 GUIDANCE BEATS GENERIC APPS
            </h2>
            <p className="mt-3 text-sm text-text-secondary leading-relaxed">
              Standardized plans give you a blueprint. A dedicated personal coach provides the daily feedback, biomechanical correction, and psychological accountability required to break through genetic plateaus.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Video,
                title: 'Biomechanical Form Audits',
                desc: 'Upload videos of your heavy squats, presses, and pulls. Your coach provides frame-by-frame technique breakdown to protect joints and unlock power.',
              },
              {
                icon: TrendingUp,
                title: 'Autoregulated Periodization',
                desc: 'Feeling run-down or high on work stress? We adapt your volume landmarks, introduce deload weeks, or ramp up volume to prevent burnout and overtraining.',
              },
              {
                icon: MessageSquare,
                title: 'Direct WhatsApp Access',
                desc: 'Got a question about a restaurant meal, an unfamiliar gym machine, or pre-workout fatigue? Message your coach directly anytime for real-time answers.',
              },
              {
                icon: Zap,
                title: 'Nutritional Periodization',
                desc: 'Nutrition dynamically matches your training phase. We cycle higher carbs on heavy compound training days and calibrate caloric deficits to preserve muscle.',
              },
            ].map((pillar, i) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={i}
                  className="rounded-3xl border border-surface-border bg-background p-7 hover:border-brand/40 transition-all shadow-sm text-left flex flex-col justify-between"
                >
                  <div>
                    <div className="h-12 w-12 rounded-2xl bg-brand-soft border border-brand/20 flex items-center justify-center text-brand mb-5 shadow-sm">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="text-base font-bold text-text-primary mb-2">{pillar.title}</h3>
                    <p className="text-xs text-text-secondary leading-relaxed">{pillar.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 3. TRAINING CATEGORIES ================= */}
      <section id="categories" className="py-20 lg:py-28 bg-background border-b border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Coaching Disciplines
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              SPECIALIZED TRAINING CATEGORIES
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Whatever your physiological target, our certified coaches tailor your weekly split, volume, and recovery to your exact goal.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-surface-border bg-white shadow-card hover:border-brand/40 hover:shadow-card-hover transition-all duration-300"
              >
                {/* Image */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-secondary">
                  <img
                    src={cat.imageUrl}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="rounded-full bg-white/95 backdrop-blur-md border border-surface-border px-3 py-1 text-[11px] font-bold text-text-primary shadow-sm">
                      {cat.durationRecommendation}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-7 flex-1 flex flex-col justify-between text-left">
                  <div>
                    <h3 className="text-lg font-black text-text-primary uppercase tracking-tight">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed mt-2.5">
                      {cat.shortDescription}
                    </p>

                    {/* Focus Area Tags */}
                    <div className="mt-5 pt-4 border-t border-surface-border">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block mb-2">
                        Key Focus Pillars:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {cat.focusAreas.map((area, idx) => (
                          <span
                            key={idx}
                            className="rounded-lg bg-surface-secondary border border-surface-border px-2 py-0.5 text-[10px] font-semibold text-text-secondary"
                          >
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Booking CTA */}
                  <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between">
                    <button
                      onClick={() => handleOpenBooking(packages[1]?.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                    >
                      Book for This Goal
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[11px] font-bold text-text-secondary">1-on-1 Guidance</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 4. FEATURED TRAINER PROFILES ================= */}
      <section id="trainers" className="py-20 lg:py-28 bg-white border-b border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Elite Head Coach
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              MEET YOUR PERSONAL COACH
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Work 1-on-1 directly with Coach Habeeb Rahman, credentialed with international sports science and strength certifications, having mentored hundreds of real-world transformations.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            {trainers.map((trainer) => (
              <div
                key={trainer.id}
                className="rounded-3xl border border-surface-border bg-background p-6 sm:p-10 shadow-card flex flex-col sm:flex-row gap-8 text-left hover:border-brand/40 transition-all"
              >
                {/* Photo & Rating */}
                <div className="flex-shrink-0 flex flex-col items-center">
                  <img
                    src={trainer.photoUrl && !trainer.photoUrl.includes('unsplash.com') ? trainer.photoUrl : '/coach.jpeg'}
                    alt={trainer.name}
                    className="h-32 w-32 sm:h-36 sm:w-36 rounded-2xl object-cover border border-surface-border shadow-sm"
                  />
                  <div className="mt-3 flex items-center gap-1 text-amber-500 text-xs font-bold">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <span className="text-text-primary font-black">{trainer.rating}</span>
                    <span className="text-text-muted text-[11px]">({trainer.reviewCount})</span>
                  </div>
                  <span className="mt-1 text-[10px] font-semibold text-text-secondary">
                    {trainer.activeClientsCount} Active Clients
                  </span>
                </div>

                {/* Trainer Details */}
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-text-primary">{trainer.name}</h3>
                      <span className="rounded-full bg-brand-soft border border-brand/20 px-2 py-0.5 text-[10px] font-bold text-brand uppercase">
                        Verified Coach
                      </span>
                    </div>

                    <p className="text-xs font-bold text-brand mt-0.5">{trainer.title}</p>
                    <p className="text-[11px] text-text-secondary mt-1 font-medium">{trainer.experience}</p>

                    {/* Qualifications */}
                    <div className="mt-3 space-y-1">
                      {trainer.qualifications.map((q, idx) => (
                        <div key={idx} className="flex items-center gap-1.5 text-xs text-text-secondary font-medium">
                          <CheckCircle2 className="h-3 w-3 text-brand flex-shrink-0" />
                          <span>{q}</span>
                        </div>
                      ))}
                    </div>

                    <p className="text-xs text-text-secondary leading-relaxed mt-3.5 line-clamp-3">
                      {trainer.bio}
                    </p>

                    {/* Specialisations Tags */}
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {trainer.specialisations.map((spec, idx) => (
                        <span
                          key={idx}
                          className="rounded-lg bg-white border border-surface-border px-2 py-0.5 text-[10px] font-semibold text-text-secondary"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="mt-6 pt-4 border-t border-surface-border flex items-center justify-between">
                    <button
                      onClick={() => handleOpenBooking(undefined, trainer.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all"
                    >
                      Book with {trainer.name.split(' ')[0]}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-[11px] font-bold text-text-muted">Limited Spots</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 5. TRAINING PACKAGES & PRICING ================= */}
      <section id="packages" className="py-20 lg:py-28 bg-background border-b border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Coaching Tiers & Investment
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              CHOOSE YOUR COACHING HORIZON
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Flexible 1-month jumpstarts, transformative 3-month blocks, or comprehensive 6-month athletic masteries. All packages include direct WhatsApp coach access.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {packages.map((pkg) => {
              const isPopular = pkg.isPopular;
              return (
                <div
                  key={pkg.id}
                  className={`relative flex flex-col justify-between rounded-3xl p-8 text-left transition-all duration-300 ${
                    isPopular
                      ? 'border-2 border-brand bg-white shadow-elevated ring-1 ring-brand/20 -translate-y-2'
                      : 'border border-surface-border bg-white shadow-card hover:border-brand/40'
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                      <span className="rounded-full bg-brand px-4 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-brand flex items-center gap-1">
                        <Sparkles className="h-3 w-3" />
                        Most Popular • Recommended
                      </span>
                    </div>
                  )}

                  <div>
                    {/* Package Duration Badge */}
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-surface-secondary border border-surface-border px-3 py-1 text-xs font-bold text-text-primary">
                        {pkg.durationLabel}
                      </span>
                      {pkg.durationMonths === 3 && (
                        <span className="text-xs font-bold text-success">Save 15%</span>
                      )}
                      {pkg.durationMonths === 6 && (
                        <span className="text-xs font-bold text-success">Best Value • Save 25%</span>
                      )}
                    </div>

                    {/* Name & Short Desc */}
                    <h3 className="text-xl font-black text-text-primary mt-4 uppercase">
                      {pkg.name}
                    </h3>
                    <p className="text-xs text-text-secondary mt-2 leading-relaxed min-h-[36px]">
                      {pkg.shortDescription}
                    </p>

                    {/* Price Header */}
                    <div className="mt-6 pb-6 border-b border-surface-border">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl sm:text-4xl font-black text-brand">
                          {formatINR(pkg.price)}
                        </span>
                        <span className="text-xs text-text-secondary font-semibold">
                          / {pkg.durationMonths} {pkg.durationMonths === 1 ? 'Month' : 'Months'}
                        </span>
                      </div>
                      <span className="text-[11px] text-text-muted block mt-1">
                        No recurring hidden charges. Billed once.
                      </span>
                    </div>

                    {/* Services Included */}
                    <div className="mt-6 space-y-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-text-primary block">
                        What&apos;s Included:
                      </span>
                      {pkg.servicesIncluded.map((service, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs text-text-secondary font-medium">
                          <Check className="h-4 w-4 text-brand flex-shrink-0 mt-0.5" />
                          <span>{service}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Book CTA */}
                  <div className="mt-8 pt-6 border-t border-surface-border">
                    <button
                      onClick={() => handleOpenBooking(pkg.id)}
                      className={`w-full py-3.5 rounded-2xl text-xs font-bold tracking-wider uppercase transition-all shadow-sm flex items-center justify-center gap-2 ${
                        isPopular
                          ? 'bg-brand text-white shadow-brand hover:bg-brand-hover'
                          : 'border border-surface-border bg-white text-text-primary hover:border-brand hover:text-brand'
                      }`}
                    >
                      Book This Package
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 6. TESTIMONIALS ================= */}
      <section className="py-20 lg:py-28 bg-white border-b border-surface-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Real Transformations
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              PROVEN RESULTS UNDER EXPERT COACHING
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Read how busy working professionals, athletes, and beginners broke barriers under our personal coaching.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, idx) => (
              <div
                key={idx}
                className="rounded-3xl border border-surface-border bg-background p-7 text-left shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-500 mb-3">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-500" />
                    ))}
                  </div>

                  <span className="inline-block rounded-full bg-brand-soft border border-brand/20 px-3 py-1 text-[11px] font-black text-brand mb-3">
                    {t.metrics}
                  </span>

                  <p className="text-xs text-text-secondary leading-relaxed italic">
                    &ldquo;{t.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-surface-border flex items-center gap-3">
                  <img
                    src={t.image}
                    alt={t.name}
                    className="h-10 w-10 rounded-full object-cover border border-surface-border"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-text-primary">{t.name}</h4>
                    <p className="text-[10px] text-text-secondary">{t.role}</p>
                    <p className="text-[10px] font-semibold text-brand mt-0.5">{t.coach}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 7. FAQS ================= */}
      <section className="py-20 lg:py-28 bg-background border-b border-surface-border">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand">
              Clear Answers
            </span>
            <h2 className="text-2xl sm:text-4xl font-black text-text-primary mt-2">
              FREQUENTLY ASKED QUESTIONS
            </h2>
            <p className="mt-3 text-sm text-text-secondary">
              Everything you need to know about our personal coaching setup and onboarding process.
            </p>
          </div>

          <div className="space-y-4">
            {trainingFaqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-surface-border bg-white overflow-hidden shadow-sm transition-all"
                >
                  <button
                    onClick={() => setActiveFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between p-5 text-left text-sm font-bold text-text-primary hover:text-brand"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-brand flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-text-muted flex-shrink-0" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="border-t border-surface-border px-5 pb-5 pt-3 text-xs leading-relaxed text-text-secondary bg-surface-secondary/30">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 8. FINAL MOTIVATIONAL BANNER ================= */}
      <section className="py-16 bg-brand-soft border-b border-surface-border">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="rounded-full bg-white border border-brand/20 px-3.5 py-1 text-xs font-bold text-brand uppercase shadow-sm">
            Ready to Build Your Strongest Physique?
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-text-primary uppercase tracking-tight">
            STOP GUESSING. START PROGRESSING.
          </h2>
          <p className="text-sm text-text-secondary max-w-2xl mx-auto leading-relaxed">
            Schedule a free 20-minute consultation call with our head coaching team to discuss your current body composition and design your customized roadmap.
          </p>
          <div>
            <button
              onClick={() => handleOpenBooking()}
              className="inline-flex items-center gap-2 rounded-2xl bg-brand px-8 py-4 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all uppercase tracking-wider"
            >
              Book Coaching Consultation Now
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        initialPackageId={selectedPackageId}
        initialTrainerId={selectedTrainerId}
      />
    </div>
  );
}

