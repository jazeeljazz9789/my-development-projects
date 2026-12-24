'use client';

import { 
  Trainer, 
  TrainingPackage, 
  TrainingBooking, 
  TrainingCategory, 
  BookingStatus 
} from '@/types';

const STORAGE_KEY_TRAINERS = 'vitalforge_trainers_v3';
const STORAGE_KEY_PACKAGES = 'vitalforge_training_packages_v1';
const STORAGE_KEY_BOOKINGS = 'vitalforge_training_bookings_v2';

// ==============================================================================
// INITIAL / DEFAULT DATA
// ==============================================================================

export const INITIAL_TRAINING_CATEGORIES: TrainingCategory[] = [
  {
    id: 'cat-weight-loss',
    slug: 'weight_loss_training',
    name: 'Weight Loss Training',
    shortDescription: 'High-metabolic conditioning combined with compound resistance training to maximize calorie burn and preserve lean muscle mass.',
    fullDescription: 'Our Weight Loss Training protocol pairs progressive resistance training with targeted metabolic conditioning. You avoid the muscle-wasting trap of endless steady-state cardio, ensuring that every kilogram lost is pure adipose tissue while your metabolic rate stays elevated.',
    imageUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?q=80&w=1000&auto=format&fit=crop',
    durationRecommendation: '12 – 24 Weeks',
    focusAreas: ['EPOC Metabolic Conditioning', 'Deficit Strength Maintenance', 'Insulin Sensitivity', 'Core Stability'],
  },
  {
    id: 'cat-muscle-building',
    slug: 'muscle_building',
    name: 'Muscle Building',
    shortDescription: 'Hypertrophy-specific periodization engineered for progressive overload, optimal volume landmarks, and mechanical tension.',
    fullDescription: 'Designed for lifters aiming to pack on dense, functional muscle. We calibrate your weekly sets per muscle group between Minimum Effective Volume (MEV) and Maximum Recoverable Volume (MRV), adjusting rep ranges and exercise selection to spark relentless growth.',
    imageUrl: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop',
    durationRecommendation: '12 – 24 Weeks',
    focusAreas: ['Mechanical Tension Overload', 'Volume Landmarks (MEV to MRV)', 'Peri-Workout Nutrient Timing', 'Technique Form Audits'],
  },
  {
    id: 'cat-strength-training',
    slug: 'strength_training',
    name: 'Strength Training',
    shortDescription: 'Power, CNS recruitment, and maximal force production focusing on the squat, bench press, deadlift, and overhead press.',
    fullDescription: 'Pure strength development centered on neurological adaptation, rate of force development (RFD), and kinetic efficiency. Coaches analyze your lifting mechanics via weekly video breakdown to optimize lever arms, eliminate sticking points, and keep joints healthy under heavy loads.',
    imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1000&auto=format&fit=crop',
    durationRecommendation: '12 – 16 Weeks',
    focusAreas: ['Maximal Motor Unit Recruitment', 'Bar Velocity & RPE Management', 'Submaximal Deload Waves', 'Tendon & Joint Fortification'],
  },
  {
    id: 'cat-body-transformation',
    slug: 'body_transformation',
    name: 'Body Transformation',
    shortDescription: 'Simultaneous fat loss and muscle hypertrophy with calibrated refeed cycles, hormonal support, and daily lifestyle tracking.',
    fullDescription: 'The holy grail of fitness: dropping 2–4 body fat percentage points while adding noticeable muscle tone. Our coaches synchronize your training volume directly with your nutrition, using cyclic deficits, workout-day refeeds, and strict recovery monitoring to reshape your silhouette.',
    imageUrl: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=1000&auto=format&fit=crop',
    durationRecommendation: '16 – 24 Weeks',
    focusAreas: ['Cyclic Caloric Partitioning', 'Non-Exercise Activity (NEAT)', 'Autoregulated Hypertrophy', 'Bi-weekly Photo Assessments'],
  },
  {
    id: 'cat-beginner-fitness',
    slug: 'beginner_fitness',
    name: 'Beginner Fitness',
    shortDescription: 'Safe, structured foundational movement patterns, postural alignment, confidence building, and lifelong habit installation.',
    fullDescription: 'Step into the gym or home workouts with zero intimidation. We begin with a gentle movement assessment, master fundamental movement patterns (hip hinge, squat, push, pull, carry), build core integrity, and establish consistent, sustainable fitness habits tailored to your schedule.',
    imageUrl: 'https://images.unsplash.com/photo-1549060279-7e168fcee0c2?q=80&w=1000&auto=format&fit=crop',
    durationRecommendation: '8 – 12 Weeks',
    focusAreas: ['Foundational Movement Patterns', 'Postural Restoration', 'Safe Progressive Intro', 'Daily Habit Architecture'],
  },
];

export const INITIAL_TRAINERS: Trainer[] = [
  {
    id: 'trn-habeeb-rahman',
    name: 'Habeeb Rahman',
    slug: 'habeeb-rahman',
    title: 'Head Personal Trainer & Transformation Specialist',
    photoUrl: '/coach.jpeg',
    qualifications: [
      'Certified Strength & Conditioning Specialist (CSCS)',
      'ISSA Master Trainer & Sports Nutritionist',
      'Advanced Biomechanics & Hypertrophy Specialist'
    ],
    experience: '10+ Years Coaching Elite Athletes & Transformations',
    specialisations: [
      'Compound Biomechanics & Strength',
      'Hypertrophy & Physique Recomposition',
      'Individualized Macro & Diet Programming',
      'Posture, Mobility & Injury Prevention'
    ],
    bio: 'Habeeb Rahman is our dedicated Head Coach with over a decade of hands-on experience guiding clients through evidence-informed strength, fat loss, and body transformations. Having mentored hundreds of high-performing individuals, his coaching philosophy combines bulletproof lifting technique, autoregulated progressive overload, and lifestyle nutrition to ensure maximum results without chronic injury.',
    rating: 4.99,
    reviewCount: 186,
    activeClientsCount: 22,
    isFeatured: true,
    createdAt: '2024-01-15T00:00:00Z',
  },
];

export const INITIAL_PACKAGES: TrainingPackage[] = [
  {
    id: 'pkg-1-month',
    name: '1-Month Intensive Jumpstart',
    slug: '1-month-jumpstart',
    durationMonths: 1,
    durationLabel: '1 Month / 4 Weeks',
    price: 4999,
    isPopular: false,
    shortDescription: 'Ideal for kickstarting a new training phase, breaking an active plateau, or receiving an expert overhaul of your technique and routine.',
    servicesIncluded: [
      'Comprehensive 1-on-1 initial movement & goal assessment call',
      'Fully personalized 4-week periodized training blueprint',
      'Bi-weekly 30-min strategy & form video consultation',
      'Daily WhatsApp direct messaging access with your dedicated coach',
      'Video exercise form review (up to 5 exercise lifts per week)',
      'Customized daily macronutrient & caloric recommendations',
      'Warm-up, mobility, and recovery protocol integration',
    ],
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'pkg-3-month',
    name: '3-Month Total Body Transformation',
    slug: '3-month-transformation',
    durationMonths: 3,
    durationLabel: '3 Months / 12 Weeks',
    price: 12999,
    isPopular: true,
    shortDescription: 'Our flagship transformation package. Ample time for neuromuscular adaptation, visible body recomposition, and significant metric milestones.',
    servicesIncluded: [
      'Full initial physiological baseline screen & posture audit',
      '3-Phase progressive periodization plan (Foundation, Overload, Peak)',
      'Weekly 40-min deep-dive 1-on-1 Zoom check-ins and video audits',
      'Priority 24/7 direct WhatsApp access with your coach',
      'Unlimited video technique critiques with frame-by-frame annotations',
      'Dynamic calorie & carb-cycling adjustments based on bi-weekly weight trend',
      'Grocery shopping optimization list tailored to your food preferences',
      'Free unlocked access to any 2 pre-created VitalForge PDF Diet Blueprints',
      'Mid-point Deload Week & nervous system fatigue re-calibration',
    ],
    createdAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 'pkg-6-month',
    name: '6-Month Elite Athletic Mastery',
    slug: '6-month-elite',
    durationMonths: 6,
    durationLabel: '6 Months / 24 Weeks',
    price: 22999,
    isPopular: false,
    shortDescription: 'The ultimate long-term lifestyle overhaul. For dedicated individuals seeking life-changing strength, physical conditioning, and physique mastery.',
    servicesIncluded: [
      'Complete physiological, biomechanical, and metabolic intake screen',
      'Full 6-month macrocycle customized to personal athletic benchmarks',
      'Weekly 1-on-1 strategy calls + bi-monthly phone check-in touchpoints',
      'Direct priority WhatsApp access with sub-2 hour average response time',
      'Complete bloodwork and metabolic biomarker guidance (with your physician results)',
      'Unlimited exercise form analysis and technique biomechanics coaching',
      'Full VIP access to our entire catalog of downloadable PDF diet plans',
      'Personalized travel, holiday, and dining-out contingency strategies',
      'Permanent personal video archive of all technique feedback & coaching calls',
    ],
    createdAt: '2024-01-01T00:00:00Z',
  },
];

export const INITIAL_BOOKINGS: TrainingBooking[] = [
  {
    id: 'tbk-demo-01',
    bookingNumber: 'PT-2026-9841',
    userId: 'usr-customer-demo',
    customerName: 'Arjun Verma',
    customerEmail: 'customer@vitalforge.fit',
    customerPhone: '+91 98765 43210',
    packageId: 'pkg-3-month',
    packageName: '3-Month Total Body Transformation',
    packageDuration: '3 Months / 12 Weeks',
    packagePrice: 12999,
    trainerId: 'trn-habeeb-rahman',
    trainerName: 'Habeeb Rahman',
    fitnessGoal: 'Gain 4kg lean muscle while dropping 3% body fat on compound lifts',
    experienceLevel: 'intermediate',
    preferredTimeSlot: 'Morning (7:00 AM – 10:00 AM)',
    preferredStartDate: '2026-12-01',
    additionalNotes: 'Have previous rotator cuff tightness on heavy flat bench press; would like form adjustments.',
    status: 'confirmed',
    adminNotes: 'Welcome consultation call scheduled for Dec 1st at 8:00 AM IST via Zoom. Coach Habeeb Rahman assigned.',
    createdAt: '2026-11-18T10:30:00Z',
    updatedAt: '2026-11-18T12:00:00Z',
  },
  {
    id: 'tbk-demo-02',
    bookingNumber: 'PT-2026-9842',
    userId: 'usr-customer-demo-2',
    customerName: 'Priya Sharma',
    customerEmail: 'priya.s@example.com',
    customerPhone: '+91 98111 22334',
    packageId: 'pkg-1-month',
    packageName: '1-Month Intensive Jumpstart',
    packageDuration: '1 Month / 4 Weeks',
    packagePrice: 4999,
    trainerId: 'trn-habeeb-rahman',
    trainerName: 'Habeeb Rahman',
    fitnessGoal: 'Post-pregnancy core re-engagement and sustainable 4kg fat loss',
    experienceLevel: 'beginner',
    preferredTimeSlot: 'Evening (5:00 PM – 8:00 PM)',
    preferredStartDate: '2026-12-05',
    additionalNotes: 'Working out from home with 2 dumbbells and resistance bands.',
    status: 'pending',
    adminNotes: 'Consultation scheduled with Coach Habeeb Rahman.',
    createdAt: '2026-11-20T14:15:00Z',
    updatedAt: '2026-11-20T14:15:00Z',
  },
];

// ==============================================================================
// SERVICE IMPLEMENTATION WITH LOCALSTORAGE PERSISTENCE
// ==============================================================================

// Categories
export function getAllTrainingCategories(): TrainingCategory[] {
  return INITIAL_TRAINING_CATEGORIES;
}

// Trainers
export function getAllTrainers(): Trainer[] {
  if (typeof window === 'undefined') return INITIAL_TRAINERS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_TRAINERS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0 && parsed.some((t: Trainer) => t.name.toLowerCase().includes('habeeb'))) {
        return parsed.map((t: Trainer) => {
          if (t.name.toLowerCase().includes('habeeb') && (!t.photoUrl || t.photoUrl.includes('unsplash.com'))) {
            return { ...t, photoUrl: '/coach.jpeg' };
          }
          return t;
        });
      }
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_TRAINERS;
}

export function saveTrainers(trainers: Trainer[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_TRAINERS, JSON.stringify(trainers));
  } catch (e) {
    console.error(e);
  }
}

export function getTrainerById(id: string): Trainer | undefined {
  const trainers = getAllTrainers();
  return trainers.find((t) => t.id === id);
}

export function addTrainer(trainerData: Omit<Trainer, 'id' | 'createdAt'>): Trainer {
  const trainers = getAllTrainers();
  const newTrainer: Trainer = {
    ...trainerData,
    id: `trn-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [newTrainer, ...trainers];
  saveTrainers(updated);
  return newTrainer;
}

export function updateTrainer(id: string, updates: Partial<Trainer>): Trainer | undefined {
  const trainers = getAllTrainers();
  const index = trainers.findIndex((t) => t.id === id);
  if (index === -1) return undefined;
  
  const updated = [...trainers];
  updated[index] = { ...updated[index], ...updates };
  saveTrainers(updated);
  return updated[index];
}

export function deleteTrainer(id: string): boolean {
  const trainers = getAllTrainers();
  const filtered = trainers.filter((t) => t.id !== id);
  if (filtered.length === trainers.length) return false;
  saveTrainers(filtered);
  return true;
}

// Packages
export function getAllTrainingPackages(): TrainingPackage[] {
  if (typeof window === 'undefined') return INITIAL_PACKAGES;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PACKAGES);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_PACKAGES;
}

export function savePackages(packages: TrainingPackage[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_PACKAGES, JSON.stringify(packages));
  } catch (e) {
    console.error(e);
  }
}

export function getPackageById(id: string): TrainingPackage | undefined {
  const packages = getAllTrainingPackages();
  return packages.find((p) => p.id === id);
}

export function addPackage(pkgData: Omit<TrainingPackage, 'id' | 'createdAt'>): TrainingPackage {
  const packages = getAllTrainingPackages();
  const newPkg: TrainingPackage = {
    ...pkgData,
    id: `pkg-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  const updated = [...packages, newPkg];
  savePackages(updated);
  return newPkg;
}

export function updatePackage(id: string, updates: Partial<TrainingPackage>): TrainingPackage | undefined {
  const packages = getAllTrainingPackages();
  const index = packages.findIndex((p) => p.id === id);
  if (index === -1) return undefined;

  const updated = [...packages];
  updated[index] = { ...updated[index], ...updates };
  savePackages(updated);
  return updated[index];
}

export function deletePackage(id: string): boolean {
  const packages = getAllTrainingPackages();
  const filtered = packages.filter((p) => p.id !== id);
  if (filtered.length === packages.length) return false;
  savePackages(filtered);
  return true;
}

// Bookings
export function getAllBookings(): TrainingBooking[] {
  if (typeof window === 'undefined') return INITIAL_BOOKINGS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_BOOKINGS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_BOOKINGS;
}

export function saveBookings(bookings: TrainingBooking[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
  } catch (e) {
    console.error(e);
  }
}

export function getUserBookings(email: string): TrainingBooking[] {
  const bookings = getAllBookings();
  const normalized = email.trim().toLowerCase();
  return bookings.filter(
    (b) => b.customerEmail.trim().toLowerCase() === normalized
  );
}

export function createBooking(data: {
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  packageId: string;
  trainerId?: string;
  fitnessGoal: string;
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  preferredTimeSlot: string;
  preferredStartDate: string;
  additionalNotes?: string;
}): TrainingBooking {
  const bookings = getAllBookings();
  const packages = getAllTrainingPackages();
  const trainers = getAllTrainers();

  const pkg = packages.find((p) => p.id === data.packageId) || packages[0];
  const trainer = data.trainerId ? trainers.find((t) => t.id === data.trainerId) : undefined;

  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const bookingNumber = `PT-${new Date().getFullYear()}-${randomDigits}`;

  const newBooking: TrainingBooking = {
    id: `tbk-${Date.now()}`,
    bookingNumber,
    userId: data.userId,
    customerName: data.customerName,
    customerEmail: data.customerEmail,
    customerPhone: data.customerPhone,
    packageId: pkg.id,
    packageName: pkg.name,
    packageDuration: pkg.durationLabel,
    packagePrice: pkg.price,
    trainerId: trainer?.id,
    trainerName: trainer?.name || 'Assigned by Head Coach',
    fitnessGoal: data.fitnessGoal,
    experienceLevel: data.experienceLevel,
    preferredTimeSlot: data.preferredTimeSlot,
    preferredStartDate: data.preferredStartDate,
    additionalNotes: data.additionalNotes || '',
    status: 'pending',
    adminNotes: 'Booking submitted. Reviewing consultation schedule.',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const updated = [newBooking, ...bookings];
  saveBookings(updated);
  return newBooking;
}

export function updateBookingStatus(
  id: string, 
  status: BookingStatus, 
  adminNotes?: string
): TrainingBooking | undefined {
  const bookings = getAllBookings();
  const index = bookings.findIndex((b) => b.id === id);
  if (index === -1) return undefined;

  const updated = [...bookings];
  updated[index] = {
    ...updated[index],
    status,
    adminNotes: adminNotes !== undefined ? adminNotes : updated[index].adminNotes,
    updatedAt: new Date().toISOString(),
  };
  saveBookings(updated);
  return updated[index];
}

export function deleteBooking(id: string): boolean {
  const bookings = getAllBookings();
  const filtered = bookings.filter((b) => b.id !== id);
  if (filtered.length === bookings.length) return false;
  saveBookings(filtered);
  return true;
}

