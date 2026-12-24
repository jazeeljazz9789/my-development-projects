'use client';

import { FounderProfile, FounderGalleryPhoto } from '@/types';

const STORAGE_KEY_FOUNDER_PROFILE = 'vitalforge_founder_profile_v2';
const STORAGE_KEY_FOUNDER_GALLERY = 'vitalforge_founder_gallery_v2';

export const INITIAL_FOUNDER_PROFILE: FounderProfile = {
  name: 'Habeeb Rahman',
  title: 'Natural bodybuilding and nutrition coaching',
  statement:
    'Wallahi, I swear by Allah, I built this physique naturally. I haven’t taken any steroids, performance-enhancing drugs, or any other substances throughout this journey. Alhamdulillah, it’s all the result of hard work, consistency, and dedication.',
  photoUrl: '/about/gallery-2.jpeg',
  secondaryPhotoUrl: '/about/founder-portrait.jpeg',
  credentials: [
    'CSCS — Certified Strength & Conditioning Specialist',
    'ISSA — Master Trainer & Clinical Sports Nutritionist',
    'Biomechanics — Natural Bodybuilding & Biomechanics Specialist',
    '10+ years — Dedicated clean athletic training',
  ],
  philosophy:
    'Transformation is built in the kitchen and forged with iron. No magic pills, no dangerous dehydration protocols: just calibrated macros, filling whole foods and progressive overload.',
  socials: {
    instagram: 'https://instagram.com',
    youtube: 'https://youtube.com',
    whatsapp: 'https://wa.me/919876543210',
    email: 'habeeb@vitalforge.fit',
  },
};

export const INITIAL_FOUNDER_GALLERY: FounderGalleryPhoto[] = [
  {
    id: 'gal-01',
    title: 'Arms',
    message: 'Progressive tension, good nutrition and consistency.',
    photoUrl: '/about/gallery-1.jpeg',
    order: 1,
    date: 'Hypertrophy',
  },
  {
    id: 'gal-02',
    title: 'Back',
    message: 'Heavy rows, deadlifts and years of dialled-in eating.',
    photoUrl: '/about/gallery-3.jpeg',
    order: 2,
    date: 'Density',
  },
  {
    id: 'gal-03',
    title: 'Conditioning',
    message: 'Real food, clean macros and daily discipline.',
    photoUrl: '/about/gallery-4.jpeg',
    order: 3,
    date: 'Natural Peak',
  },
  {
    id: 'gal-04',
    title: 'Core',
    message: 'Tailored calorie deficits, enough protein and patience.',
    photoUrl: '/about/founder-portrait.jpeg',
    order: 4,
    date: 'Definition',
  },
];

// Profile Get & Save
export function getFounderProfile(): FounderProfile {
  if (typeof window === 'undefined') return INITIAL_FOUNDER_PROFILE;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_FOUNDER_PROFILE);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.name && parsed.statement) {
        return parsed;
      }
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_FOUNDER_PROFILE;
}

export function saveFounderProfile(profile: FounderProfile) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_FOUNDER_PROFILE, JSON.stringify(profile));
  } catch (e) {
    console.error(e);
  }
}

// Gallery Get & Save
export function getFounderGallery(): FounderGalleryPhoto[] {
  if (typeof window === 'undefined') return INITIAL_FOUNDER_GALLERY;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_FOUNDER_GALLERY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.sort((a, b) => a.order - b.order);
      }
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_FOUNDER_GALLERY;
}

export function saveFounderGallery(photos: FounderGalleryPhoto[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_FOUNDER_GALLERY, JSON.stringify(photos));
  } catch (e) {
    console.error(e);
  }
}

// Gallery CRUD
export function addGalleryPhoto(photoData: Omit<FounderGalleryPhoto, 'id' | 'order'>): FounderGalleryPhoto {
  const current = getFounderGallery();
  const nextOrder = current.length > 0 ? Math.max(...current.map((p) => p.order)) + 1 : 1;
  const newPhoto: FounderGalleryPhoto = {
    ...photoData,
    id: `gal-${Date.now()}`,
    order: nextOrder,
  };
  const updated = [...current, newPhoto];
  saveFounderGallery(updated);
  return newPhoto;
}

export function updateGalleryPhoto(
  id: string,
  updates: Partial<FounderGalleryPhoto>
): FounderGalleryPhoto | null {
  const current = getFounderGallery();
  const index = current.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const updatedPhoto = { ...current[index], ...updates };
  current[index] = updatedPhoto;
  saveFounderGallery(current);
  return updatedPhoto;
}

export function deleteGalleryPhoto(id: string): void {
  const current = getFounderGallery();
  const filtered = current.filter((p) => p.id !== id);
  // Re-normalize order
  const reordered = filtered.map((p, idx) => ({ ...p, order: idx + 1 }));
  saveFounderGallery(reordered);
}

export function reorderGalleryPhotos(photoIds: string[]): FounderGalleryPhoto[] {
  const current = getFounderGallery();
  const photoMap = new Map(current.map((p) => [p.id, p]));
  const reordered: FounderGalleryPhoto[] = [];

  photoIds.forEach((id, index) => {
    const photo = photoMap.get(id);
    if (photo) {
      reordered.push({ ...photo, order: index + 1 });
      photoMap.delete(id);
    }
  });

  // Append any unreferenced
  photoMap.forEach((photo) => {
    reordered.push({ ...photo, order: reordered.length + 1 });
  });

  saveFounderGallery(reordered);
  return reordered;
}

export function resetFounderData(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY_FOUNDER_PROFILE);
    localStorage.removeItem(STORAGE_KEY_FOUNDER_GALLERY);
  } catch (e) {
    console.error(e);
  }
}
