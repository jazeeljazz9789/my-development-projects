'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getAllCategories, getProductsByCategory } from '@/lib/services/productService';
import { ProductCard } from '@/components/products/ProductCard';
import { PDFPreviewModal } from '@/components/products/PDFPreviewModal';
import { DietProduct } from '@/types';
import { ArrowLeft, ShieldCheck, BookOpen } from 'lucide-react';

export default function CategoryPage() {
  const params = useParams();
  const slug = params?.slug as string;

  const categories = getAllCategories();
  const category = categories.find((c) => c.slug === slug);
  const products = getProductsByCategory(slug);

  const [previewProduct, setPreviewProduct] = useState<DietProduct | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!category) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-text-primary">Category Not Found</h1>
        <p className="text-xs text-text-secondary mt-2">The category you are looking for does not exist.</p>
        <Link href="/plans" className="mt-4 inline-block rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white">
          Back to All Plans
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 bg-background">
      {/* Category Hero */}
      <section className="relative overflow-hidden border-b border-surface-border bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/plans"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-brand mb-6 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to All Plans
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <span className="rounded-full bg-brand-soft border border-brand/20 px-3 py-1 text-xs font-bold text-brand uppercase">
                Nutrition Category
              </span>
              <h1 className="text-3xl sm:text-5xl font-black text-text-primary uppercase mt-3">
                {category.name} <br />
                <span className="text-brand">BLUEPRINTS</span>
              </h1>
              <p className="mt-4 text-sm text-text-secondary leading-relaxed max-w-2xl font-medium">
                {category.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-4 text-xs text-text-secondary">
                <span className="flex items-center gap-1.5 bg-surface-secondary px-3.5 py-2 rounded-xl border border-surface-border font-semibold text-text-primary">
                  <BookOpen className="h-4 w-4 text-brand" /> {products.length} Pre-Created Plans
                </span>
                <span className="flex items-center gap-1.5 bg-surface-secondary px-3.5 py-2 rounded-xl border border-surface-border font-semibold text-text-primary">
                  <ShieldCheck className="h-4 w-4 text-brand" /> Professionally Calibrated
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-surface-border shadow-card">
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Products Grid */}
      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-text-primary uppercase">
              Available Plans in {category.name} ({products.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onPreviewClick={(p) => {
                  setPreviewProduct(p);
                  setIsPreviewOpen(true);
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* PDF Sample Preview Modal */}
      <PDFPreviewModal
        product={previewProduct}
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </div>
  );
}
