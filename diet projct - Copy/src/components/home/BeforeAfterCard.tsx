'use client';

import React, { useState, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface TransformationItem {
  id: string;
  image: string;
  clientLabel: string;
  duration: string;
  isQuadGrid?: boolean;
  objectPosition?: string;
  widthPercent?: number;
  beforeTranslateX?: string;
  afterTranslateX?: string;
}

interface BeforeAfterCardProps {
  item: TransformationItem;
}

export function BeforeAfterCard({ item }: BeforeAfterCardProps) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const rawPercent = ((clientX - rect.left) / rect.width) * 100;
    const clamped = Math.min(92, Math.max(8, rawPercent));
    setSliderPos(clamped);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSliderPos((prev) => Math.max(8, prev - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSliderPos((prev) => Math.min(92, prev + 5));
    }
  };

  const widthPct = item.widthPercent ?? 204;
  const heightPct = item.isQuadGrid ? 208 : 100;
  const objPos = item.objectPosition ?? 'center top';
  const beforeTx = item.beforeTranslateX ?? '-0.6%';
  const afterTx = item.afterTranslateX ?? '-50.2%';

  return (
    <div className="rounded-2xl bg-white p-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] border border-[#ECEEF2] transition-shadow hover:shadow-[0_8px_28px_rgba(0,0,0,0.08)]">
      {/* Interactive Comparison Viewport */}
      <div
        ref={containerRef}
        role="slider"
        tabIndex={0}
        aria-label={`Before and after comparison for ${item.clientLabel}`}
        aria-valuemin={8}
        aria-valuemax={92}
        aria-valuenow={Math.round(sliderPos)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-[#F1F4F9] select-none touch-none cursor-ew-resize focus:outline-none focus:ring-2 focus:ring-[#17191C]/30"
      >
        {/* Base Layer: AFTER (Right half of collage) */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <img
            src={item.image}
            alt={`${item.clientLabel} after transformation`}
            draggable={false}
            style={{
              width: `${widthPct}%`,
              maxWidth: 'none',
              height: `${heightPct}%`,
              objectFit: 'cover',
              objectPosition: objPos,
              transform: `translateX(${afterTx})`,
            }}
          />
        </div>

        {/* Overlay Layer: BEFORE (Left half of collage, clipped by sliderPos) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{
            clipPath: `inset(0 ${100 - sliderPos}% 0 0)`,
          }}
        >
          <img
            src={item.image}
            alt={`${item.clientLabel} before transformation`}
            draggable={false}
            style={{
              width: `${widthPct}%`,
              maxWidth: 'none',
              height: `${heightPct}%`,
              objectFit: 'cover',
              objectPosition: objPos,
              transform: `translateX(${beforeTx})`,
            }}
          />
        </div>

        {/* Top Corner Badges */}
        <span className="absolute top-3 left-3 z-10 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#17191C] shadow-sm pointer-events-none">
          Before
        </span>
        <span className="absolute top-3 right-3 z-10 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#17191C] shadow-sm pointer-events-none">
          After
        </span>

        {/* Vertical Divider Line */}
        <div
          className="absolute top-0 bottom-0 z-20 w-[1.5px] bg-white/95 shadow-sm pointer-events-none"
          style={{ left: `${sliderPos}%` }}
        />

        {/* Circular Drag Handle (< >) */}
        <div
          className="absolute top-1/2 z-30 -translate-x-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#17191C] shadow-[0_2px_10px_rgba(0,0,0,0.2)] pointer-events-none transition-transform"
          style={{ left: `${sliderPos}%` }}
        >
          <ChevronLeft className="h-3 w-3 -mr-0.5 stroke-[2.5]" />
          <ChevronRight className="h-3 w-3 -ml-0.5 stroke-[2.5]" />
        </div>
      </div>

      {/* Bottom Client & Duration Row */}
      <div className="flex items-center justify-between px-1.5 pt-3 pb-1 text-xs">
        <span className="font-bold text-[#17191C] truncate">{item.clientLabel}</span>
        <span className="text-[#9AA4B2] font-medium flex-shrink-0">{item.duration}</span>
      </div>
    </div>
  );
}
