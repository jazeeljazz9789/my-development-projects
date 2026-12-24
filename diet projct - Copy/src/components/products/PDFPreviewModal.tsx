'use client';

import React from 'react';
import { DietProduct } from '@/types';
import { formatINR } from '@/lib/utils';
import { X, Lock, ShoppingBag } from 'lucide-react';
import { useCart } from '@/lib/store/cartContext';

interface PDFPreviewModalProps {
  product: DietProduct | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PDFPreviewModal: React.FC<PDFPreviewModalProps> = ({ product, isOpen, onClose }) => {
  const { addToCart } = useCart();

  if (!isOpen || !product) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-surface-border bg-white shadow-elevated z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-border px-6 py-4.5 bg-surface-secondary/40">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-brand-soft border border-brand/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-brand">
                Digital PDF Sample Preview
              </span>
              <span className="text-xs text-text-secondary">({product.pdfPageCount} Total Pages in Full PDF)</span>
            </div>
            <h3 className="text-base font-extrabold text-text-primary mt-1">{product.title}</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-text-secondary hover:bg-surface-secondary hover:text-text-primary transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body / Sample Document View */}
        <div className="max-h-[65vh] overflow-y-auto p-6 space-y-6 text-sm text-text-secondary">
          {/* Watermarked Sample Box */}
          <div className="relative rounded-2xl border border-surface-border bg-surface-secondary/60 p-5 overflow-hidden">
            <div className="absolute top-3 right-3 flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
              <Lock className="h-3 w-3" /> Sample Watermark Active
            </div>

            <p className="text-xs font-mono font-bold text-brand mb-1">NUTRITION PROTOCOL • SAMPLE EXCERPT</p>
            <h4 className="text-lg font-black text-text-primary mb-2">{product.title}</h4>
            <p className="text-xs text-text-secondary leading-relaxed mb-4">{product.samplePreviewText}</p>

            <div className="grid grid-cols-2 gap-3 text-xs bg-white p-3.5 rounded-xl border border-surface-border shadow-sm">
              <div>
                <span className="text-text-muted block text-[11px] font-semibold">Caloric Intake Target:</span>
                <span className="text-text-primary font-bold">{product.dailyCaloriesTarget}</span>
              </div>
              <div>
                <span className="text-text-muted block text-[11px] font-semibold">Meal Frequency:</span>
                <span className="text-text-primary font-bold">{product.mealStructure}</span>
              </div>
            </div>
          </div>

          {/* Sample Day Preview */}
          <div>
            <h5 className="text-xs font-extrabold uppercase tracking-wider text-brand mb-3">
              Sample Meal Architecture (Day 01 Excerpt)
            </h5>
            <div className="space-y-3">
              {product.sampleMeals.map((meal, i) => (
                <div key={i} className="rounded-2xl border border-surface-border bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-extrabold text-brand uppercase">{meal.mealTime}</span>
                    <span className="text-xs font-bold text-text-primary bg-surface-secondary px-2.5 py-0.5 rounded-full">
                      {meal.calories} kcal
                    </span>
                  </div>
                  <h6 className="text-xs font-bold text-text-primary">{meal.title}</h6>
                  <p className="text-xs text-text-secondary mt-1">{meal.description}</p>
                  <p className="text-[11px] text-text-muted mt-2 font-mono">
                    Macros: <span className="text-brand font-bold">P: {meal.macros.protein}</span> | C: {meal.macros.carbs} | F: {meal.macros.fats}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Security Notice: Remaining pages locked */}
          <div className="rounded-2xl border border-dashed border-brand/30 bg-brand-soft/40 p-4 text-center">
            <Lock className="h-6 w-6 text-brand mx-auto mb-2" />
            <h5 className="text-sm font-bold text-text-primary">Full {product.pdfPageCount}-Page Diet Plan Locked</h5>
            <p className="text-xs text-text-secondary mt-1 max-w-md mx-auto">
              The full PDF contains complete 7 to 60-day meal calendars, ingredient swap tables, exact cooking gram measurements, dining out guidelines, and grocery lists. Unlocked immediately upon purchase.
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-surface-border px-6 py-4 bg-surface-secondary/40">
          <div>
            <span className="text-xs text-text-muted block font-medium">Digital License Price</span>
            <span className="text-xl font-black text-text-primary">{formatINR(product.sellingPrice)}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-bold text-text-secondary hover:text-text-primary"
            >
              Close
            </button>
            <button
              onClick={() => {
                addToCart(product);
                onClose();
              }}
              className="flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Cart ({formatINR(product.sellingPrice)})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
