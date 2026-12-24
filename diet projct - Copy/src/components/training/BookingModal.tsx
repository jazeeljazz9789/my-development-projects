'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/store/authContext';
import { 
  getAllTrainers, 
  getAllTrainingPackages, 
  createBooking 
} from '@/lib/services/trainingService';
import { Trainer, TrainingPackage, TrainingBooking } from '@/types';
import { formatINR } from '@/lib/utils';
import { 
  X, 
  CheckCircle2, 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  Target, 
  Sparkles, 
  ArrowRight,
  ShieldCheck,
  Dumbbell
} from 'lucide-react';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPackageId?: string;
  initialTrainerId?: string;
  onBookingCreated?: (booking: TrainingBooking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  initialPackageId,
  initialTrainerId,
  onBookingCreated,
}) => {
  const { user } = useAuth();
  const trainers = useMemo(() => {
    void isOpen;
    return getAllTrainers();
  }, [isOpen]);
  const packages = useMemo(() => {
    void isOpen;
    return getAllTrainingPackages();
  }, [isOpen]);

  const [selectedPackageId, setSelectedPackageId] = useState(initialPackageId || packages[1]?.id || packages[0]?.id);
  const [selectedTrainerId, setSelectedTrainerId] = useState(initialTrainerId || trainers[0]?.id || '');

  // Form Fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('intermediate');
  const [preferredTimeSlot, setPreferredTimeSlot] = useState('Morning (7:00 AM – 10:00 AM)');
  const [preferredStartDate, setPreferredStartDate] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<TrainingBooking | null>(null);

  // Initialize defaults
  useEffect(() => {
    if (user) {
      setFullName(user.fullName || '');
      setEmail(user.email || '');
    }
    if (initialPackageId) setSelectedPackageId(initialPackageId);
    setSelectedTrainerId(initialTrainerId || trainers[0]?.id || '');

    // Default start date = 2 days from now
    const d = new Date();
    d.setDate(d.getDate() + 2);
    setPreferredStartDate(d.toISOString().split('T')[0]);
  }, [user, initialPackageId, initialTrainerId, isOpen, trainers]);

  if (!isOpen) return null;

  const currentPkg = packages.find((p) => p.id === selectedPackageId) || packages[0];
  const currentTrainer = trainers.find((t) => t.id === selectedTrainerId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !fitnessGoal.trim()) {
      alert('Please fill in all required contact and fitness goal fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = createBooking({
        userId: user?.id,
        customerName: fullName.trim(),
        customerEmail: email.trim(),
        customerPhone: phone.trim(),
        packageId: selectedPackageId,
        trainerId: selectedTrainerId || undefined,
        fitnessGoal: fitnessGoal.trim(),
        experienceLevel,
        preferredTimeSlot,
        preferredStartDate: preferredStartDate || new Date().toISOString().split('T')[0],
        additionalNotes: additionalNotes.trim(),
      });

      setSubmittedBooking(booking);
      if (onBookingCreated) {
        onBookingCreated(booking);
      }
    } catch (err) {
      console.error(err);
      alert('An error occurred while booking. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmittedBooking(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={handleResetAndClose} 
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-surface-border bg-white shadow-elevated z-10 my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-5 bg-surface-secondary/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-brand-soft border border-brand/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-brand flex items-center gap-1">
                <Dumbbell className="h-3 w-3" />
                1-on-1 Personal Training
              </span>
              <span className="text-xs text-text-muted">Intake & Consultation Booking</span>
            </div>
            <h3 className="text-lg font-black text-text-primary mt-1">
              {submittedBooking ? 'Booking Confirmed!' : 'Schedule Your Coaching Consultation'}
            </h3>
          </div>
          <button
            onClick={handleResetAndClose}
            className="rounded-xl p-2 text-text-secondary hover:bg-surface-secondary hover:text-text-primary transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="max-h-[75vh] overflow-y-auto p-6 text-sm text-text-secondary">
          {submittedBooking ? (
            /* ================= SUCCESS STATE ================= */
            <div className="text-center py-6 space-y-6">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-success-soft text-success border border-success/30 shadow-sm animate-in zoom-in duration-300">
                <CheckCircle2 className="h-9 w-9" />
              </div>

              <div>
                <h4 className="text-xl font-black text-text-primary">
                  CONSULTATION REQUEST RECEIVED
                </h4>
                <p className="text-xs text-text-secondary mt-1.5 max-w-md mx-auto">
                  Your dedicated coaching inquiry has been registered. Our lead coaching coordinator will review your goals and reach out via WhatsApp/email within 4–12 hours.
                </p>
              </div>

              {/* Booking Reference Card */}
              <div className="rounded-2xl border border-surface-border bg-surface-secondary/60 p-5 text-left space-y-3.5 max-w-md mx-auto">
                <div className="flex items-center justify-between pb-3 border-b border-surface-border">
                  <span className="text-xs font-bold text-text-secondary">Booking Reference:</span>
                  <span className="font-mono text-sm font-black text-brand bg-brand-soft px-2.5 py-0.5 rounded-lg border border-brand/20">
                    {submittedBooking.bookingNumber}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-text-muted block text-[10px] font-bold uppercase">Package</span>
                    <span className="font-bold text-text-primary">{submittedBooking.packageName}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block text-[10px] font-bold uppercase">Price</span>
                    <span className="font-bold text-brand">{formatINR(submittedBooking.packagePrice)}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block text-[10px] font-bold uppercase">Trainer Assigned</span>
                    <span className="font-bold text-text-primary">{submittedBooking.trainerName}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block text-[10px] font-bold uppercase">Preferred Time</span>
                    <span className="font-bold text-text-primary">{submittedBooking.preferredTimeSlot.split('(')[0]}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <Link
                  href="/dashboard?tab=training"
                  onClick={handleResetAndClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all"
                >
                  View in Customer Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="w-full sm:w-auto rounded-xl border border-surface-border bg-white px-5 py-3 text-xs font-bold text-text-secondary hover:text-text-primary transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* ================= BOOKING FORM ================= */
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Package Selector */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-2">
                  1. Choose Coaching Package *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {packages.map((pkg) => {
                    const isSelected = selectedPackageId === pkg.id;
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => setSelectedPackageId(pkg.id)}
                        className={`cursor-pointer rounded-2xl border p-4 text-left transition-all ${
                          isSelected
                            ? 'border-brand bg-brand-soft/50 shadow-sm ring-1 ring-brand'
                            : 'border-surface-border bg-white hover:border-brand/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-text-primary">{pkg.durationLabel}</span>
                          {pkg.isPopular && (
                            <span className="rounded-full bg-brand text-white text-[9px] font-black px-2 py-0.5 uppercase">
                              Popular
                            </span>
                          )}
                        </div>
                        <div className="mt-2">
                          <span className="text-base font-black text-brand">{formatINR(pkg.price)}</span>
                        </div>
                        <p className="mt-1 text-[11px] text-text-secondary line-clamp-2">
                          {pkg.name}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Trainer Selector / Dedicated Coach Info */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-2">
                  2. Assigned Personal Coach
                </label>
                {(currentTrainer || trainers[0]) && (
                  <div className="flex items-center gap-3.5 rounded-2xl border border-brand/20 bg-brand-soft/30 p-3.5 shadow-sm">
                    <img
                      src={(currentTrainer || trainers[0]).photoUrl && !(currentTrainer || trainers[0]).photoUrl.includes('unsplash.com') ? (currentTrainer || trainers[0]).photoUrl : '/coach.jpeg'}
                      alt={(currentTrainer || trainers[0]).name}
                      className="h-12 w-12 rounded-xl object-cover border border-surface-border flex-shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-black text-text-primary">{(currentTrainer || trainers[0]).name}</p>
                        <span className="rounded-full bg-brand-soft border border-brand/20 px-2 py-0.5 text-[9px] font-bold text-brand uppercase">
                          Head Coach
                        </span>
                      </div>
                      <p className="text-[11px] font-bold text-brand truncate">{(currentTrainer || trainers[0]).title}</p>
                      <p className="text-[10px] text-text-secondary truncate mt-0.5">{(currentTrainer || trainers[0]).qualifications.join(' • ')}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Client Contact Info */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-2">
                  3. Your Contact Information *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-text-secondary mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Arjun Verma"
                      className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-text-secondary mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="arjun@example.com"
                      className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-text-secondary mb-1">WhatsApp / Phone *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                    />
                  </div>
                </div>
              </div>

              {/* Consultation Scheduling & Goals */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-1.5">
                    Preferred Consultation Window *
                  </label>
                  <select
                    value={preferredTimeSlot}
                    onChange={(e) => setPreferredTimeSlot(e.target.value)}
                    className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                  >
                    <option value="Morning (7:00 AM – 10:00 AM)">Morning (7:00 AM – 10:00 AM IST)</option>
                    <option value="Midday (11:00 AM – 2:00 PM)">Midday (11:00 AM – 2:00 PM IST)</option>
                    <option value="Afternoon (2:00 PM – 5:00 PM)">Afternoon (2:00 PM – 5:00 PM IST)</option>
                    <option value="Evening (5:00 PM – 9:00 PM)">Evening (5:00 PM – 9:00 PM IST)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-1.5">
                    Estimated Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={preferredStartDate}
                    onChange={(e) => setPreferredStartDate(e.target.value)}
                    className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                  />
                </div>
              </div>

              {/* Experience Level & Fitness Goals */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-1.5">
                    Current Training Experience Level
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'beginner', label: 'Beginner', desc: '< 1 Year' },
                      { id: 'intermediate', label: 'Intermediate', desc: '1 – 3 Years' },
                      { id: 'advanced', label: 'Advanced', desc: '3+ Years' },
                    ].map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setExperienceLevel(lvl.id as any)}
                        className={`rounded-xl p-2.5 text-center text-xs border transition-all ${
                          experienceLevel === lvl.id
                            ? 'border-brand bg-brand text-white font-bold'
                            : 'border-surface-border bg-white text-text-secondary hover:text-text-primary'
                        }`}
                      >
                        <span className="block">{lvl.label}</span>
                        <span className={`block text-[10px] ${experienceLevel === lvl.id ? 'text-white/80' : 'text-text-muted'}`}>
                          {lvl.desc}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-1.5">
                    Primary Fitness & Transformation Goals *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={fitnessGoal}
                    onChange={(e) => setFitnessGoal(e.target.value)}
                    placeholder="e.g., Lose 8kg of body fat, build lean chest & shoulder muscle, fix squat mobility, prepare for a competition..."
                    className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-text-primary mb-1.5">
                    Injuries, Medical Conditions or Questions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={additionalNotes}
                    onChange={(e) => setAdditionalNotes(e.target.value)}
                    placeholder="e.g., Lower back tightness on deadlifts, working with gym vs home equipment, food intolerances..."
                    className="w-full rounded-xl border border-surface-border bg-white px-3.5 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand leading-relaxed"
                  />
                </div>
              </div>

              {/* Reassurance Footer */}
              <div className="rounded-2xl border border-surface-border bg-surface-secondary/60 p-4 text-xs text-text-secondary flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 text-brand flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-text-primary block">No Immediate Charge at Consultation Request</span>
                  <span>
                    Your coach will review your intake details first. We finalize training start dates and package payment only after aligning on your custom roadmap.
                  </span>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-surface-border">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="rounded-xl border border-surface-border bg-white px-5 py-3 text-xs font-bold text-text-secondary hover:text-text-primary transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-7 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : `Submit Booking Request — ${formatINR(currentPkg.price)}`}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

