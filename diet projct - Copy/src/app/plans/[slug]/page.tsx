'use client';

import React, { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getProductBySlug, getAllCategories } from '@/lib/services/productService';
import { formatINR, formatDate } from '@/lib/utils';
import { useCart } from '@/lib/store/cartContext';
import { useAuth } from '@/lib/store/authContext';
import { INITIAL_REVIEWS } from '@/data/mockData';
import { PDFPreviewModal } from '@/components/products/PDFPreviewModal';
import { 
  ArrowLeft, 
  Clock, 
  Target, 
  FileText, 
  CheckCircle, 
  ShieldAlert, 
  Lock, 
  Star, 
  ShoppingBag, 
  Zap, 
  Eye, 
  Download,
  Leaf
} from 'lucide-react';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;

  const product = getProductBySlug(slug);
  const categorySlug =
    getAllCategories().find((c) => c.id === product?.categoryId)?.slug || 'weight-loss';
  const { addToCart, setIsCartOpen } = useCart();
  const { hasPurchased } = useAuth();

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <h1 className="text-2xl font-bold text-text-primary">Diet Plan Not Found</h1>
        <p className="text-xs text-text-secondary mt-2">The diet plan you are searching for does not exist.</p>
        <Link
          href="/plans"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-xs font-bold text-white shadow-brand"
        >
          <ArrowLeft className="h-4 w-4" /> Back to All Plans
        </Link>
      </div>
    );
  }

  const isAlreadyPurchased = hasPurchased(product.id);

  // Reviews for this product or general sample reviews
  const productReviews = INITIAL_REVIEWS.filter(
    (r) => r.productId === product.id || r.rating === 5
  ).slice(0, 3);

  const handleBuyNow = () => {
    addToCart(product);
    router.push('/checkout');
  };

  return (
    <div className="min-h-screen py-10 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-text-secondary mb-6 font-medium">
          <Link href="/plans" className="hover:text-brand transition-colors">
            All Plans
          </Link>
          <span>/</span>
          <Link href={`/category/${categorySlug}`} className="hover:text-brand transition-colors">
            {product.categoryName}
          </Link>
          <span>/</span>
          <span className="text-text-primary font-bold truncate max-w-xs">{product.title}</span>
        </div>

        {/* Top Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Cover Image & Preview Trigger */}
          <div className="lg:col-span-7 space-y-6">
            <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-surface-border bg-white shadow-card">
              <img
                src={product.coverImage}
                alt={product.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              {/* Badges Overlay */}
              <div className="absolute top-4 left-4 flex gap-2">
                <span className="rounded-lg bg-white/95 backdrop-blur-md px-3 py-1 text-xs font-bold text-text-primary uppercase shadow-sm">
                  {product.categoryName}
                </span>
                {product.isFeatured && (
                  <span className="rounded-lg bg-brand px-3 py-1 text-xs font-black text-white shadow-brand">
                    BESTSELLER
                  </span>
                )}
              </div>

              {/* PDF Sample Preview Button Overlay */}
              <button
                onClick={() => setIsPreviewOpen(true)}
                className="absolute bottom-4 right-4 flex items-center gap-2 rounded-xl bg-white/95 backdrop-blur-md px-4 py-2.5 text-xs font-bold text-text-primary hover:text-brand hover:border-brand shadow-card border border-white transition-all"
              >
                <Eye className="h-4 w-4 text-brand" />
                Preview Sample PDF Excerpt
              </button>
            </div>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="rounded-2xl border border-surface-border bg-white p-3.5 text-center shadow-sm">
                <Clock className="h-4 w-4 text-brand mx-auto mb-1" />
                <span className="block text-[10px] uppercase text-text-secondary font-semibold">Duration</span>
                <span className="text-xs font-bold text-text-primary">{product.durationLabel}</span>
              </div>

              <div className="rounded-2xl border border-surface-border bg-white p-3.5 text-center shadow-sm">
                <Leaf className="h-4 w-4 text-emerald-600 mx-auto mb-1" />
                <span className="block text-[10px] uppercase text-text-secondary font-semibold">Preference</span>
                <span className="text-xs font-bold text-text-primary capitalize">
                  {product.foodPreference === 'veg' ? 'Vegetarian' : product.foodPreference === 'non_veg' ? 'Non-Veg' : 'Veg & Non-Veg'}
                </span>
              </div>

              <div className="rounded-2xl border border-surface-border bg-white p-3.5 text-center shadow-sm">
                <Target className="h-4 w-4 text-brand mx-auto mb-1" />
                <span className="block text-[10px] uppercase text-text-secondary font-semibold">Calorie Target</span>
                <span className="text-xs font-bold text-text-primary truncate max-w-full block">
                  {product.dailyCaloriesTarget.split('(')[0]}
                </span>
              </div>

              <div className="rounded-2xl border border-surface-border bg-white p-3.5 text-center shadow-sm">
                <FileText className="h-4 w-4 text-brand mx-auto mb-1" />
                <span className="block text-[10px] uppercase text-text-secondary font-semibold">Format</span>
                <span className="text-xs font-bold text-text-primary">{product.pdfPageCount} Page PDF</span>
              </div>
            </div>
          </div>

          {/* Right Column: Pricing & Purchase Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-8 shadow-card">
              {/* Rating */}
              <div className="flex items-center gap-1.5 mb-2">
                <div className="flex items-center text-amber-500">
                  <Star className="h-4 w-4 fill-amber-500" />
                </div>
                <span className="text-sm font-bold text-text-primary">{product.rating.toFixed(1)}</span>
                <span className="text-xs text-text-secondary">({product.reviewCount} Reviews)</span>
                <span className="text-xs text-text-muted">•</span>
                <span className="text-xs font-semibold text-brand">{product.salesCount}+ Copies Sold</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-text-primary leading-tight">
                {product.title}
              </h1>

              <p className="mt-3 text-xs sm:text-sm text-text-secondary leading-relaxed">
                {product.shortDescription}
              </p>

              {/* Price Box */}
              <div className="mt-6 p-5 rounded-2xl bg-surface-secondary/70 border border-surface-border">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-black text-text-primary">
                    {formatINR(product.sellingPrice)}
                  </span>
                  {product.originalPrice > product.sellingPrice && (
                    <span className="text-sm text-text-muted line-through font-medium">
                      {formatINR(product.originalPrice)}
                    </span>
                  )}
                  {product.discountPercentage > 0 && (
                    <span className="rounded-md bg-brand-soft border border-brand/20 px-2 py-0.5 text-xs font-extrabold text-brand">
                      {product.discountPercentage}% OFF
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-text-secondary mt-1 font-medium">
                  Single payment • Instant PDF unlock • Lifetime access & free updates
                </p>
              </div>

              {/* Already Purchased Alert OR Action Buttons */}
              {isAlreadyPurchased ? (
                <div className="mt-6 rounded-2xl border border-brand/30 bg-brand-soft p-5 text-center">
                  <p className="text-xs font-bold text-brand mb-2">
                    ✓ You own this diet blueprint
                  </p>
                  <Link
                    href="/dashboard"
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all"
                  >
                    <Download className="h-4 w-4" /> Go to Dashboard to Download PDF
                  </Link>
                </div>
              ) : (
                <div className="mt-6 space-y-3">
                  <button
                    onClick={handleBuyNow}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-brand py-4 text-sm font-black text-white shadow-brand hover:bg-brand-hover transition-all"
                  >
                    <Zap className="h-4 w-4 fill-white" />
                    Buy Now & Download ({formatINR(product.sellingPrice)})
                  </button>

                  <button
                    onClick={() => {
                      addToCart(product);
                      setIsCartOpen(true);
                    }}
                    className="w-full flex items-center justify-center gap-2 rounded-xl border border-surface-border bg-white py-3.5 text-sm font-bold text-text-primary hover:border-brand hover:text-brand shadow-sm transition-all"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </button>
                </div>
              )}

              {/* Trust micro-guarantees */}
              <div className="mt-6 pt-6 border-t border-surface-border space-y-2.5 text-xs text-text-secondary">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-brand flex-shrink-0" />
                  <span>Immediate high-res PDF download on order completion</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-brand flex-shrink-0" />
                  <span>Complete printable grocery shopping checklist included</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-brand flex-shrink-0" />
                  <span>Secure 256-bit encrypted checkout via Razorpay</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Detailed Sections Tabs/Grids */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 space-y-12">
            {/* Full Description */}
            <div>
              <h2 className="text-base font-black text-text-primary uppercase tracking-wider mb-3">
                PROTOCOL OVERVIEW & SCIENCE
              </h2>
              <div className="rounded-3xl border border-surface-border bg-white p-7 text-sm text-text-secondary leading-relaxed shadow-card">
                <p>{product.fullDescription}</p>
                <div className="mt-5 pt-5 border-t border-surface-border grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-text-muted block text-[11px] font-bold">DAILY CALORIE TARGET:</span>
                    <span className="text-brand font-black text-sm">{product.dailyCaloriesTarget}</span>
                  </div>
                  <div>
                    <span className="text-text-muted block text-[11px] font-bold">MEAL TIMING STRUCTURE:</span>
                    <span className="text-text-primary font-bold text-sm">{product.mealStructure}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Who is this plan suitable for? */}
            <div>
              <h2 className="text-base font-black text-text-primary uppercase tracking-wider mb-3">
                WHO THIS PLAN IS SUITABLE FOR
              </h2>
              <div className="rounded-3xl border border-surface-border bg-white p-7 space-y-3 shadow-card">
                {product.suitableFor.map((item, i) => (
                  <div key={i} className="flex items-start gap-3 text-sm text-text-secondary font-medium">
                    <CheckCircle className="h-4 w-4 text-brand flex-shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Sample Meal Preview */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-black text-text-primary uppercase tracking-wider">
                  SAMPLE MEAL ARCHITECTURE (FREE PREVIEW)
                </h2>
                <button
                  onClick={() => setIsPreviewOpen(true)}
                  className="text-xs font-bold text-brand hover:underline flex items-center gap-1"
                >
                  <Eye className="h-3.5 w-3.5" /> View Sample PDF
                </button>
              </div>

              <div className="space-y-4">
                {product.sampleMeals.map((meal, idx) => (
                  <div key={idx} className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-brand">
                        {meal.mealTime}
                      </span>
                      <span className="text-xs font-bold text-text-primary bg-surface-secondary px-3 py-1 rounded-full">
                        {meal.calories} kcal
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-text-primary mt-1">{meal.title}</h3>
                    <p className="text-xs text-text-secondary mt-1 leading-relaxed">{meal.description}</p>
                    <div className="mt-3 flex items-center gap-4 text-xs font-mono text-text-secondary border-t border-surface-border pt-2.5">
                      <span>Protein: <strong className="text-brand font-bold">{meal.macros.protein}</strong></span>
                      <span>Carbs: <strong className="text-text-primary font-bold">{meal.macros.carbs}</strong></span>
                      <span>Fats: <strong className="text-text-primary font-bold">{meal.macros.fats}</strong></span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Locked Notice */}
              <div className="mt-4 rounded-2xl border border-dashed border-surface-border bg-white p-5 text-center shadow-sm">
                <Lock className="h-5 w-5 text-text-muted mx-auto mb-1.5" />
                <p className="text-xs text-text-primary font-bold">
                  Remaining {product.durationDays} days of calibrated meal timetable locked.
                </p>
                <p className="text-[11px] text-text-secondary mt-0.5">
                  Full recipes, macro substitution charts, and weekly prep schedules unlock immediately after purchase.
                </p>
              </div>
            </div>

            {/* What's Included */}
            <div>
              <h2 className="text-base font-black text-text-primary uppercase tracking-wider mb-3">
                WHAT&apos;S INCLUDED IN YOUR DOWNLOAD
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {product.whatsIncluded.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-2xl border border-surface-border bg-white p-4 text-xs text-text-secondary font-medium shadow-card"
                  >
                    <div className="h-7 w-7 rounded-xl bg-brand-soft flex items-center justify-center text-brand font-bold flex-shrink-0">
                      ✓
                    </div>
                    <span>{item}</span>
                  </div>
                ))}
                {product.groceryListIncluded && (
                  <div className="flex items-center gap-3 rounded-2xl border border-brand/20 bg-brand-soft p-4 text-xs text-brand font-bold sm:col-span-2">
                    <CheckCircle className="h-5 w-5 flex-shrink-0" />
                    <span>Complete Monthly Grocery Shopping Checklist (Vegetables, Proteins & Pantry Essentials)</span>
                  </div>
                )}
              </div>
            </div>

            {/* Health Disclaimer */}
            <div>
              <div className="rounded-3xl border border-amber-200 bg-amber-50/70 p-6">
                <div className="flex items-center gap-2 text-amber-800 mb-2">
                  <ShieldAlert className="h-5 w-5 flex-shrink-0" />
                  <h3 className="text-xs font-bold uppercase tracking-wider">
                    IMPORTANT HEALTH & SAFETY ADVISORY
                  </h3>
                </div>
                <div className="text-xs text-amber-900/90 space-y-1.5 leading-relaxed">
                  {product.healthWarnings.map((warn, i) => (
                    <p key={i}>• {warn}</p>
                  ))}
                  <p className="pt-2 text-[11px] text-amber-800 border-t border-amber-200 font-medium">
                    This digital nutrition plan does not constitute personalized medical nutrition therapy or physician consultations. Consult your healthcare practitioner prior to beginning any dietary intervention.
                  </p>
                </div>
              </div>
            </div>

            {/* Customer Reviews */}
            <div>
              <h2 className="text-base font-black text-text-primary uppercase tracking-wider mb-4">
                CUSTOMER REVIEWS & RESULTS
              </h2>
              <div className="space-y-4">
                {productReviews.map((rev) => (
                  <div key={rev.id} className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="text-xs font-bold text-text-primary">{rev.userName}</h4>
                        <p className="text-[11px] font-semibold text-brand">{rev.userGoal}</p>
                      </div>
                      <div className="flex items-center text-amber-500">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="h-3.5 w-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-text-secondary leading-relaxed italic">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                    <span className="block mt-2 text-[10px] text-text-muted font-mono font-medium">
                      Verified Buyer • {formatDate(rev.date)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* PDF Sample Preview Modal */}
      <PDFPreviewModal
        product={product}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  );
}
