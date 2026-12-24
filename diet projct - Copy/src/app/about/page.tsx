'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  getFounderProfile,
  getFounderGallery,
} from '@/lib/services/founderService';
import { FounderProfile, FounderGalleryPhoto } from '@/types';
import { Maximize2, X } from 'lucide-react';

interface LightboxItem {
  photoUrl: string;
  title: string;
  message?: string;
}

export default function AboutPage() {
  const [profile, setProfile] = useState<FounderProfile | null>(null);
  const [gallery, setGallery] = useState<FounderGalleryPhoto[]>([]);
  const [activeLightbox, setActiveLightbox] = useState<LightboxItem | null>(null);

  useEffect(() => {
    setProfile(getFounderProfile());
    setGallery(getFounderGallery());
  }, []);

  if (!profile) {
    return (
      <div className="min-h-screen bg-white py-24 text-center text-xs text-[#68717D]">
        Loading Coach Profile...
      </div>
    );
  }

  const displayCoachName = profile.name.toLowerCase().startsWith('coach')
    ? profile.name
    : `Coach ${profile.name}`;

  const parseCredential = (raw: string) => {
    const separatorMatch = raw.split(/\s*[—:]\s*/);
    if (separatorMatch.length >= 2) {
      return {
        label: separatorMatch[0].trim(),
        detail: separatorMatch.slice(1).join(' — ').trim(),
      };
    }
    return {
      label: raw,
      detail: '',
    };
  };

  return (
    <div className="min-h-screen bg-white text-[#17191C]">
      {/* ================= SECTION 1 — FOUNDER INTRODUCTION ================= */}
      <section className="mx-auto max-w-5xl px-6 sm:px-10 py-14 sm:py-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left: Clean Portrait Photograph with Top-Right Expand Button */}
          <div className="md:col-span-5">
            <div className="group relative mx-auto max-w-sm md:max-w-none overflow-hidden bg-[#F1F4F9] border border-[#E7EAF0]">
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <img
                  src={profile.photoUrl}
                  alt={displayCoachName}
                  className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>

              {/* Top-Right Expand Lightbox Button */}
              <button
                type="button"
                onClick={() =>
                  setActiveLightbox({
                    photoUrl: profile.photoUrl,
                    title: displayCoachName,
                    message: profile.title,
                  })
                }
                aria-label="Enlarge portrait"
                className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-md bg-white/95 text-[#17191C] shadow-md transition-transform hover:scale-105"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Editorial Serif Heading, Gold Subtitle, Bio & CTA Pair */}
          <div className="md:col-span-7">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-normal tracking-tight leading-[1.08] text-[#17191C] max-w-md">
              {displayCoachName}
            </h1>

            <p className="mt-3 font-serif text-lg sm:text-[21px] text-[#9C752F] leading-snug">
              {profile.title}
            </p>

            <p className="mt-5 text-[13px] leading-[1.65] text-[#68717D] max-w-md">
              {profile.philosophy}
            </p>

            {/* Primary Gold + Outlined Dark CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link
                href="/plans"
                className="inline-flex items-center justify-center bg-[#C8A464] px-5 py-2.5 text-xs font-semibold tracking-wide text-[#141414] hover:bg-[#BA9450] transition-colors"
              >
                View nutrition plans
              </Link>

              <Link
                href="/training"
                className="inline-flex items-center justify-center border border-[#D5DAE2] bg-white px-5 py-2.5 text-xs font-medium tracking-wide text-[#17191C] hover:border-[#17191C] transition-colors"
              >
                Book 1-on-1 coaching
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SECTION 2 — NATURAL OATH STATEMENT ================= */}
      <section className="w-full bg-[#F8F9FA] py-16 sm:py-24 px-6 border-y border-[#E7EAF0]">
        <div className="mx-auto max-w-3xl text-center">
          <blockquote className="font-serif text-lg sm:text-2xl lg:text-[25px] leading-[1.6] text-[#17191C] font-normal">
            &ldquo;{profile.statement}&rdquo;
          </blockquote>
          <p className="mt-6 text-[11px] font-medium tracking-wider text-[#68717D]">
            {displayCoachName}
          </p>
        </div>
      </section>

      {/* ================= SECTION 3 — CREDENTIALS ================= */}
      <section className="mx-auto max-w-5xl px-6 sm:px-10 pt-16 sm:pt-20 pb-8 bg-white">
        <h2 className="font-serif text-2xl sm:text-[30px] font-normal text-[#17191C] mb-8">
          Credentials
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-8">
          {profile.credentials.map((cred, idx) => {
            const { label, detail } = parseCredential(cred);
            return (
              <div
                key={idx}
                className="border-t border-[#E7EAF0] pt-4 text-left"
              >
                <p className="font-serif text-sm sm:text-[15px] text-[#9C752F] font-medium">
                  {label}
                </p>
                {detail && (
                  <p className="mt-1 text-xs text-[#68717D] leading-relaxed">
                    {detail}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= SECTION 4 — PHYSIQUE GALLERY ================= */}
      <section className="mx-auto max-w-5xl px-6 sm:px-10 pt-10 pb-20 sm:pb-28 bg-white">
        <h2 className="font-serif text-2xl sm:text-[30px] font-normal text-[#17191C] mb-8">
          Physique gallery
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
          {gallery.map((photo, idx) => {
            const isStaggered = idx % 2 === 1;
            return (
              <div
                key={photo.id}
                className={`group text-left ${isStaggered ? 'lg:mt-8' : ''}`}
              >
                <div
                  onClick={() =>
                    setActiveLightbox({
                      photoUrl: photo.photoUrl,
                      title: photo.title,
                      message: photo.message,
                    })
                  }
                  className={`relative w-full overflow-hidden bg-[#F1F4F9] border border-[#E7EAF0] cursor-pointer ${
                    isStaggered ? 'aspect-[4/5]' : 'aspect-[3/4]'
                  }`}
                >
                  <img
                    src={photo.photoUrl}
                    alt={photo.title}
                    className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </div>

                <div className="mt-3">
                  <h3 className="text-sm font-semibold text-[#17191C] group-hover:text-[#9C752F] transition-colors">
                    {photo.title}
                  </h3>
                  <p className="mt-1 text-[11px] text-[#68717D] leading-relaxed">
                    {photo.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= LIGHTBOX PREVIEW MODAL ================= */}
      {activeLightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 sm:p-6"
          onClick={() => setActiveLightbox(null)}
        >
          <div
            className="relative max-w-xl w-full bg-white border border-[#E7EAF0] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveLightbox(null)}
              className="absolute top-3.5 right-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white hover:bg-[#17191C] transition-colors"
              aria-label="Close Preview"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative max-h-[75vh] w-full bg-[#111111] flex items-center justify-center">
              <img
                src={activeLightbox.photoUrl}
                alt={activeLightbox.title}
                className="max-h-[75vh] w-auto object-contain"
              />
            </div>

            <div className="p-5 sm:p-6 text-left border-t border-[#E7EAF0] bg-white">
              <h3 className="font-serif text-xl text-[#17191C]">
                {activeLightbox.title}
              </h3>
              {activeLightbox.message && (
                <p className="mt-1.5 text-xs text-[#68717D] leading-relaxed">
                  {activeLightbox.message}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
