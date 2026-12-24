'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/lib/store/cartContext';
import { useAuth } from '@/lib/store/authContext';
import { getAllProducts } from '@/lib/services/productService';
import {
  calculateBmi,
  validateAssessmentInput,
  getRecommendedProducts,
  saveCustomerAssessment,
  getSavedAssessment,
  clearSavedAssessment,
} from '@/lib/services/recommendationService';
import {
  AssessmentFitnessGoal,
  AssessmentFoodPreference,
  ActivityLevel,
  CustomerAssessmentInput,
  RecommendationMatchResult,
  DietProduct,
} from '@/types';
import { formatINR } from '@/lib/utils';
import { PDFPreviewModal } from '@/components/products/PDFPreviewModal';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ShoppingBag,
  Eye,
  Clock,
  Leaf,
  Activity,
  Flame,
  Scale,
  Dumbbell,
  Heart,
  HelpCircle,
  ChevronRight,
  Info,
  Check,
} from 'lucide-react';

export default function RecommendationPage() {
  const router = useRouter();
  const { addToCart, setIsCartOpen } = useCart();
  const { user } = useAuth();

  // Multi-step state: 1 (Body Info), 2 (Fitness Goal), 3 (Lifestyle), 4 (Results)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3 | 4>(1);

  // Form inputs
  const [currentWeight, setCurrentWeight] = useState<string>('');
  const [targetWeight, setTargetWeight] = useState<string>('');
  const [heightCm, setHeightCm] = useState<string>('');
  const [age, setAge] = useState<string>('');
  const [fitnessGoal, setFitnessGoal] = useState<AssessmentFitnessGoal | ''>('');
  const [foodPreference, setFoodPreference] = useState<AssessmentFoodPreference | ''>('');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | ''>('');
  const [consentGiven, setConsentGiven] = useState<boolean>(true);

  // Validation & Results state
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [guidanceFlags, setGuidanceFlags] = useState<string[]>([]);
  const [matchedResults, setMatchedResults] = useState<RecommendationMatchResult[]>([]);
  const [previewProduct, setPreviewProduct] = useState<DietProduct | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Check for existing saved assessment session on initial load
  useEffect(() => {
    const saved = getSavedAssessment();
    if (saved && saved.input) {
      setCurrentWeight(String(saved.input.currentWeightKg));
      setTargetWeight(String(saved.input.targetWeightKg));
      setHeightCm(String(saved.input.heightCm));
      setAge(String(saved.input.age));
      setFitnessGoal(saved.input.fitnessGoal);
      setFoodPreference(saved.input.foodPreference);
      setActivityLevel(saved.input.activityLevel);
      setConsentGiven(saved.input.consentGiven);

      // Re-evaluate matches
      const results = getRecommendedProducts(saved.input);
      setMatchedResults(results);
      const validation = validateAssessmentInput(saved.input);
      setGuidanceFlags(validation.guidanceFlags);
      setCurrentStep(4);
    }
  }, []);

  // Real-time BMI computation
  const currentBmi = calculateBmi(Number(currentWeight), Number(heightCm));
  const targetBmi = calculateBmi(Number(targetWeight), Number(heightCm));

  // Step 1 Validation
  const validateStep1 = (): boolean => {
    const newErrors: Record<string, string> = {};
    const cw = Number(currentWeight);
    const tw = Number(targetWeight);
    const h = Number(heightCm);
    const a = Number(age);

    if (!currentWeight || isNaN(cw)) {
      newErrors.currentWeight = 'Please enter your current weight in kg.';
    } else if (cw < 35 || cw > 220) {
      newErrors.currentWeight = 'Current weight must be between 35 kg and 220 kg.';
    }

    if (!targetWeight || isNaN(tw)) {
      newErrors.targetWeight = 'Please enter your target weight in kg.';
    } else if (tw < 35 || tw > 220) {
      newErrors.targetWeight = 'Target weight must be between 35 kg and 220 kg.';
    }

    if (!heightCm || isNaN(h)) {
      newErrors.heightCm = 'Please enter your height in cm.';
    } else if (h < 120 || h > 230) {
      newErrors.heightCm = 'Height must be between 120 cm and 230 cm.';
    }

    if (!age || isNaN(a)) {
      newErrors.age = 'Please enter your age.';
    } else if (a < 16 || a > 95) {
      newErrors.age = 'Age must be between 16 and 95.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step 2 Validation
  const validateStep2 = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!fitnessGoal) {
      newErrors.fitnessGoal = 'Please choose your primary fitness goal.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Step 3 Validation & Final Submission
  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};

    if (!foodPreference) {
      newErrors.foodPreference = 'Please select your dietary preference.';
    }
    if (!activityLevel) {
      newErrors.activityLevel = 'Please select your current activity level.';
    }
    if (!consentGiven) {
      newErrors.consentGiven = 'Consent is required to evaluate suitability against verified plans.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const assessmentInput: CustomerAssessmentInput = {
      currentWeightKg: Number(currentWeight),
      targetWeightKg: Number(targetWeight),
      heightCm: Number(heightCm),
      age: Number(age),
      fitnessGoal: fitnessGoal as AssessmentFitnessGoal,
      foodPreference: foodPreference as AssessmentFoodPreference,
      activityLevel: activityLevel as ActivityLevel,
      consentGiven: true,
    };

    setIsSubmitting(true);

    // Validate full assessment
    const validation = validateAssessmentInput(assessmentInput);
    setGuidanceFlags(validation.guidanceFlags);

    // Run matching recommendation engine
    const matched = getRecommendedProducts(assessmentInput);
    setMatchedResults(matched);

    // Persist assessment securely
    await saveCustomerAssessment(
      assessmentInput,
      matched.map((m) => m.product.id),
      user?.id
    );

    setIsSubmitting(false);
    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetOrEdit = () => {
    clearSavedAssessment();
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuyNow = (product: DietProduct) => {
    addToCart(product);
    setIsCartOpen(true);
  };

  const getGoalTitle = (g: string) => {
    switch (g) {
      case 'weight_loss':
        return 'Weight Loss';
      case 'weight_gain':
        return 'Weight Gain';
      case 'recomp':
        return 'Body Recomposition';
      case 'weight_maintenance':
        return 'Weight Maintenance';
      default:
        return g;
    }
  };

  const getFoodPrefTitle = (fp: string) => {
    switch (fp) {
      case 'veg':
        return 'Vegetarian';
      case 'non_veg':
        return 'Non-Vegetarian';
      case 'eggetarian':
        return 'Eggetarian';
      default:
        return fp;
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 lg:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        
        {/* ================= HEADER BREADCRUMB / TITLE ================= */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft px-3.5 py-1 mb-4">
            <Sparkles className="h-3.5 w-3.5 text-brand" />
            <span className="text-xs font-bold uppercase tracking-wider text-brand">
              Smart Diet Plan Recommendation System
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-text-primary tracking-tight uppercase">
            YOUR BODY. YOUR GOAL. <br />
            <span className="text-brand">YOUR PLAN.</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-text-secondary leading-relaxed">
            Tell us about your fitness goals and discover nutrition plans that match your preferences from our verified library of certified sports nutrition blueprints.
          </p>
        </div>

        {/* ================= STEP PROGRESS INDICATOR ================= */}
        {currentStep < 4 && (
          <div className="mb-10 max-w-2xl mx-auto">
            <div className="flex items-center justify-between relative">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-surface-border -z-0" />
              <div
                className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-brand transition-all duration-300 -z-0"
                style={{ width: `${((currentStep - 1) / 2) * 100}%` }}
              />

              {[
                { step: 1, label: 'Body Info' },
                { step: 2, label: 'Fitness Goal' },
                { step: 3, label: 'Lifestyle' },
              ].map((s) => (
                <div key={s.step} className="flex flex-col items-center relative z-10">
                  <div
                    className={`h-9 w-9 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                      currentStep === s.step
                        ? 'bg-brand text-white shadow-brand ring-4 ring-brand-soft'
                        : currentStep > s.step
                        ? 'bg-brand text-white'
                        : 'bg-white border-2 border-surface-border text-text-muted'
                    }`}
                  >
                    {currentStep > s.step ? <Check className="h-4 w-4" /> : s.step}
                  </div>
                  <span
                    className={`text-[11px] font-bold mt-2 ${
                      currentStep === s.step ? 'text-brand' : 'text-text-secondary'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= STEP 1: BODY INFORMATION ================= */}
        {currentStep === 1 && (
          <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-10 shadow-card max-w-2xl mx-auto animate-in fade-in duration-300">
            <div className="border-b border-surface-border pb-4 mb-6">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand">
                Step 1 of 3
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-text-primary mt-1">
                Body Information
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Enter your physical metrics to help us evaluate suitability against verified nutrition thresholds.
              </p>
            </div>

            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Current Weight */}
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5">
                    Current Weight (kg) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="e.g. 75"
                      value={currentWeight}
                      onChange={(e) => {
                        setCurrentWeight(e.target.value);
                        if (errors.currentWeight) setErrors({ ...errors, currentWeight: '' });
                      }}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm font-semibold text-text-primary focus:outline-none transition-all ${
                        errors.currentWeight
                          ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                          : 'border-surface-border bg-surface-secondary/50 focus:border-brand focus:ring-1 focus:ring-brand'
                      }`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-text-muted">
                      kg
                    </span>
                  </div>
                  {errors.currentWeight && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> {errors.currentWeight}
                    </p>
                  )}
                </div>

                {/* Target Weight */}
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5">
                    Target Weight (kg) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.5"
                      placeholder="e.g. 68"
                      value={targetWeight}
                      onChange={(e) => {
                        setTargetWeight(e.target.value);
                        if (errors.targetWeight) setErrors({ ...errors, targetWeight: '' });
                      }}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm font-semibold text-text-primary focus:outline-none transition-all ${
                        errors.targetWeight
                          ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                          : 'border-surface-border bg-surface-secondary/50 focus:border-brand focus:ring-1 focus:ring-brand'
                      }`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-text-muted">
                      kg
                    </span>
                  </div>
                  {errors.targetWeight && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> {errors.targetWeight}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Height */}
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5">
                    Height (cm) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="e.g. 175"
                      value={heightCm}
                      onChange={(e) => {
                        setHeightCm(e.target.value);
                        if (errors.heightCm) setErrors({ ...errors, heightCm: '' });
                      }}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm font-semibold text-text-primary focus:outline-none transition-all ${
                        errors.heightCm
                          ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                          : 'border-surface-border bg-surface-secondary/50 focus:border-brand focus:ring-1 focus:ring-brand'
                      }`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-text-muted">
                      cm
                    </span>
                  </div>
                  {errors.heightCm && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> {errors.heightCm}
                    </p>
                  )}
                </div>

                {/* Age */}
                <div>
                  <label className="block text-xs font-bold text-text-primary mb-1.5">
                    Age (years) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      placeholder="e.g. 26"
                      value={age}
                      onChange={(e) => {
                        setAge(e.target.value);
                        if (errors.age) setErrors({ ...errors, age: '' });
                      }}
                      className={`w-full rounded-2xl border px-4 py-3 text-sm font-semibold text-text-primary focus:outline-none transition-all ${
                        errors.age
                          ? 'border-rose-400 bg-rose-50/20 focus:border-rose-500'
                          : 'border-surface-border bg-surface-secondary/50 focus:border-brand focus:ring-1 focus:ring-brand'
                      }`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-text-muted">
                      yrs
                    </span>
                  </div>
                  {errors.age && (
                    <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                      <AlertTriangle className="h-3 w-3" /> {errors.age}
                    </p>
                  )}
                </div>
              </div>

              {/* Real-time BMI Insight Card */}
              {currentBmi.bmi > 0 && (
                <div className="rounded-2xl border border-surface-border bg-surface-secondary/60 p-4 mt-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Scale className="h-4 w-4 text-brand" />
                      <span className="text-xs font-bold text-text-primary">Current Estimated BMI:</span>
                      <span className="text-xs font-black text-brand">{currentBmi.bmi}</span>
                      <span className={`text-[11px] font-bold ${currentBmi.categoryColor}`}>
                        ({currentBmi.category})
                      </span>
                    </div>
                    {Number(targetWeight) > 0 && targetBmi.bmi > 0 && (
                      <span className="text-[11px] text-text-secondary font-medium">
                        Target BMI: <strong className="text-text-primary">{targetBmi.bmi}</strong>
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                    BMI serves as an informative metric. Verified diet plans consider dietary intake, macro balance, and calorie deficit/surplus rather than weight alone.
                  </p>
                </div>
              )}

              {/* Next Step Button */}
              <div className="pt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) {
                      setCurrentStep(2);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-xs font-black text-white hover:bg-brand-hover shadow-brand transition-all"
                >
                  Proceed to Fitness Goal
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 2: FITNESS GOAL ================= */}
        {currentStep === 2 && (
          <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-10 shadow-card max-w-2xl mx-auto animate-in fade-in duration-300">
            <div className="border-b border-surface-border pb-4 mb-6">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand">
                Step 2 of 3
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-text-primary mt-1">
                Select Your Fitness Goal
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Choose the nutritional trajectory that reflects your current objective.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {[
                  {
                    id: 'weight_loss' as AssessmentFitnessGoal,
                    title: 'Weight Loss',
                    subtitle: 'Calorie deficit & fat shedding',
                    desc: 'Scientifically calibrated caloric deficit blueprints designed to oxidize fat tissue without sacrificing lean muscle mass.',
                    icon: Flame,
                  },
                  {
                    id: 'weight_gain' as AssessmentFitnessGoal,
                    title: 'Weight Gain',
                    subtitle: 'Calorie surplus & muscle volume',
                    desc: 'Clean surplus frameworks focusing on progressive muscle hypertrophy and nutrient density without unwanted adipose accumulation.',
                    icon: Dumbbell,
                  },
                  {
                    id: 'recomp' as AssessmentFitnessGoal,
                    title: 'Body Recomposition',
                    subtitle: 'Simultaneous tone & fat trim',
                    desc: 'Nutrient cycling and timed macro protocols designed to simultaneously lean down subcutaneous fat while building athletic muscle tone.',
                    icon: Activity,
                  },
                  {
                    id: 'weight_maintenance' as AssessmentFitnessGoal,
                    title: 'Weight Maintenance',
                    subtitle: 'Sustained energy & stability',
                    desc: 'Metabolic equilibrium plans for individuals wanting stable body weight, improved gut digestion, and daily vitality.',
                    icon: Heart,
                  },
                ].map((g) => {
                  const Icon = g.icon;
                  const isSelected = fitnessGoal === g.id;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        setFitnessGoal(g.id);
                        if (errors.fitnessGoal) setErrors({ ...errors, fitnessGoal: '' });
                      }}
                      className={`text-left p-5 rounded-2xl border transition-all relative flex flex-col justify-between ${
                        isSelected
                          ? 'border-brand bg-brand-soft/40 shadow-sm ring-2 ring-brand'
                          : 'border-surface-border bg-white hover:border-brand/40 hover:bg-surface-secondary/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div
                            className={`h-9 w-9 rounded-xl flex items-center justify-center ${
                              isSelected ? 'bg-brand text-white' : 'bg-surface-secondary text-brand'
                            }`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div
                            className={`h-5 w-5 rounded-full border flex items-center justify-center transition-all ${
                              isSelected
                                ? 'border-brand bg-brand text-white'
                                : 'border-surface-border bg-white'
                            }`}
                          >
                            {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                          </div>
                        </div>
                        <h3 className="text-sm font-black text-text-primary uppercase">{g.title}</h3>
                        <p className="text-[11px] font-bold text-brand mt-0.5">{g.subtitle}</p>
                        <p className="text-xs text-text-secondary mt-2 leading-relaxed">{g.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {errors.fitnessGoal && (
                <p className="text-[11px] text-rose-600 font-semibold mt-2 flex items-center gap-1">
                  <AlertTriangle className="h-3 w-3" /> {errors.fitnessGoal}
                </p>
              )}

              {/* Step Navigation Buttons */}
              <div className="pt-6 border-t border-surface-border flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-text-secondary hover:text-text-primary"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Body Info
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep2()) {
                      setCurrentStep(3);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }
                  }}
                  className="flex items-center gap-2 rounded-xl bg-brand px-6 py-3.5 text-xs font-black text-white hover:bg-brand-hover shadow-brand transition-all"
                >
                  Proceed to Preferences
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= STEP 3: LIFESTYLE & PREFERENCES ================= */}
        {currentStep === 3 && (
          <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-10 shadow-card max-w-2xl mx-auto animate-in fade-in duration-300">
            <div className="border-b border-surface-border pb-4 mb-6">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand">
                Step 3 of 3
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-text-primary mt-1">
                Lifestyle & Dietary Preferences
              </h2>
              <p className="text-xs text-text-secondary mt-1">
                Specify your kitchen habits and workout volume so plans align with your daily routine.
              </p>
            </div>

            <form onSubmit={handleFinalSubmit} className="space-y-6">
              {/* Food Preference */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-2">
                  Dietary Preference <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'veg' as AssessmentFoodPreference,
                      label: 'Vegetarian',
                      desc: 'Plant proteins, dairy, paneer, lentils & whole grains',
                      badge: '100% Veg',
                    },
                    {
                      id: 'non_veg' as AssessmentFoodPreference,
                      label: 'Non-Vegetarian',
                      desc: 'Poultry, fish, eggs, along with balanced vegetables',
                      badge: 'Lean Meats',
                    },
                    {
                      id: 'eggetarian' as AssessmentFoodPreference,
                      label: 'Eggetarian',
                      desc: 'Vegetarian kitchen with whole eggs and egg whites included',
                      badge: 'Veg + Eggs',
                    },
                  ].map((fp) => {
                    const isSelected = foodPreference === fp.id;
                    return (
                      <button
                        key={fp.id}
                        type="button"
                        onClick={() => {
                          setFoodPreference(fp.id);
                          if (errors.foodPreference) setErrors({ ...errors, foodPreference: '' });
                        }}
                        className={`text-left p-4 rounded-2xl border transition-all ${
                          isSelected
                            ? 'border-brand bg-brand-soft/40 shadow-sm ring-2 ring-brand'
                            : 'border-surface-border bg-white hover:border-brand/40'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-xs font-black text-text-primary">{fp.label}</span>
                          <span className="text-[9px] font-bold uppercase rounded-md bg-white border px-1.5 py-0.5 text-text-secondary">
                            {fp.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-text-secondary leading-relaxed">{fp.desc}</p>
                      </button>
                    );
                  })}
                </div>
                {errors.foodPreference && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> {errors.foodPreference}
                  </p>
                )}
              </div>

              {/* Activity Level */}
              <div>
                <label className="block text-xs font-bold text-text-primary mb-2">
                  Daily Activity Level <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'low' as ActivityLevel,
                      label: 'Low Activity',
                      sub: 'Sedentary / Desk Job',
                      desc: 'Minimal exercise, under 5,000 steps daily.',
                    },
                    {
                      id: 'moderate' as ActivityLevel,
                      label: 'Moderate Activity',
                      sub: '3–4 Sessions / Week',
                      desc: 'Regular gym, jogging, or active sports weekly.',
                    },
                    {
                      id: 'high' as ActivityLevel,
                      label: 'High Activity',
                      sub: '5–7 Heavy Workouts',
                      desc: 'Intense lifting, athlete training or high physical labor.',
                    },
                  ].map((act) => {
                    const isSelected = activityLevel === act.id;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          setActivityLevel(act.id);
                          if (errors.activityLevel) setErrors({ ...errors, activityLevel: '' });
                        }}
                        className={`text-left p-4 rounded-2xl border transition-all ${
                          isSelected
                            ? 'border-brand bg-brand-soft/40 shadow-sm ring-2 ring-brand'
                            : 'border-surface-border bg-white hover:border-brand/40'
                        }`}
                      >
                        <span className="text-xs font-black text-text-primary block">{act.label}</span>
                        <span className="text-[10px] font-bold text-brand block mb-1">{act.sub}</span>
                        <p className="text-[11px] text-text-secondary leading-relaxed">{act.desc}</p>
                      </button>
                    );
                  })}
                </div>
                {errors.activityLevel && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-1.5 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> {errors.activityLevel}
                  </p>
                )}
              </div>

              {/* Consent & Safety Checkbox */}
              <div className="rounded-2xl border border-surface-border bg-surface-secondary/50 p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={consentGiven}
                    onChange={(e) => {
                      setConsentGiven(e.target.checked);
                      if (errors.consentGiven) setErrors({ ...errors, consentGiven: '' });
                    }}
                    className="accent-brand h-4 w-4 rounded mt-0.5"
                  />
                  <div className="text-xs text-text-secondary leading-relaxed">
                    <span className="font-bold text-text-primary block mb-0.5">
                      Customer Consent & Nutritional Information Agreement
                    </span>
                    I consent to having my body parameters and preferences matched against pre-created digital diet plans uploaded by platform administrators. I acknowledge that these blueprints are standardized digital educational products and not personalized medical treatments or guaranteed prescriptions.
                  </div>
                </label>
                {errors.consentGiven && (
                  <p className="text-[11px] text-rose-600 font-semibold mt-2 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" /> {errors.consentGiven}
                  </p>
                )}
              </div>

              {/* Step Navigation Buttons */}
              <div className="pt-4 border-t border-surface-border flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setCurrentStep(2)}
                  className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold text-text-secondary hover:text-text-primary"
                >
                  <ArrowLeft className="h-4 w-4" /> Back to Goal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-2 rounded-xl bg-brand px-8 py-3.5 text-xs font-black text-white hover:bg-brand-hover shadow-brand transition-all disabled:opacity-50"
                >
                  {isSubmitting ? 'Evaluating Plans...' : 'Find My Matched Plans'}
                  <Sparkles className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= STEP 4: RECOMMENDATION RESULTS ================= */}
        {currentStep === 4 && (
          <div className="space-y-8 animate-in fade-in duration-300">
            
            {/* Top Customer Assessment Summary Card */}
            <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-8 shadow-card">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-surface-border">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-brand">
                    Goal Assessment Summary
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-text-primary mt-1">
                    Your Tailored Nutrition Matches
                  </h2>
                  <p className="text-xs text-text-secondary mt-1">
                    Based on your verified physical criteria and dietary preferences.
                  </p>
                </div>

                <button
                  onClick={handleResetOrEdit}
                  className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-xs font-bold text-text-primary hover:border-brand hover:text-brand transition-all shadow-sm self-start md:self-auto"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Modify Assessment / Change Inputs
                </button>
              </div>

              {/* Customer Metric Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                <div className="rounded-2xl border border-surface-border bg-surface-secondary/40 p-3.5">
                  <span className="text-[10px] font-bold text-text-muted uppercase">Selected Goal</span>
                  <p className="text-sm font-black text-text-primary mt-0.5">
                    {getGoalTitle(fitnessGoal)}
                  </p>
                </div>

                <div className="rounded-2xl border border-surface-border bg-surface-secondary/40 p-3.5">
                  <span className="text-[10px] font-bold text-text-muted uppercase">Weight Target</span>
                  <p className="text-sm font-black text-brand mt-0.5">
                    {currentWeight} kg → {targetWeight} kg
                    <span className="text-xs font-semibold text-text-secondary ml-1">
                      ({Number(targetWeight) - Number(currentWeight) > 0 ? '+' : ''}
                      {(Number(targetWeight) - Number(currentWeight)).toFixed(1)} kg)
                    </span>
                  </p>
                </div>

                <div className="rounded-2xl border border-surface-border bg-surface-secondary/40 p-3.5">
                  <span className="text-[10px] font-bold text-text-muted uppercase">Height & Age</span>
                  <p className="text-sm font-black text-text-primary mt-0.5">
                    {heightCm} cm • {age} yrs
                  </p>
                </div>

                <div className="rounded-2xl border border-surface-border bg-surface-secondary/40 p-3.5">
                  <span className="text-[10px] font-bold text-text-muted uppercase">Diet & Activity</span>
                  <p className="text-sm font-black text-text-primary mt-0.5">
                    {getFoodPrefTitle(foodPreference)} • {activityLevel.toUpperCase()}
                  </p>
                </div>
              </div>
            </div>

            {/* Clinical & Safety Guidance Alerts (Section 7) */}
            {guidanceFlags.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-2">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                  <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                  <span>Professional Guidance & Nutritional Safety Advisory</span>
                </div>
                <ul className="text-xs text-amber-900 space-y-1.5 pl-6 list-disc">
                  {guidanceFlags.map((flag, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Medical Disclaimer Banner */}
            <div className="rounded-2xl border border-brand/20 bg-brand-soft/40 p-4 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-brand flex-shrink-0 mt-0.5" />
              <div className="text-xs text-text-secondary leading-relaxed">
                <strong className="text-text-primary">Medical Disclaimer & Educational Notice: </strong>
                All recommended diet plans are standardized digital protocols created in advance by certified sports nutritionists. They provide structured educational meal guidance and do not guarantee specific weight loss outcomes or replace individual medical evaluation. Consult your physician prior to commencing any dietary changes.
              </div>
            </div>

            {/* ================= MATCHED PRODUCTS SECTION ================= */}
            {matchedResults.length > 0 ? (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-black text-text-primary uppercase tracking-tight">
                      Recommended Diet Plans ({matchedResults.length} Available)
                    </h3>
                    <p className="text-xs text-text-secondary mt-0.5">
                      Standardized digital nutrition blueprints matching your verified criteria.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {matchedResults.map(({ product, matchReasons }) => (
                    <div
                      key={product.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-surface-border bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-card-hover"
                    >
                      <div>
                        {/* Cover Image & Badges */}
                        <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-secondary">
                          <img
                            src={product.coverImage}
                            alt={product.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

                          {/* Top Badges */}
                          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
                            <span className="rounded-lg bg-white/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-text-primary shadow-sm">
                              {product.categoryName}
                            </span>
                            <span className="rounded-lg bg-emerald-600 text-white font-extrabold text-[10px] px-2.5 py-0.5 shadow-sm flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" /> SUITABLE MATCH
                            </span>
                          </div>

                          {/* Duration & Preference */}
                          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-[11px] font-bold text-text-primary bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg shadow-sm">
                              <Clock className="h-3 w-3 text-brand" />
                              {product.durationLabel}
                            </span>
                            <span className="text-[10px] font-bold rounded-lg bg-white/95 backdrop-blur-md px-2.5 py-1 text-text-primary shadow-sm flex items-center gap-1">
                              <Leaf className="h-3 w-3 text-emerald-600" />
                              {product.foodPreference === 'veg'
                                ? 'Veg Only'
                                : product.foodPreference === 'non_veg'
                                ? 'Non-Veg'
                                : 'Veg & Non-Veg'}
                            </span>
                          </div>

                          {/* Sample Preview Eye Button */}
                          <button
                            onClick={() => {
                              setPreviewProduct(product);
                              setIsPreviewOpen(true);
                            }}
                            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-text-secondary hover:text-brand hover:scale-110 transition-all shadow-sm"
                            title="Preview PDF sample excerpt"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Card Body */}
                        <div className="p-5">
                          <Link href={`/plans/${product.slug}`} className="group-hover:text-brand transition-colors">
                            <h4 className="text-base font-extrabold text-text-primary leading-snug line-clamp-1">
                              {product.title}
                            </h4>
                          </Link>

                          {/* Target Calories */}
                          <div className="mt-2 text-[11px] font-bold text-brand bg-brand-soft/50 px-2.5 py-1 rounded-lg inline-block">
                            Calorie Target: {product.dailyCaloriesTarget}
                          </div>

                          {/* Short Description */}
                          <p className="mt-2.5 text-xs text-text-secondary line-clamp-2 leading-relaxed">
                            {product.shortDescription}
                          </p>

                          {/* WHY THIS PLAN MATCHES YOUR PREFERENCES (Requirement 4) */}
                          <div className="mt-4 pt-3.5 border-t border-surface-border">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand block mb-2">
                              Why this plan matches your profile:
                            </span>
                            <ul className="space-y-1.5 text-[11px] text-text-secondary">
                              {matchReasons.map((reason, rIdx) => (
                                <li key={rIdx} className="flex items-start gap-1.5 leading-snug">
                                  <Check className="h-3.5 w-3.5 text-brand flex-shrink-0 mt-0.5" />
                                  <span>{reason}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>

                      {/* Card Footer: Price & Actions */}
                      <div className="p-5 pt-0">
                        <div className="mt-4 pt-3 border-t border-surface-border flex items-baseline justify-between mb-3.5">
                          <div>
                            <span className="text-lg font-black text-text-primary">
                              {formatINR(product.sellingPrice)}
                            </span>
                            {product.originalPrice > product.sellingPrice && (
                              <span className="ml-1.5 text-xs text-text-muted line-through">
                                {formatINR(product.originalPrice)}
                              </span>
                            )}
                          </div>
                          {product.discountPercentage > 0 && (
                            <span className="rounded-md bg-brand-soft border border-brand/20 px-2 py-0.5 text-[11px] font-extrabold text-brand">
                              {product.discountPercentage}% OFF
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            href={`/plans/${product.slug}`}
                            className="flex items-center justify-center rounded-xl border border-surface-border bg-surface-secondary py-2.5 text-xs font-bold text-text-primary hover:border-brand hover:text-brand transition-colors text-center"
                          >
                            View Details
                          </Link>

                          <button
                            onClick={() => handleBuyNow(product)}
                            className="flex items-center justify-center gap-1.5 rounded-xl bg-brand py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            Buy Now
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* ================= NO MATCHING PRODUCTS (Requirement 3) ================= */
              <div className="rounded-3xl border border-surface-border bg-white p-8 sm:p-12 text-center shadow-card max-w-2xl mx-auto">
                <div className="h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-4">
                  <HelpCircle className="h-7 w-7" />
                </div>
                <h3 className="text-xl font-black text-text-primary mb-2">
                  No Matching Pre-Created Plan Found
                </h3>
                {/* EXACT REQUIRED FALLBACK MESSAGE */}
                <p className="text-sm text-text-secondary leading-relaxed max-w-md mx-auto mb-6">
                  We couldn&apos;t find a suitable plan matching all your preferences. Explore our available plans or contact our support team.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                  <Link
                    href="/plans"
                    className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                  >
                    Explore Available Plans
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <Link
                    href="/contact"
                    className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl border border-surface-border bg-white px-6 py-3 text-xs font-bold text-text-primary hover:border-brand hover:text-brand shadow-sm transition-all"
                  >
                    Contact Support Team
                  </Link>

                  <button
                    onClick={handleResetOrEdit}
                    className="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-xs font-bold text-text-secondary hover:text-text-primary"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Retake Assessment
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

      </div>

      {/* PDF Sample Preview Excerpt Modal */}
      {previewProduct && (
        <PDFPreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          product={previewProduct}
        />
      )}
    </div>
  );
}

