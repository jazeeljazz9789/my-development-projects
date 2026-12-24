export type FoodPreference = 'veg' | 'non_veg' | 'both';
export type FitnessGoal = 'weight_loss' | 'weight_gain' | 'recomp' | 'ramadan';
export type BudgetLevel = 'budget' | 'standard' | 'premium';
export type PaymentStatus = 'pending' | 'paid' | 'failed';
export type UserRole = 'customer' | 'admin';

// Smart Recommendation Engine Types
export type AssessmentFitnessGoal = 'weight_loss' | 'weight_gain' | 'recomp' | 'weight_maintenance';
export type AssessmentFoodPreference = 'veg' | 'non_veg' | 'eggetarian';
export type ActivityLevel = 'low' | 'moderate' | 'high';

export interface ProductSuitability {
  suitableGoals?: (AssessmentFitnessGoal | FitnessGoal)[];
  minCurrentWeightKg?: number | null;
  maxCurrentWeightKg?: number | null;
  minTargetWeightKg?: number | null;
  maxTargetWeightKg?: number | null;
  minHeightCm?: number | null;
  maxHeightCm?: number | null;
  minAge?: number | null;
  maxAge?: number | null;
  suitableFoodPreferences?: ('veg' | 'non_veg' | 'eggetarian' | 'both')[];
  suitableActivityLevels?: ActivityLevel[];
}

export interface CustomerAssessmentInput {
  currentWeightKg: number;
  targetWeightKg: number;
  heightCm: number;
  age: number;
  fitnessGoal: AssessmentFitnessGoal;
  foodPreference: AssessmentFoodPreference;
  activityLevel: ActivityLevel;
  consentGiven: boolean;
}

export interface RecommendationMatchResult {
  product: DietProduct;
  matchScore: number;
  matchReasons: string[];
}

export interface SavedCustomerAssessment {
  id: string;
  userId?: string;
  input: CustomerAssessmentInput;
  matchedProductIds: string[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  imageUrl: string;
  itemCount?: number;
  sortOrder: number;
}

export interface SampleMeal {
  mealTime: string;
  title: string;
  calories: number;
  macros: {
    protein: string;
    carbs: string;
    fats: string;
  };
  description: string;
}

export interface DietProduct {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  categoryName: string;
  goal: FitnessGoal;
  durationDays: number;
  durationLabel: string;
  foodPreference: FoodPreference;
  budgetLevel: BudgetLevel;
  shortDescription: string;
  fullDescription: string;
  originalPrice: number;
  sellingPrice: number;
  discountPercentage: number;
  coverImage: string;
  pdfStoragePath?: string;
  pdfPageCount: number;
  dailyCaloriesTarget: string;
  mealStructure: string;
  suitableFor: string[];
  whatsIncluded: string[];
  sampleMeals: SampleMeal[];
  groceryListIncluded: boolean;
  samplePreviewText: string;
  healthWarnings: string[];
  suitability?: ProductSuitability;
  isPublished: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  salesCount: number;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userGoal: string;
  rating: number;
  date: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface CartItem {
  product: DietProduct;
  quantity: number;
}

export interface Coupon {
  id: string;
  code: string;
  discountPercentage: number;
  maxDiscount?: number;
  minOrderAmount?: number;
  isActive: boolean;
  expiresAt: string;
  currentUses: number;
  maxUses?: number;
}

export interface OrderItem {
  id: string;
  productId: string;
  productTitle: string;
  productSlug: string;
  coverImage: string;
  price: number;
  pdfStoragePath?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  couponCode?: string;
  total: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: string;
}

// ==============================================================================
// PERSONAL TRAINING TYPES
// ==============================================================================

export type TrainingCategorySlug =
  | 'weight_loss_training'
  | 'muscle_building'
  | 'strength_training'
  | 'body_transformation'
  | 'beginner_fitness';

export interface TrainingCategory {
  id: string;
  slug: TrainingCategorySlug;
  name: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  durationRecommendation: string;
  focusAreas: string[];
}

export interface Trainer {
  id: string;
  name: string;
  slug: string;
  photoUrl: string;
  title: string;
  qualifications: string[];
  experience: string;
  specialisations: string[];
  bio: string;
  rating: number;
  reviewCount: number;
  activeClientsCount: number;
  isFeatured: boolean;
  createdAt: string;
}

export interface TrainingPackage {
  id: string;
  name: string;
  slug: string;
  durationMonths: number;
  durationLabel: string;
  price: number;
  isPopular?: boolean;
  servicesIncluded: string[];
  trainerId?: string;
  trainerName?: string;
  shortDescription: string;
  createdAt: string;
}

export type BookingStatus = 'pending' | 'confirmed' | 'rejected' | 'completed' | 'cancelled';

export interface TrainingBooking {
  id: string;
  bookingNumber: string;
  userId?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  packageId: string;
  packageName: string;
  packageDuration: string;
  packagePrice: number;
  trainerId?: string;
  trainerName?: string;
  fitnessGoal: string;
  experienceLevel: 'beginner' | 'intermediate' | 'advanced';
  preferredTimeSlot: string;
  preferredStartDate: string;
  additionalNotes?: string;
  status: BookingStatus;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FounderGalleryPhoto {
  id: string;
  title: string;
  message: string;
  photoUrl: string;
  order: number;
  date?: string;
}

export interface FounderProfile {
  name: string;
  title: string;
  statement: string;
  photoUrl: string;
  secondaryPhotoUrl?: string;
  credentials: string[];
  philosophy: string;
  socials: {
    instagram?: string;
    youtube?: string;
    twitter?: string;
    whatsapp?: string;
    email?: string;
  };
}

