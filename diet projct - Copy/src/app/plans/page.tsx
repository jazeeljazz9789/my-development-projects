'use client';

import React, { useState, useMemo, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { getAllProducts, getAllCategories } from '@/lib/services/productService';
import { ProductCard } from '@/components/products/ProductCard';
import { PDFPreviewModal } from '@/components/products/PDFPreviewModal';
import { DietProduct } from '@/types';
import {
  Search,
  X,
  ArrowRight,
  Flame,
  Dumbbell,
  Zap,
  Moon,
  Sparkles,
  BookOpen
} from 'lucide-react';

const CATEGORY_META: Record<string, { icon: React.ElementType; badge: string; accentColor: string }> = {
  'weight-loss': {
    icon: Flame,
    badge: 'Fat Loss & Conditioning',
    accentColor: 'text-amber-600 bg-amber-50 border-amber-200',
  },
  'weight-gain': {
    icon: Dumbbell,
    badge: 'Hypertrophy & Clean Mass',
    accentColor: 'text-blue-600 bg-blue-50 border-blue-200',
  },
  'body-recomposition': {
    icon: Zap,
    badge: 'Simultaneous Cut & Build',
    accentColor: 'text-emerald-600 bg-emerald-50 border-emerald-200',
  },
  'ramadan-nutrition': {
    icon: Moon,
    badge: 'Athletic Fasting & Recovery',
    accentColor: 'text-indigo-600 bg-indigo-50 border-indigo-200',
  },
};

function PlansContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';

  const allProducts = getAllProducts();
  const categories = getAllCategories();

  const [search, setSearch] = useState('');
  const [previewProduct, setPreviewProduct] = useState<DietProduct | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const handleOpenPreview = (product: DietProduct) => {
    setPreviewProduct(product);
    setIsPreviewOpen(true);
  };

  // Smooth scroll to category section if param provided
  useEffect(() => {
    if (initialCategory && initialCategory !== 'all') {
      const targetId = initialCategory === 'recomp'
        ? 'body-recomposition'
        : initialCategory === 'ramadan'
          ? 'ramadan-nutrition'
          : initialCategory;

      const element = document.getElementById(targetId);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 150);
      }
    }
  }, [initialCategory]);

  // Filter products by search query
  const searchLower = search.trim().toLowerCase();

  const sectionsData = useMemo(() => {
    return categories.map((cat) => {
      let productsInCat = allProducts.filter(
        (p) => (p.categoryId === cat.id || p.goal === cat.slug || (cat.id === 'cat-recomp' && p.goal === 'recomp')) && p.isPublished
      );

      if (searchLower) {
        productsInCat = productsInCat.filter(
          (p) =>
            p.title.toLowerCase().includes(searchLower) ||
            p.shortDescription.toLowerCase().includes(searchLower) ||
            p.fullDescription.toLowerCase().includes(searchLower)
        );
      }

      return {
        category: cat,
        products: productsInCat,
      };
    });
  }, [allProducts, categories, searchLower]);

  const totalMatchingProducts = useMemo(() => {
    return sectionsData.reduce((acc, sec) => acc + sec.products.length, 0);
  }, [sectionsData]);

  return (
    <div className="min-h-screen py-10 sm:py-16 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Hero */}
        <div className="border-b border-surface-border pb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-soft border border-brand/20 px-3.5 py-1 text-xs font-bold text-brand uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" /> Complete Storefront
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-text-primary mt-3 uppercase tracking-tight">
                EXPLORE DIET BLUEPRINTS
              </h1>
              <p className="text-xs sm:text-sm text-text-secondary mt-3 leading-relaxed font-medium">
                Browse our complete catalog of pre-created, evidence-informed nutrition plans uploaded by certified sports nutritionists. Organized into core disciplines for easy discovery.
              </p>
            </div>

            {/* Quick Search */}
            <div className="relative w-full md:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search plan, goal, or meal..."
                className="w-full rounded-2xl border border-surface-border bg-white pl-10 pr-10 py-3 text-xs text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand shadow-sm transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          {/* Sticky/Smooth Anchor Navigation Tabs */}
          <div className="mt-8 flex flex-wrap items-center gap-2 pt-6 border-t border-surface-border">
            <span className="text-xs font-bold uppercase tracking-wider text-text-muted mr-2 hidden sm:inline">
              Jump To:
            </span>
            {categories.map((cat) => {
              const meta = CATEGORY_META[cat.slug] || {
                icon: BookOpen,
                badge: 'Protocol',
                accentColor: 'text-brand bg-brand-soft border-brand/20',
              };
              const Icon = meta.icon;

              return (
                <a
                  key={cat.id}
                  href={`#${cat.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl border border-surface-border bg-white px-4 py-2 text-xs font-bold text-text-secondary hover:border-brand hover:text-brand hover:shadow-sm transition-all shadow-sm"
                >
                  <Icon className="h-3.5 w-3.5 text-brand" />
                  <span>{cat.name}</span>
                </a>
              );
            })}
          </div>
        </div>

        {/* Global Search Empty State */}
        {searchLower && totalMatchingProducts === 0 ? (
          <div className="rounded-3xl border border-surface-border bg-white p-16 text-center my-12 shadow-card">
            <Search className="h-10 w-10 text-text-muted mx-auto mb-3" />
            <h3 className="text-base font-bold text-text-primary">No blueprints found matching &ldquo;{search}&rdquo;</h3>
            <p className="text-xs text-text-secondary mt-1.5 max-w-sm mx-auto">
              We couldn&apos;t find any diet blueprints matching your query. Try searching with different keywords.
            </p>
            <button
              onClick={() => setSearch('')}
              className="mt-5 rounded-xl bg-brand px-6 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
            >
              Clear Search
            </button>
          </div>
        ) : (
          /* Category Sections */
          <div className="mt-12 space-y-20">
            {sectionsData.map(({ category, products }) => {
              if (searchLower && products.length === 0) return null;

              const meta = CATEGORY_META[category.slug] || {
                icon: BookOpen,
                badge: 'Protocol',
                accentColor: 'text-brand bg-brand-soft border-brand/20',
              };
              const Icon = meta.icon;

              return (
                <section
                  key={category.id}
                  id={category.slug}
                  className="scroll-mt-28 rounded-3xl border border-surface-border bg-white p-6 sm:p-10 shadow-card"
                >
                  {/* Section Header */}
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-surface-border pb-6 mb-8">
                    <div>
                      <div className="flex items-center gap-2.5 mb-2">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${meta.accentColor}`}>
                          <Icon className="h-3 w-3" /> {meta.badge}
                        </span>
                        <span className="rounded-full bg-surface-secondary px-2.5 py-0.5 text-[10px] font-bold text-text-secondary border border-surface-border">
                          {products.length} Plans
                        </span>
                      </div>

                      <h2 className="text-2xl sm:text-3xl font-black text-text-primary uppercase tracking-tight">
                        {category.name} Blueprints
                      </h2>
                      <p className="text-xs sm:text-sm text-text-secondary mt-1.5 max-w-2xl font-medium leading-relaxed">
                        {category.description}
                      </p>
                    </div>

                    <Link
                      href={`/category/${category.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline self-start md:self-end flex-shrink-0"
                    >
                      View Category Page <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>

                  {/* Products Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onPreviewClick={handleOpenPreview}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>

      {/* PDF Sample Preview Modal */}
      <PDFPreviewModal
        product={previewProduct}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  );
}

export default function PlansPage() {
  return (
    <Suspense fallback={<div className="min-h-screen py-20 text-center text-xs text-text-muted">Loading diet blueprints...</div>}>
      <PlansContent />
    </Suspense>
  );
}
