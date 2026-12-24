'use client';

import { 
  DietProduct, 
  CustomerAssessmentInput, 
  RecommendationMatchResult, 
  SavedCustomerAssessment,
  AssessmentFitnessGoal
} from '@/types';
import { getAllProducts } from './productService';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';

const ASSESSMENT_SESSION_KEY = 'vitalforge_current_assessment_v1';

/**
 * Calculates Body Mass Index (BMI) and provides clinical classification
 */
export function calculateBmi(weightKg: number, heightCm: number): {
  bmi: number;
  category: string;
  categoryColor: string;
} {
  if (!weightKg || !heightCm || heightCm <= 0) {
    return { bmi: 0, category: 'Unknown', categoryColor: 'text-text-muted' };
  }
  const heightM = heightCm / 100;
  const bmi = Number((weightKg / (heightM * heightM)).toFixed(1));

  let category = 'Normal Weight';
  let categoryColor = 'text-emerald-600';

  if (bmi < 18.5) {
    category = 'Underweight';
    categoryColor = 'text-amber-600';
  } else if (bmi >= 25 && bmi < 29.9) {
    category = 'Overweight';
    categoryColor = 'text-amber-600';
  } else if (bmi >= 30) {
    category = 'Obese';
    categoryColor = 'text-rose-600';
  }

  return { bmi, category, categoryColor };
}

/**
 * Validates customer inputs and generates safety & clinical guidance flags
 */
export function validateAssessmentInput(input: Partial<CustomerAssessmentInput>): {
  isValid: boolean;
  errors: Record<string, string>;
  guidanceFlags: string[];
} {
  const errors: Record<string, string> = {};
  const guidanceFlags: string[] = [];

  // 1. Current Weight validation
  if (!input.currentWeightKg || isNaN(input.currentWeightKg)) {
    errors.currentWeightKg = 'Please enter your current weight in kg.';
  } else if (input.currentWeightKg < 35 || input.currentWeightKg > 220) {
    errors.currentWeightKg = 'Current weight must be between 35 kg and 220 kg.';
  }

  // 2. Target Weight validation
  if (!input.targetWeightKg || isNaN(input.targetWeightKg)) {
    errors.targetWeightKg = 'Please enter your target weight in kg.';
  } else if (input.targetWeightKg < 35 || input.targetWeightKg > 220) {
    errors.targetWeightKg = 'Target weight must be between 35 kg and 220 kg.';
  }

  // 3. Height validation
  if (!input.heightCm || isNaN(input.heightCm)) {
    errors.heightCm = 'Please enter your height in cm.';
  } else if (input.heightCm < 120 || input.heightCm > 230) {
    errors.heightCm = 'Height must be between 120 cm and 230 cm.';
  }

  // 4. Age validation
  if (!input.age || isNaN(input.age)) {
    errors.age = 'Please enter your age.';
  } else if (input.age < 16 || input.age > 95) {
    errors.age = 'Age must be between 16 and 95.';
  }

  // 5. Fitness Goal validation
  if (!input.fitnessGoal) {
    errors.fitnessGoal = 'Please select a fitness goal.';
  }

  // 6. Lifestyle / Preference validation
  if (!input.foodPreference) {
    errors.foodPreference = 'Please select your food preference.';
  }

  if (!input.activityLevel) {
    errors.activityLevel = 'Please select your activity level.';
  }

  // 7. Mandatory Consent
  if (!input.consentGiven) {
    errors.consentGiven = 'Consent is required to evaluate suitability against verified diet plans.';
  }

  // Safety & Clinical Guidance Checks (Section 7: Safety & UX)
  if (input.currentWeightKg && input.targetWeightKg && input.fitnessGoal) {
    const diff = input.targetWeightKg - input.currentWeightKg;

    // Weight loss mismatch check
    if (input.fitnessGoal === 'weight_loss' && diff >= 0) {
      guidanceFlags.push(
        'For a Weight Loss goal, your target weight is expected to be lower than your current weight. If you wish to stay at your current weight while changing body composition, consider selecting "Body Recomposition" or "Weight Maintenance".'
      );
    }

    // Weight gain mismatch check
    if (input.fitnessGoal === 'weight_gain' && diff <= 0) {
      guidanceFlags.push(
        'For a Weight Gain goal, your target weight is expected to be higher than your current weight. If you want to tone without increasing mass, consider "Body Recomposition".'
      );
    }

    // Rapid/Unsafe weight goal advisory
    const pctChange = Math.abs(diff) / input.currentWeightKg;
    if (pctChange > 0.25) {
      guidanceFlags.push(
        'Professional Guidance Flag: A weight delta exceeding 25% represents a major metabolic shift. We recommend adopting a phased approach and consulting a physician or clinical dietitian alongside standard digital nutrition plans.'
      );
    }
  }

  // Extreme BMI safety check
  if (input.currentWeightKg && input.heightCm) {
    const bmiVal = calculateBmi(input.currentWeightKg, input.heightCm).bmi;
    if (bmiVal < 16.0) {
      guidanceFlags.push(
        'Severe Underweight Flag: Your current BMI is below 16.0. Standard commercial fitness plans are not suitable for clinical underweight management. Please consult an endocrinologist or physician.'
      );
    } else if (bmiVal >= 38.0) {
      guidanceFlags.push(
        'Medical Guidance Recommendation: For Class II/III obesity (BMI >= 38), standard commercial diet plans should be accompanied by medical supervision to monitor cardiovascular and joint health.'
      );
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    guidanceFlags,
  };
}

/**
 * Maps customer goal to database goal formats
 */
function normalizeGoal(goal: AssessmentFitnessGoal): string[] {
  switch (goal) {
    case 'weight_loss':
      return ['weight_loss'];
    case 'weight_gain':
      return ['weight_gain'];
    case 'recomp':
      return ['recomp'];
    case 'weight_maintenance':
      // Weight maintenance can match recomp protocols or maintenance plans
      return ['weight_maintenance', 'recomp', 'ramadan'];
    default:
      return [goal];
  }
}

/**
 * RECOMMENDATION ENGINE (Strictly follows Section 3):
 * Matches customer inputs against existing published products in the database.
 * DO NOT generate new diet plans.
 * DO NOT generate AI-created meal plans.
 * Uses administrator-defined suitability metadata.
 */
export function getRecommendedProducts(
  input: CustomerAssessmentInput,
  productsList?: DietProduct[]
): RecommendationMatchResult[] {
  const allProds = productsList || getAllProducts();
  
  // 1. Filter only published products
  const publishedProducts = allProds.filter((p) => p.isPublished);

  const matchedResults: RecommendationMatchResult[] = [];

  for (const product of publishedProducts) {
    const suitability = product.suitability || {};
    let isSuitable = true;
    const matchReasons: string[] = [];
    let score = 0;

    // --- A. Fitness Goal Matching ---
    // Administrator can configure suitableGoals array; fallback to product.goal
    const targetGoals = normalizeGoal(input.fitnessGoal);
    
    if (suitability.suitableGoals && suitability.suitableGoals.length > 0) {
      // Administrator explicitly configured goals for this product
      const hasGoalMatch = suitability.suitableGoals.some((g) => targetGoals.includes(g as any));
      if (!hasGoalMatch) {
        isSuitable = false;
        continue;
      }
      score += 40;
    } else {
      // Fallback: check base product.goal
      const hasGoalMatch = targetGoals.includes(product.goal);
      if (!hasGoalMatch) {
        isSuitable = false;
        continue;
      }
      score += 35;
    }

    const goalLabelMap: Record<AssessmentFitnessGoal, string> = {
      weight_loss: 'Weight Loss',
      weight_gain: 'Weight Gain',
      recomp: 'Body Recomposition',
      weight_maintenance: 'Weight Maintenance',
    };
    matchReasons.push(`Structured specifically for your ${goalLabelMap[input.fitnessGoal]} objective.`);

    // --- B. Current Weight Range (if defined by administrator) ---
    if (suitability.minCurrentWeightKg !== undefined && suitability.minCurrentWeightKg !== null) {
      if (input.currentWeightKg < suitability.minCurrentWeightKg) {
        isSuitable = false;
        continue;
      }
    }
    if (suitability.maxCurrentWeightKg !== undefined && suitability.maxCurrentWeightKg !== null) {
      if (input.currentWeightKg > suitability.maxCurrentWeightKg) {
        isSuitable = false;
        continue;
      }
    }

    // --- C. Target Weight Range (if defined by administrator) ---
    if (suitability.minTargetWeightKg !== undefined && suitability.minTargetWeightKg !== null) {
      if (input.targetWeightKg < suitability.minTargetWeightKg) {
        isSuitable = false;
        continue;
      }
    }
    if (suitability.maxTargetWeightKg !== undefined && suitability.maxTargetWeightKg !== null) {
      if (input.targetWeightKg > suitability.maxTargetWeightKg) {
        isSuitable = false;
        continue;
      }
    }

    // If weight ranges were defined and satisfied, give points and explain
    if (
      suitability.minCurrentWeightKg != null ||
      suitability.maxCurrentWeightKg != null ||
      suitability.minTargetWeightKg != null ||
      suitability.maxTargetWeightKg != null
    ) {
      score += 15;
      matchReasons.push(
        `Verified suitable for your current weight of ${input.currentWeightKg} kg and target weight of ${input.targetWeightKg} kg.`
      );
    } else {
      score += 10;
    }

    // --- D. Height Suitability (if defined by administrator) ---
    if (suitability.minHeightCm !== undefined && suitability.minHeightCm !== null) {
      if (input.heightCm < suitability.minHeightCm) {
        isSuitable = false;
        continue;
      }
    }
    if (suitability.maxHeightCm !== undefined && suitability.maxHeightCm !== null) {
      if (input.heightCm > suitability.maxHeightCm) {
        isSuitable = false;
        continue;
      }
    }

    // --- E. Age Suitability (if defined by administrator) ---
    if (suitability.minAge !== undefined && suitability.minAge !== null) {
      if (input.age < suitability.minAge) {
        isSuitable = false;
        continue;
      }
    }
    if (suitability.maxAge !== undefined && suitability.maxAge !== null) {
      if (input.age > suitability.maxAge) {
        isSuitable = false;
        continue;
      }
    }

    // --- F. Food Preference Matching ---
    // Customer selects: 'veg', 'non_veg', or 'eggetarian'
    const allowedFoodPrefs = suitability.suitableFoodPreferences && suitability.suitableFoodPreferences.length > 0
      ? suitability.suitableFoodPreferences
      : [product.foodPreference];

    let foodMatched = false;
    if (input.foodPreference === 'veg') {
      foodMatched = allowedFoodPrefs.includes('veg') || allowedFoodPrefs.includes('both');
      if (foodMatched) {
        matchReasons.push('Formulated with 100% vegetarian-compliant whole foods and plant protein sources.');
        score += allowedFoodPrefs.includes('veg') && !allowedFoodPrefs.includes('non_veg') ? 30 : 25;
      }
    } else if (input.foodPreference === 'non_veg') {
      foodMatched = allowedFoodPrefs.includes('non_veg') || allowedFoodPrefs.includes('both');
      if (foodMatched) {
        matchReasons.push('Includes lean poultry, fish and eggs to meet optimal non-vegetarian protein targets.');
        score += allowedFoodPrefs.includes('non_veg') && !allowedFoodPrefs.includes('veg') ? 30 : 25;
      }
    } else if (input.foodPreference === 'eggetarian') {
      // Eggetarians can consume eggs + vegetarian options
      foodMatched =
        allowedFoodPrefs.includes('eggetarian') ||
        allowedFoodPrefs.includes('veg') ||
        allowedFoodPrefs.includes('both') ||
        product.foodPreference === 'both' ||
        product.foodPreference === 'veg';
      if (foodMatched) {
        matchReasons.push('Provides high-protein egg and vegetarian combinations tailored to eggetarian diets.');
        score += 28;
      }
    }

    if (!foodMatched) {
      isSuitable = false;
      continue;
    }

    // --- G. Activity Level Suitability (if defined by administrator) ---
    if (suitability.suitableActivityLevels && suitability.suitableActivityLevels.length > 0) {
      const activityMatched = suitability.suitableActivityLevels.includes(input.activityLevel);
      if (!activityMatched) {
        isSuitable = false;
        continue;
      }
      const activityLabelMap = {
        low: 'light/sedentary routine',
        moderate: 'moderate active routine (3-4 workouts/wk)',
        high: 'high-intensity training & athlete volume',
      };
      matchReasons.push(`Calorie density calibrated for your ${activityLabelMap[input.activityLevel]}.`);
      score += 15;
    } else {
      score += 10;
    }

    // If passed all filters, add to matches
    if (isSuitable) {
      // Bestseller / Highly rated bonus
      if (product.isFeatured) score += 5;

      matchedResults.push({
        product,
        matchScore: Math.min(100, score),
        matchReasons,
      });
    }
  }

  // Sort matched results by score descending, then by review count / rating
  matchedResults.sort((a, b) => {
    if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
    return b.product.rating - a.product.rating;
  });

  return matchedResults;
}

/**
 * Stores customer assessment securely and safely with explicit consent.
 * Preserves privacy without leaking one user's assessment to another.
 */
export async function saveCustomerAssessment(
  input: CustomerAssessmentInput,
  matchedProductIds: string[],
  userId?: string
): Promise<SavedCustomerAssessment> {
  const assessment: SavedCustomerAssessment = {
    id: 'asmt_' + Math.random().toString(36).substring(2, 10),
    userId,
    input,
    matchedProductIds,
    createdAt: new Date().toISOString(),
  };

  // 1. Save in local session for instant retrieval & recalculation
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ASSESSMENT_SESSION_KEY, JSON.stringify(assessment));
    } catch (e) {
      console.error('Failed to store assessment locally:', e);
    }
  }

  // 2. Persist to Supabase if configured & consent given
  if (isSupabaseConfigured() && input.consentGiven) {
    try {
      await supabase.from('customer_assessments').insert({
        user_id: userId || null,
        current_weight_kg: input.currentWeightKg,
        target_weight_kg: input.targetWeightKg,
        height_cm: input.heightCm,
        age: input.age,
        fitness_goal: input.fitnessGoal,
        food_preference: input.foodPreference,
        activity_level: input.activityLevel,
        consent_given: input.consentGiven,
        recommended_product_ids: matchedProductIds,
      });
    } catch (e) {
      console.warn('Supabase assessment insertion notice:', e);
    }
  }

  return assessment;
}

/**
 * Retrieves the currently active assessment session from storage (if any)
 */
export function getSavedAssessment(): SavedCustomerAssessment | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(ASSESSMENT_SESSION_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse saved assessment:', e);
  }
  return null;
}

/**
 * Clears the active assessment session
 */
export function clearSavedAssessment(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(ASSESSMENT_SESSION_KEY);
  } catch (e) {
    console.error('Failed to clear assessment:', e);
  }
}

