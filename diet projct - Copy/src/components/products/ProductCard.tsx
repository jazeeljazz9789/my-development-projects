'use client';

import React from 'react';
import Link from 'next/link';
import { DietProduct } from '@/types';
import { formatINR } from '@/lib/utils';
import { useCart } from '@/lib/store/cartContext';
import { Clock, ShoppingBag, Eye, Star, Leaf } from 'lucide-react';

interface ProductCardProps {
  product: DietProduct;
  onPreviewClick?: (product: DietProduct) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onPreviewClick }) => {
  const { addToCart } = useCart();

  const getPreferenceBadge = () => {
    switch (product.foodPreference) {
      case 'veg':
        return (
          <span className="flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
            <Leaf className="h-3 w-3 text-emerald-600" /> Veg Only
          </span>
        );
      case 'non_veg':
        return (
          <span className="flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
            Non-Veg
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 rounded-full bg-brand-soft border border-surface-border px-2.5 py-0.5 text-[10px] font-bold text-brand">
            Veg & Non-Veg
          </span>
        );
    }
  };

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-surface-border bg-white transition-all duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-card-hover">
      {/* Cover Image & Badges */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface-secondary">
        <img
          src={product.coverImage}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 items-center">
          <span className="rounded-lg bg-white/90 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase text-text-primary shadow-sm border border-white/60">
            {product.categoryName}
          </span>
          {product.isFeatured && (
            <span className="rounded-lg bg-brand text-white font-extrabold text-[10px] px-2.5 py-0.5 shadow-brand">
              BESTSELLER
            </span>
          )}
        </div>

        {/* Duration & Preference Badges */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-text-primary bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg shadow-sm">
            <Clock className="h-3 w-3 text-brand" />
            <span>{product.durationLabel}</span>
          </div>
          {getPreferenceBadge()}
        </div>

        {/* Sample Preview Eye Button */}
        {onPreviewClick && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onPreviewClick(product);
            }}
            className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 backdrop-blur-md text-text-secondary hover:text-brand hover:scale-110 transition-all shadow-sm border border-white/60"
            title="Preview PDF Sample Excerpt"
          >
            <Eye className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-2">
            <div className="flex items-center text-amber-500">
              <Star className="h-3.5 w-3.5 fill-amber-500" />
            </div>
            <span className="text-xs font-bold text-text-primary">{product.rating.toFixed(1)}</span>
            <span className="text-[11px] text-text-muted">({product.reviewCount})</span>
            <span className="text-[11px] text-text-muted">•</span>
            <span className="text-[11px] font-semibold text-brand">{product.salesCount}+ copies sold</span>
          </div>

          {/* Title */}
          <Link href={`/plans/${product.slug}`} className="group-hover:text-brand transition-colors">
            <h3 className="text-base font-extrabold text-text-primary leading-snug line-clamp-1">
              {product.title}
            </h3>
          </Link>

          {/* Short description */}
          <p className="mt-2 text-xs text-text-secondary line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        </div>

        {/* Price & Action Section */}
        <div className="mt-5 pt-4 border-t border-surface-border">
          <div className="flex items-baseline justify-between mb-3.5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-lg font-black text-text-primary">
                  {formatINR(product.sellingPrice)}
                </span>
                {product.originalPrice > product.sellingPrice && (
                  <span className="text-xs text-text-muted line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                )}
              </div>
              <span className="text-[10px] text-text-secondary font-medium">Single digital PDF license</span>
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
              className="flex items-center justify-center rounded-xl border border-surface-border bg-surface-secondary py-2.5 text-xs font-bold text-text-primary hover:border-brand hover:text-brand transition-colors"
            >
              View Details
            </Link>

            <button
              onClick={() => addToCart(product)}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-brand py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
