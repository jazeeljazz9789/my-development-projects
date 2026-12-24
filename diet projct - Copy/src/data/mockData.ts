import { Category, DietProduct, Review, Coupon } from '@/types';

export const INITIAL_CATEGORIES: Category[] = [
  {
    id: 'cat-weight-loss',
    slug: 'weight-loss',
    name: 'Weight Loss',
    description: 'Calorie-controlled, nutrient-dense nutrition frameworks designed for steady, sustainable fat loss without muscle degradation or chronic hunger.',
    imageUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200&auto=format&fit=crop',
    itemCount: 6,
    sortOrder: 1,
  },
  {
    id: 'cat-weight-gain',
    slug: 'weight-gain',
    name: 'Weight Gain',
    description: 'Clean hypercaloric blueprints focused on quality lean mass gains, metabolic health, and muscle hypertrophy without excessive visceral fat accumulation.',
    imageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=1200&auto=format&fit=crop',
    itemCount: 5,
    sortOrder: 2,
  },
  {
    id: 'cat-recomp',
    slug: 'body-recomposition',
    name: 'Body Recomposition',
    description: 'Precision macro cycling and nutrient timing designed to simultaneously burn subcutaneous fat while building dense athletic muscle tissue.',
    imageUrl: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200&auto=format&fit=crop',
    itemCount: 4,
    sortOrder: 3,
  },
  {
    id: 'cat-ramadan',
    slug: 'ramadan-nutrition',
    name: 'Ramadan Nutrition',
    description: 'Optimized fasting protocols for Ramadan. Maintain muscle fullness, sustain peak workout energy, and balance electrolytes between Suhoor and Iftar.',
    imageUrl: 'https://images.unsplash.com/photo-1584466977773-e625c37cdd50?q=80&w=1200&auto=format&fit=crop',
    itemCount: 5,
    sortOrder: 4,
  },
];

export const INITIAL_PRODUCTS: DietProduct[] = [
  // WEIGHT LOSS
  {
    id: 'prod-wl-01',
    slug: '7-day-weight-loss-kickstart-plan',
    title: '7-Day Weight Loss Kickstart Plan',
    categoryId: 'cat-weight-loss',
    categoryName: 'Weight Loss',
    goal: 'weight_loss',
    durationDays: 7,
    durationLabel: '7 Days',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'Rapid water-weight shedding and digestion reset with easy meal prep and high-satiety ingredients.',
    fullDescription: 'The 7-Day Weight Loss Kickstart Plan is a scientifically structured protocol designed to reset metabolic momentum, flush excess fluid retention, and eliminate sugar cravings. Formulated by clinical nutritionists, this 7-day blueprint emphasizes gut-friendly fiber, optimal lean proteins, and strategic carbohydrate tapering. Complete with day-by-day recipes, exact gram measurements, and swap options.',
    originalPrice: 799,
    sellingPrice: 499,
    discountPercentage: 38,
    coverImage: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 16,
    dailyCaloriesTarget: '1,450 – 1,600 kcal (Gender/weight adjusted tier included)',
    mealStructure: '3 Main Balanced Meals + 1 Satiety-Boosting Snack + Hydration Protocol',
    suitableFor: [
      'Individuals experiencing a weight loss plateau',
      'Anyone seeking an actionable, short-term nutritional detox',
      'Beginners wanting an easy-to-follow introductory plan',
    ],
    whatsIncluded: [
      'Complete 7-day structured meal timetable',
      'Vegetarian and Non-Vegetarian swap list',
      'Comprehensive grocery shopping guide',
      'Digestive tea and hydration timing protocol',
      'Printable daily adherence tracker',
    ],
    sampleMeals: [
      {
        mealTime: 'Suhoor / Breakfast',
        title: 'Spinach & Scrambled Egg Whites with Spiced Oats',
        calories: 380,
        macros: { protein: '32g', carbs: '36g', fats: '10g' },
        description: '3 whole eggs/whites blend sautéed with baby spinach, alongside slow-cooked rolled oats flavored with Ceylon cinnamon.'
      },
      {
        mealTime: 'Lunch',
        title: 'Grilled Herb Chicken (or Paneer) Quinoa Bowl',
        calories: 450,
        macros: { protein: '40g', carbs: '42g', fats: '12g' },
        description: '150g seasoned grilled chicken breast or grilled low-fat paneer, fluffy quinoa, cucumber ribbons, and lemon-tahini drizzle.'
      },
      {
        mealTime: 'Dinner',
        title: 'Steamed Fish Fillet / Tofu with Wok Vegetables',
        calories: 360,
        macros: { protein: '34g', carbs: '24g', fats: '8g' },
        description: 'Delicately seasoned fillet or pan-seared firm tofu with broccoli, bell peppers, and zucchini in light ginger tamari sauce.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Week 1 Focus: Caloric deficit baseline with potassium-rich whole foods to optimize electrolyte balance and accelerate adipose oxidation.',
    healthWarnings: [
      'Not intended for pregnant or lactating mothers.',
      'Individuals with chronic renal diseases should consult their nephrologist prior to high-protein intake.',
      'Ensure adequate daily fluid consumption (minimum 3.0 liters).'
    ],
    suitability: {
        "suitableGoals": [
            "weight_loss"
        ],
        "minCurrentWeightKg": 50,
        "maxCurrentWeightKg": 140,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 130,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 18,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 124,
    salesCount: 840,
    createdAt: '2025-01-15T10:00:00Z',
  },
  {
    id: 'prod-wl-02',
    slug: '30-day-sustainable-weight-loss-plan',
    title: '30-Day Sustainable Weight Loss Plan',
    categoryId: 'cat-weight-loss',
    categoryName: 'Weight Loss',
    goal: 'weight_loss',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'Our flagship month-long fat loss roadmap featuring progressive macro adaptation and dining out survival guidelines.',
    fullDescription: 'Our best-selling 30-Day Sustainable Weight Loss Plan focuses on permanent lifestyle transformation rather than crash dieting. Through 4 distinct weekly progressive phases, you transition from establishing a 20% caloric deficit to strategic calorie cycling. Every meal is designed with high volume, thermogenic spices, and micronutrient density to eliminate hunger while preserving metabolic speed.',
    originalPrice: 1999,
    sellingPrice: 999,
    discountPercentage: 50,
    coverImage: 'https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 38,
    dailyCaloriesTarget: '1,500 – 1,750 kcal with weekly refeed guidelines',
    mealStructure: '4 Structured Feed Windows (Breakfast, Lunch, Pre-Workout, Dinner)',
    suitableFor: [
      'Individuals aiming to shed 3-6 kg in a healthy, controlled month',
      'Office professionals needing batch-cooking prep systems',
      'Anyone who has failed with unsustainable crash diets'
    ],
    whatsIncluded: [
      '4 distinct weekly meal plans (28 days + refeed protocol)',
      'Dining out and restaurant survival guide with macro conversions',
      'Meal prep Sunday checklist and batch cooking blueprint',
      'Macro substitution table with 60+ ingredients',
      'Progress metrics logsheet and measurement protocol'
    ],
    sampleMeals: [
      {
        mealTime: 'Breakfast',
        title: 'Overnight Chia Greek Yogurt High-Protein Parfait',
        calories: 390,
        macros: { protein: '35g', carbs: '38g', fats: '10g' },
        description: 'Hung curd or Greek yogurt layered with soaked chia seeds, crushed almonds, whey protein, and wild blueberries.'
      },
      {
        mealTime: 'Lunch',
        title: 'Spiced Lentil (Dal) & Chicken / Paneer Brown Rice Plate',
        calories: 480,
        macros: { protein: '42g', carbs: '50g', fats: '12g' },
        description: 'Yellow moong dal, 130g lean protein source, steamed brown basmati rice, and a crisp raw kachumber salad.'
      },
      {
        mealTime: 'Evening Snack',
        title: 'Roasted Makhana & Roasted Chana Trail Mix',
        calories: 160,
        macros: { protein: '9g', carbs: '22g', fats: '4g' },
        description: 'Lightly roasted fox nuts and spiced roasted chickpeas with green tea.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Phase 1: Establishing the Baseline. Phase 2: Metabolic Optimization. Phase 3: The Mid-Cycle Refeed. Phase 4: Long-term Maintenance Transition.',
    healthWarnings: [
      'Not a substitute for personalized medical nutrition therapy.',
      'Diabetics taking insulin must monitor glucose levels closely as carbohydrate intake is moderated.'
    ],
    suitability: {
        "suitableGoals": [
            "weight_loss"
        ],
        "minCurrentWeightKg": 50,
        "maxCurrentWeightKg": 160,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 140,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 18,
        "maxAge": 70,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 312,
    salesCount: 1650,
    createdAt: '2025-01-10T10:00:00Z',
  },
  {
    id: 'prod-wl-03',
    slug: 'vegetarian-weight-loss-plan',
    title: 'Vegetarian Weight Loss Plan',
    categoryId: 'cat-weight-loss',
    categoryName: 'Weight Loss',
    goal: 'weight_loss',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'veg',
    budgetLevel: 'standard',
    shortDescription: '100% plant-friendly, paneer, tofu, soya, and legume plan crafted to hit high protein without extra calories.',
    fullDescription: 'Hitting 100g+ protein on a vegetarian deficit is notoriously difficult because standard vegetarian staples (lentils, chickpeas) come with significant carbohydrate content. This plan solves that formula. Developed with plant protein pairing, low-fat paneer, organic tofu, soy granules, and micronutrient fortifications (B12 and Iron guidance included).',
    originalPrice: 1499,
    sellingPrice: 899,
    discountPercentage: 40,
    coverImage: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 32,
    dailyCaloriesTarget: '1,500 – 1,650 kcal (High Protein: 110g – 130g protein daily)',
    mealStructure: '3 Main Protein-Dense Meals + 2 Targeted Snacks',
    suitableFor: [
      'Lacto-vegetarians and ovo-vegetarians',
      'Fitness enthusiasts struggling to meet daily protein without meat',
      'Individuals wanting to reduce cholesterol and saturated fats'
    ],
    whatsIncluded: [
      '30-day vegetarian meal calendar',
      'Complete amino acid profiling and food combination charts',
      'Low-carb vegetarian roti recipes (almond & flax seed blends)',
      'Calcium and B12 vegetarian supplementation roadmap',
      'Full monthly grocery shopping list'
    ],
    sampleMeals: [
      {
        mealTime: 'Lunch',
        title: 'Soya Chunk Tikka Masala with Multigrain Flatbread',
        calories: 440,
        macros: { protein: '42g', carbs: '45g', fats: '10g' },
        description: 'Nutritious defatted soya chunks marinated in hung curd and tandoori spices, cooked with onion-tomato gravy.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Plant Synergy: Combining pulses with whole grains ensures complete branched-chain amino acid synthesis while maintaining optimal insulin sensitivity.',
    healthWarnings: [
      'Contains soy and dairy products. Check ingredient list for allergens.',
      'Consult physician if thyroid conditions require moderation of goitrogens.'
    ],
    suitability: {
        "suitableGoals": [
            "weight_loss"
        ],
        "minCurrentWeightKg": 48,
        "maxCurrentWeightKg": 150,
        "minTargetWeightKg": 42,
        "maxTargetWeightKg": 130,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 18,
        "maxAge": 70,
        "suitableFoodPreferences": [
            "veg",
            "eggetarian"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 98,
    salesCount: 610,
    createdAt: '2025-01-20T10:00:00Z',
  },
  {
    id: 'prod-wl-04',
    slug: 'non-vegetarian-weight-loss-plan',
    title: 'Non-Vegetarian Weight Loss Plan',
    categoryId: 'cat-weight-loss',
    categoryName: 'Weight Loss',
    goal: 'weight_loss',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'non_veg',
    budgetLevel: 'standard',
    shortDescription: 'High-protein, lean poultry, fish, and egg meal structures designed for maximum thermogenic calorie burning.',
    fullDescription: 'Harness the thermic effect of food (TEF) with this lean meat, poultry, and egg-centered fat loss program. Protein requires up to 30% of its caloric value simply to digest. This plan leverages lean chicken breast, white fish fillets, and whole eggs with low-glycemic carbs to accelerate fat reduction while keeping training volume high.',
    originalPrice: 1499,
    sellingPrice: 899,
    discountPercentage: 40,
    coverImage: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 34,
    dailyCaloriesTarget: '1,550 – 1,750 kcal (Protein: 140g – 160g daily)',
    mealStructure: '4 Protein-Fueled Meals per day',
    suitableFor: [
      'Non-vegetarians engaged in weight training or HIIT',
      'People seeking maximum muscle definition and vascularity',
      'Athletes needing accelerated fat oxidation'
    ],
    whatsIncluded: [
      '30-day non-vegetarian weekly rotations',
      'Low-oil meat marination masterclass PDF section',
      'Lean cut selection guide (avoiding high-fat butcher cuts)',
      'Weekly grocery list organized by meat counters & produce'
    ],
    sampleMeals: [
      {
        mealTime: 'Dinner',
        title: 'Tandoori Grilled Chicken Skewers with Mint Labneh',
        calories: 410,
        macros: { protein: '46g', carbs: '18g', fats: '12g' },
        description: 'Lean chicken tenderloins charred with mustard oil and turmeric, paired with garlic cucumber labneh.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Thermic Strategy: Lean poultry drives higher metabolic thermogenesis than starchy carbs, preserving baseline BMR during caloric deficits.',
    healthWarnings: [
      'Ensure all poultry and meats are cooked thoroughly to recommended internal temperatures.'
    ],
    suitability: {
        "suitableGoals": [
            "weight_loss"
        ],
        "minCurrentWeightKg": 50,
        "maxCurrentWeightKg": 160,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 140,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 18,
        "maxAge": 70,
        "suitableFoodPreferences": [
            "non_veg",
            "eggetarian"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 145,
    salesCount: 780,
    createdAt: '2025-01-22T10:00:00Z',
  },
  {
    id: 'prod-wl-05',
    slug: 'budget-friendly-weight-loss-plan',
    title: 'Budget-Friendly Weight Loss Plan',
    categoryId: 'cat-weight-loss',
    categoryName: 'Weight Loss',
    goal: 'weight_loss',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'both',
    budgetLevel: 'budget',
    shortDescription: 'Affordable, locally available staples under ₹150/day. No exotic superfoods or expensive supplements needed.',
    fullDescription: 'Proving that effective fitness nutrition does not require expensive avocados, salmon, or imported supplements. This blueprint relies on local wholesale staples: eggs, peanuts, seasonal greens, whole lentils, oats, and regional spices. Total daily food cost comes to under ₹150 while hitting full macro and micro targets.',
    originalPrice: 999,
    sellingPrice: 599,
    discountPercentage: 40,
    coverImage: 'https://images.unsplash.com/photo-1505253758473-96b3d5ebcd96?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 26,
    dailyCaloriesTarget: '1,500 – 1,700 kcal',
    mealStructure: '3 Budget-Optimized Whole Food Meals + 1 Snack',
    suitableFor: [
      'College students and young professionals',
      'Budget-conscious families',
      'Anyone wanting simple, no-fuss Indian pantry staples'
    ],
    whatsIncluded: [
      '30-day budget meal plan with daily cost breakdowns',
      'Bulk purchasing shopping guide for local bazaars',
      'Zero-waste cooking techniques'
    ],
    sampleMeals: [
      {
        mealTime: 'Lunch',
        title: 'Egg Curry with Steamed Rice and Cabbage Stir Fry',
        calories: 450,
        macros: { protein: '26g', carbs: '52g', fats: '14g' },
        description: '3 hard-boiled eggs in rustic spiced onion tomato gravy with seasonal sauteed greens.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Cost Optimization: Protein grams per rupee calculated across all Indian staples for maximum financial and nutritional yield.',
    healthWarnings: ['Standard allergen warnings for eggs, peanuts, and dairy.'],
    suitability: {
        "suitableGoals": [
            "weight_loss"
        ],
        "minCurrentWeightKg": 45,
        "maxCurrentWeightKg": 150,
        "minTargetWeightKg": 40,
        "maxTargetWeightKg": 130,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 16,
        "maxAge": 70,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 210,
    salesCount: 1120,
    createdAt: '2025-01-25T10:00:00Z',
  },
  {
    id: 'prod-wl-06',
    slug: 'south-indian-weight-loss-plan',
    title: 'South Indian Weight Loss Plan',
    categoryId: 'cat-weight-loss',
    categoryName: 'Weight Loss',
    goal: 'weight_loss',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'Idli, dosa, sambar, rasam, and coconut rebalanced with high-protein adaptations for sustainable fat loss.',
    fullDescription: 'Enjoy the heritage of South Indian cuisine without sabotaging your fat loss targets. Traditional South Indian meals are often carbohydrate-heavy; this guide modifies the batter ratios (black gram dal dominance, oats idli, red rice dosa) and pairs them with high-protein sambars, steamed fish/paneer poriyals, and antioxidant rasam.',
    originalPrice: 1299,
    sellingPrice: 799,
    discountPercentage: 38,
    coverImage: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 30,
    dailyCaloriesTarget: '1,500 – 1,650 kcal',
    mealStructure: '3 Traditional South Indian Meals + 1 Filter Coffee Fuel Snack',
    suitableFor: [
      'South Indian food lovers worldwide',
      'People who want culturally familiar home meals',
      'Those wanting gut-healthy fermented foods'
    ],
    whatsIncluded: [
      'Modified fermented batter recipes with lower glycemic load',
      'High-protein Sambar & Sundal guide',
      'Coconut moderation and portioning techniques'
    ],
    sampleMeals: [
      {
        mealTime: 'Breakfast',
        title: 'Sprouted Moong Dosa with High-Protein Coconut-Chana Chutney',
        calories: 360,
        macros: { protein: '22g', carbs: '44g', fats: '9g' },
        description: 'Crisp green moong crepes served with roasted Bengal gram and fresh curry leaves chutney.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Fermentation Advantage: Natural probiotic cultures in fermented batters support gut microbiome diversity and reduce visceral inflammation.',
    healthWarnings: ['Mindful sodium monitoring recommended for hypertensive individuals.'],
    suitability: {
        "suitableGoals": [
            "weight_loss"
        ],
        "minCurrentWeightKg": 45,
        "maxCurrentWeightKg": 140,
        "minTargetWeightKg": 40,
        "maxTargetWeightKg": 125,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 18,
        "maxAge": 75,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 168,
    salesCount: 920,
    createdAt: '2025-01-28T10:00:00Z',
  },

  // WEIGHT GAIN
  {
    id: 'prod-wg-01',
    slug: '30-day-healthy-weight-gain-plan',
    title: '30-Day Healthy Weight Gain Plan',
    categoryId: 'cat-weight-gain',
    categoryName: 'Weight Gain',
    goal: 'weight_gain',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'A calibrated 500 kcal surplus plan with calorie-dense healthy fats, complex carbs, and digestive enzymes.',
    fullDescription: 'Gaining weight properly requires an intelligent calorie surplus, not "dirty bulking" with junk foods that ruin blood lipid markers. This 30-Day blueprint supplies clean energy through nut butters, whole grains, cold-pressed oils, and lean protein to foster cellular growth and muscle hypertrophy.',
    originalPrice: 1999,
    sellingPrice: 999,
    discountPercentage: 50,
    coverImage: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 36,
    dailyCaloriesTarget: '2,800 – 3,200 kcal surplus',
    mealStructure: '4 High-Calorie Main Meals + 2 Nutrient-Dense Shakes',
    suitableFor: [
      'Hardgainers and naturally lean individuals with high metabolisms',
      'Athletes needing to move up a weight class',
      'Individuals recovering from illnesses requiring healthy mass gain'
    ],
    whatsIncluded: [
      '30-day progressive surplus meal program',
      'Homemade 800-calorie clean mass gainer shake recipes',
      'Digestive support protocol to prevent bloating and sluggishness',
      'Comprehensive grocery shopping guide'
    ],
    sampleMeals: [
      {
        mealTime: 'Post-Workout Shake',
        title: 'Banana Peanut Butter Monster Mass Smoothie',
        calories: 720,
        macros: { protein: '45g', carbs: '85g', fats: '24g' },
        description: '2 bananas, 40g natural peanut butter, whole milk or almond milk, rolled oats, and whey protein.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Caloric Density Science: Liquid calories strategically placed post-workout maximize glycogen repletion without blunting appetite for subsequent meals.',
    healthWarnings: ['Individuals with lactose sensitivity should utilize the included dairy-free milk alternatives.'],
    suitability: {
        "suitableGoals": [
            "weight_gain"
        ],
        "minCurrentWeightKg": 40,
        "maxCurrentWeightKg": 90,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 110,
        "minHeightCm": 145,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 220,
    salesCount: 1180,
    createdAt: '2025-02-01T10:00:00Z',
  },
  {
    id: 'prod-wg-02',
    slug: 'vegetarian-weight-gain-plan',
    title: 'Vegetarian Weight Gain Plan',
    categoryId: 'cat-weight-gain',
    categoryName: 'Weight Gain',
    goal: 'weight_gain',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'veg',
    budgetLevel: 'standard',
    shortDescription: 'High-density plant proteins, paneer, dry fruits, and healthy whole fats for vegetarian muscle building.',
    fullDescription: 'Vegetarian hardgainers often struggle to consume adequate volume without feeling bloated. This plan leverages high-density caloric sources such as full-cream paneer, cashews, soaked almonds, dates, ghee, and whole milk to reach 3,000+ kcal comfortably.',
    originalPrice: 1599,
    sellingPrice: 899,
    discountPercentage: 44,
    coverImage: 'https://images.unsplash.com/photo-1543339308-43e59d6b73a6?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 30,
    dailyCaloriesTarget: '2,700 – 3,100 kcal (120g – 140g protein)',
    mealStructure: '4 Meals + 2 Caloric Booster Snacks',
    suitableFor: [
      'Vegetarians looking to build muscle and increase body weight',
      'Active athletes needing clean sustained energy'
    ],
    whatsIncluded: [
      'Vegetarian caloric density handbook',
      'Dry fruit and seed butter blending instructions',
      'Full monthly grocery shopping list'
    ],
    sampleMeals: [
      {
        mealTime: 'Dinner',
        title: 'Paneer Bhurji with Ghee Parathas & Jaggery Curd',
        calories: 780,
        macros: { protein: '38g', carbs: '75g', fats: '35g' },
        description: '150g spiced cottage cheese scrambled with peas, paired with two light ghee-brushed flatbreads.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Nutrient Timing: Pairing dairy casein with slow-digesting healthy fats before bedtime sustains nitrogen retention across sleep cycles.',
    healthWarnings: ['Contains nuts and dairy.'],
    suitability: {
        "suitableGoals": [
            "weight_gain"
        ],
        "minCurrentWeightKg": 40,
        "maxCurrentWeightKg": 85,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 105,
        "minHeightCm": 145,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "veg",
            "eggetarian"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 88,
    salesCount: 490,
    createdAt: '2025-02-03T10:00:00Z',
  },
  {
    id: 'prod-wg-03',
    slug: 'non-vegetarian-weight-gain-plan',
    title: 'Non-Vegetarian Weight Gain Plan',
    categoryId: 'cat-weight-gain',
    categoryName: 'Weight Gain',
    goal: 'weight_gain',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'non_veg',
    budgetLevel: 'standard',
    shortDescription: 'Whole eggs, chicken thighs, fish, and red meat balanced with complex carbs for rapid lean bulking.',
    fullDescription: 'Maximize protein synthesis and hormonal baseline health with chicken thighs, whole eggs, salmon, and lean mutton paired with complex tubers and basmati rice. Designed specifically to pair with heavy resistance training.',
    originalPrice: 1599,
    sellingPrice: 899,
    discountPercentage: 44,
    coverImage: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 32,
    dailyCaloriesTarget: '2,900 – 3,300 kcal (160g – 180g protein)',
    mealStructure: '4 Big Meals + 1 Workout Fuel Shake',
    suitableFor: ['Strength athletes, powerlifters, and gym-goers in a bulking phase'],
    whatsIncluded: ['30-day high-calorie meat rotation', 'Marination and meal prepping guide', 'Grocery list'],
    sampleMeals: [
      {
        mealTime: 'Lunch',
        title: 'Chicken Thigh Biryani Style Bowl with Boiled Eggs',
        calories: 820,
        macros: { protein: '55g', carbs: '88g', fats: '28g' },
        description: 'Juicy spiced chicken cuts cooked with aromatic basmati rice, paired with 2 whole boiled eggs.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Hypertrophic Surplus: Balanced dietary fats promote optimal testosterone production essential for lean tissue accumulation.',
    healthWarnings: ['Regular lipid profile checks advised when consuming whole eggs and meats regularly.'],
    suitability: {
        "suitableGoals": [
            "weight_gain"
        ],
        "minCurrentWeightKg": 42,
        "maxCurrentWeightKg": 95,
        "minTargetWeightKg": 48,
        "maxTargetWeightKg": 115,
        "minHeightCm": 145,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "non_veg",
            "eggetarian"
        ],
        "suitableActivityLevels": [
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 110,
    salesCount: 650,
    createdAt: '2025-02-05T10:00:00Z',
  },
  {
    id: 'prod-wg-04',
    slug: 'budget-friendly-weight-gain-plan',
    title: 'Budget-Friendly Weight Gain Plan',
    categoryId: 'cat-weight-gain',
    categoryName: 'Weight Gain',
    goal: 'weight_gain',
    durationDays: 30,
    durationLabel: '30 Days',
    foodPreference: 'both',
    budgetLevel: 'budget',
    shortDescription: 'Peanut butter, eggs, bananas, oats, and whole milk mass building on under ₹180/day.',
    fullDescription: 'A no-nonsense bulking plan designed for maximum calorie and protein efficiency per rupee. Built on inexpensive whole food titans: bananas, peanuts, whole eggs, whole milk, oats, and potatoes.',
    originalPrice: 999,
    sellingPrice: 599,
    discountPercentage: 40,
    coverImage: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 24,
    dailyCaloriesTarget: '2,750 – 3,000 kcal',
    mealStructure: '3 Main Meals + 2 Budget Mass Boosters',
    suitableFor: ['College students, beginners, budget gym-goers'],
    whatsIncluded: ['30-day budget mass meal calendar', 'Homemade mass gainer recipes under ₹40/serving', 'Grocery guide'],
    sampleMeals: [
      {
        mealTime: 'Snack',
        title: 'Roasted Peanut & Banana Mash Toast',
        calories: 520,
        macros: { protein: '20g', carbs: '65g', fats: '22g' },
        description: 'Thick whole wheat slices slathered with homemade crushed peanut paste and sliced bananas.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Rupee-per-Calorie Index: Learn how 100g of roasted peanuts yields 567 kcal and 26g protein at a fraction of protein powder prices.',
    healthWarnings: ['Peanut allergen warning.'],
    suitability: {
        "suitableGoals": [
            "weight_gain"
        ],
        "minCurrentWeightKg": 40,
        "maxCurrentWeightKg": 85,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 105,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 16,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 156,
    salesCount: 880,
    createdAt: '2025-02-08T10:00:00Z',
  },
  {
    id: 'prod-wg-05',
    slug: 'muscle-building-nutrition-plan',
    title: 'Muscle-Building Nutrition Plan',
    categoryId: 'cat-weight-gain',
    categoryName: 'Weight Gain',
    goal: 'weight_gain',
    durationDays: 60,
    durationLabel: '60 Days',
    foodPreference: 'both',
    budgetLevel: 'premium',
    shortDescription: 'Our premier 60-day hypertrophy blueprint featuring leucine threshold triggers and peri-workout fueling.',
    fullDescription: 'The ultimate nutrition framework for serious natural lifters. Features precise leucine thresholds (3g per feeding) to stimulate mTOR and muscle protein synthesis, peri-workout intra-carbohydrate protocols, and deload nutrition strategies.',
    originalPrice: 2499,
    sellingPrice: 1299,
    discountPercentage: 48,
    coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 52,
    dailyCaloriesTarget: '3,000 – 3,400 kcal (Optimized for progressive overload)',
    mealStructure: '5 Precise Feeding Windows (Including Intra-Workout)',
    suitableFor: ['Intermediate to advanced weight lifters, bodybuilders, competitive athletes'],
    whatsIncluded: [
      '60-day progressive surplus meal charts',
      'Leucine & amino acid optimization handbook',
      'Peri-workout fueling strategy guide',
      'Rest day vs Training day carbohydrate cycling'
    ],
    sampleMeals: [
      {
        mealTime: 'Intra/Post-Workout',
        title: 'Dextrose/Cream of Rice & Whey Isolate Slurry',
        calories: 450,
        macros: { protein: '38g', carbs: '72g', fats: '2g' },
        description: 'Fast-digesting complex rice carbohydrate with high-purity protein isolate for rapid glycogen restoration.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'mTOR Triggering: Ensuring each meal reaches the critical leucine threshold triggers maximum anabolic adaptation following resistance exercise.',
    healthWarnings: ['For healthy adults engaging in intense resistance training.'],
    suitability: {
        "suitableGoals": [
            "weight_gain",
            "recomp"
        ],
        "minCurrentWeightKg": 50,
        "maxCurrentWeightKg": 105,
        "minTargetWeightKg": 55,
        "maxTargetWeightKg": 120,
        "minHeightCm": 150,
        "maxHeightCm": 220,
        "minAge": 18,
        "maxAge": 60,
        "suitableFoodPreferences": [
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "high"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 5.0,
    reviewCount: 184,
    salesCount: 940,
    createdAt: '2025-02-10T10:00:00Z',
  },

  // BODY RECOMPOSITION
  {
    id: 'prod-rc-01',
    slug: 'beginner-body-recomposition-plan',
    title: 'Beginner Body Recomposition Plan',
    categoryId: 'cat-recomp',
    categoryName: 'Body Recomposition',
    goal: 'recomp',
    durationDays: 45,
    durationLabel: '45 Days',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'Take advantage of newbie gains. Burn body fat while packing on your first 3-5 kg of athletic muscle.',
    fullDescription: 'Beginners have the rare physiological ability to lose fat and build muscle simultaneously. This 45-Day Beginner Recomposition Plan coordinates slight isocaloric or mild deficit eating with high protein density to fuel your first major physical transformation.',
    originalPrice: 1999,
    sellingPrice: 1199,
    discountPercentage: 40,
    coverImage: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 40,
    dailyCaloriesTarget: 'Maintenance -5% (High Protein: 2.0g/kg bodyweight)',
    mealStructure: '3 Balanced Meals + 1 Pre/Post Training Fuel Snack',
    suitableFor: ['Beginners in their first 1-2 years of training, or returning from a long layoff'],
    whatsIncluded: ['45-day recomp timetable', 'Body measurements tracking sheet', 'Workout nutrition timing guide'],
    sampleMeals: [
      {
        mealTime: 'Dinner',
        title: 'Sesame Glazed Salmon (or Paneer) with Sweet Potato Wedges',
        calories: 520,
        macros: { protein: '42g', carbs: '48g', fats: '16g' },
        description: 'Heart-healthy omega-3 rich protein served with roasted sweet potato and steamed asparagus.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'The Recomp Window: Beginners can synthesize muscle tissue from endogenous fat stores when protein intake is optimized at 2.0g/kg.',
    healthWarnings: ['Ensure proper rest and 7-8 hours sleep for neuroendocrine recovery.'],
    suitability: {
        "suitableGoals": [
            "recomp",
            "weight_maintenance"
        ],
        "minCurrentWeightKg": 48,
        "maxCurrentWeightKg": 120,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 115,
        "minHeightCm": 140,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 175,
    salesCount: 890,
    createdAt: '2025-02-12T10:00:00Z',
  },
  {
    id: 'prod-rc-02',
    slug: 'intermediate-body-recomposition-plan',
    title: 'Intermediate Body Recomposition Plan',
    categoryId: 'cat-recomp',
    categoryName: 'Body Recomposition',
    goal: 'recomp',
    durationDays: 60,
    durationLabel: '60 Days',
    foodPreference: 'both',
    budgetLevel: 'premium',
    shortDescription: 'Advanced calorie cycling: surplus on heavy lifting days, targeted deficit on rest and recovery days.',
    fullDescription: 'For experienced lifters who have reached a plateau. This protocol uses sophisticated carbohydrate and calorie cycling: +15% calories on primary compound training days to stimulate recovery, and -20% calories on non-lifting days to induce fat oxidation.',
    originalPrice: 2499,
    sellingPrice: 1399,
    discountPercentage: 44,
    coverImage: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 48,
    dailyCaloriesTarget: 'Training Days: 2,400 kcal | Rest Days: 1,800 kcal',
    mealStructure: 'Dual Meal Plan (Training Day Plan vs Rest Day Plan)',
    suitableFor: ['Lifters with 2+ years consistent training seeking muscle definition without cutting volume'],
    whatsIncluded: ['Dual Training/Rest Day 60-day schedule', 'Carbohydrate cycling calculator', 'Creatine and electrolyte strategy'],
    sampleMeals: [
      {
        mealTime: 'Training Day Lunch',
        title: 'High-Carb BBQ Chicken Bowl with Jasmine Rice',
        calories: 640,
        macros: { protein: '50g', carbs: '85g', fats: '10g' },
        description: 'Replenishing intramuscular glycogen to power through heavy squat and deadlift training sessions.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Calorie Partitioning: Shifting nutrient intake around the 4-hour peri-workout window shifts nutrient partitioning toward muscle tissue rather than adipocytes.',
    healthWarnings: ['Requires diligent adherence to training schedule and nutrition synchronization.'],
    suitability: {
        "suitableGoals": [
            "recomp",
            "weight_maintenance"
        ],
        "minCurrentWeightKg": 52,
        "maxCurrentWeightKg": 115,
        "minTargetWeightKg": 50,
        "maxTargetWeightKg": 110,
        "minHeightCm": 145,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 60,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 5.0,
    reviewCount: 140,
    salesCount: 680,
    createdAt: '2025-02-15T10:00:00Z',
  },
  {
    id: 'prod-rc-03',
    slug: 'vegetarian-recomposition-plan',
    title: 'Vegetarian Recomposition Plan',
    categoryId: 'cat-recomp',
    categoryName: 'Body Recomposition',
    goal: 'recomp',
    durationDays: 45,
    durationLabel: '45 Days',
    foodPreference: 'veg',
    budgetLevel: 'standard',
    shortDescription: 'Recomp on pure vegetarian nutrition using high-protein paneer, sprouts, whey, and macro-timed carbs.',
    fullDescription: 'Body recomposition made simple for vegetarians. Balances clean complete plant proteins with healthy fats while keeping total carbohydrates timed strictly around high-intensity physical output.',
    originalPrice: 1799,
    sellingPrice: 1099,
    discountPercentage: 39,
    coverImage: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 36,
    dailyCaloriesTarget: 'Maintenance ±100 kcal (High Protein: 130g daily)',
    mealStructure: '4 Protein-Timed Meals',
    suitableFor: ['Vegetarian lifters wanting visible abdominal definition and lean athletic density'],
    whatsIncluded: ['45-day vegetarian recomp framework', 'Plant protein pairing sheet', 'Grocery shopping planner'],
    sampleMeals: [
      {
        mealTime: 'Lunch',
        title: 'Grilled Tofu & Quinoa Buddha Bowl with Avocado',
        calories: 490,
        macros: { protein: '36g', carbs: '45g', fats: '18g' },
        description: 'Golden pan-roasted organic tofu cubes over seasoned tri-color quinoa and fresh garden greens.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Complete Protein Stacking: Learn how combining hemps, seeds, legumes, and dairy delivers a complete amino acid profile.',
    healthWarnings: ['Standard soy and dairy allergen precautions apply.'],
    suitability: {
        "suitableGoals": [
            "recomp",
            "weight_maintenance"
        ],
        "minCurrentWeightKg": 48,
        "maxCurrentWeightKg": 110,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 105,
        "minHeightCm": 140,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "veg",
            "eggetarian"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 82,
    salesCount: 420,
    createdAt: '2025-02-18T10:00:00Z',
  },
  {
    id: 'prod-rc-04',
    slug: 'non-vegetarian-recomposition-plan',
    title: 'Non-Vegetarian Recomposition Plan',
    categoryId: 'cat-recomp',
    categoryName: 'Body Recomposition',
    goal: 'recomp',
    durationDays: 45,
    durationLabel: '45 Days',
    foodPreference: 'non_veg',
    budgetLevel: 'standard',
    shortDescription: 'Targeted fat loss and hypertrophy protocol powered by turkey, fish, chicken, and egg whites.',
    fullDescription: 'The precision lean recomp system for meat eaters. Focuses on ultra-lean protein cuts that maximize the muscle protein synthesis signaling threshold without overflowing daily fat calories.',
    originalPrice: 1799,
    sellingPrice: 1099,
    discountPercentage: 39,
    coverImage: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 38,
    dailyCaloriesTarget: 'Maintenance -10% on rest days, Maintenance +5% on training days',
    mealStructure: '4 Strategic Protein Feedings',
    suitableFor: ['Non-vegetarians desiring a lean, chiseled athletic physique'],
    whatsIncluded: ['45-day high-protein non-veg plan', 'Lean poultry and fish butchery guide', 'Weekly shopping list'],
    sampleMeals: [
      {
        mealTime: 'Dinner',
        title: 'Pan-Seared White Fish with Roasted Garlic Veggies',
        calories: 390,
        macros: { protein: '45g', carbs: '20g', fats: '12g' },
        description: 'Tender white fish fillet crusted with cracked black pepper and herbs over zucchini and mushrooms.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Fat Oxidation: Keeping dietary fat moderated on high-carb training days forces the body to prioritize dietary carbs for glycogen while oxidizing adipose tissue during rest days.',
    healthWarnings: ['Store raw meats under 4°C.'],
    suitability: {
        "suitableGoals": [
            "recomp",
            "weight_maintenance"
        ],
        "minCurrentWeightKg": 50,
        "maxCurrentWeightKg": 120,
        "minTargetWeightKg": 48,
        "maxTargetWeightKg": 115,
        "minHeightCm": 145,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "non_veg",
            "eggetarian"
        ],
        "suitableActivityLevels": [
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 112,
    salesCount: 570,
    createdAt: '2025-02-20T10:00:00Z',
  },

  // RAMADAN NUTRITION
  {
    id: 'prod-rm-01',
    slug: 'ramadan-weight-loss-plan',
    title: 'Ramadan Weight Loss Plan',
    categoryId: 'cat-ramadan',
    categoryName: 'Ramadan Nutrition',
    goal: 'ramadan',
    durationDays: 30,
    durationLabel: '30 Days (Ramadan)',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'Avoid post-fast sluggishness and oily foods. Shed 3-5 kg safely during the Holy Month with balanced meals.',
    fullDescription: 'Many people unintentionally gain weight during Ramadan due to deep-fried samosas, sugary rooh afza, and midnight overeating. This 30-Day Ramadan Weight Loss Plan transforms your fasting hours into prime fat-burning hours with steady-digesting Suhoor meals and clean, restorative Iftar feasts.',
    originalPrice: 1499,
    sellingPrice: 799,
    discountPercentage: 46,
    coverImage: 'https://images.unsplash.com/photo-1542838132-92c53300491e?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 32,
    dailyCaloriesTarget: '1,500 – 1,700 kcal (Fasting Window: 14-16 hours)',
    mealStructure: 'Suhoor (Pre-Dawn) + Iftar (Break-Fast) + Post-Taraweeh Light Nourishment',
    suitableFor: [
      'Muslims observing the fast who wish to lose fat safely',
      'Anyone wanting to maintain high spiritual energy without food comas'
    ],
    whatsIncluded: [
      '30-day Suhoor and Iftar structured meal calendars',
      'Healthy alternatives to traditional Ramadan deep-fried treats',
      'Electrolyte and hydration timing schedule',
      'Full Ramadan grocery shopping list'
    ],
    sampleMeals: [
      {
        mealTime: 'Suhoor (Pre-Dawn)',
        title: 'Slow-Release Oats, Chia Seeds & Boiled Eggs with Melon',
        calories: 520,
        macros: { protein: '32g', carbs: '58g', fats: '16g' },
        description: 'Complex complex carbohydrates and soluble fiber to ensure zero hunger and sustained hydration throughout the day.'
      },
      {
        mealTime: 'Iftar (Sunset)',
        title: '1 Medjool Date, Coconut Water & Grilled Shish Taouk Skewers',
        calories: 580,
        macros: { protein: '46g', carbs: '52g', fats: '14g' },
        description: 'Instant gentle glucose restoration followed by lean grilled chicken skewers, warm lentil soup, and crisp Fattoush.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Hydration Strategy: Distributing 2.5-3 liters of mineral-rich water between Iftar and Suhoor prevents cellular dehydration without disturbing sleep.',
    healthWarnings: [
      'Consult your doctor if you have type 1 diabetes, severe hypoglycemia, or chronic illnesses before fasting.'
    ],
    suitability: {
        "suitableGoals": [
            "weight_loss",
            "ramadan"
        ],
        "minCurrentWeightKg": 50,
        "maxCurrentWeightKg": 130,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 120,
        "minHeightCm": 140,
        "maxHeightCm": 210,
        "minAge": 16,
        "maxAge": 70,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 240,
    salesCount: 1420,
    createdAt: '2025-02-22T10:00:00Z',
  },
  {
    id: 'prod-rm-02',
    slug: 'ramadan-weight-gain-plan',
    title: 'Ramadan Healthy Weight Gain Plan',
    categoryId: 'cat-ramadan',
    categoryName: 'Ramadan Nutrition',
    goal: 'ramadan',
    durationDays: 30,
    durationLabel: '30 Days (Ramadan)',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'How to pack in 2,800+ clean calories in a short 8-hour feeding window without digestive distress.',
    fullDescription: 'Gaining or maintaining weight while fasting for 15 hours is a major hurdle. This specialized protocol provides nutrient-dense, easily digested liquid and whole food combos so you achieve a clean calorie surplus without feeling heavy during Taraweeh prayers.',
    originalPrice: 1499,
    sellingPrice: 799,
    discountPercentage: 46,
    coverImage: 'https://images.unsplash.com/photo-1514944298352-78097b6933ff?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 30,
    dailyCaloriesTarget: '2,700 – 3,000 kcal compressed into the non-fasting window',
    mealStructure: 'Suhoor + Iftar + Dinner + Pre-Bed Mass Booster',
    suitableFor: ['Individuals prone to rapid weight and muscle loss during Ramadan fasting'],
    whatsIncluded: ['30-day high-calorie Ramadan meal plan', 'Midnight digestive shake recipes', 'Grocery shopping list'],
    sampleMeals: [
      {
        mealTime: 'Post-Taraweeh Dinner',
        title: 'Mutton / Chicken Mandi with Spiced Rice and Curd',
        calories: 880,
        macros: { protein: '52g', carbs: '95g', fats: '32g' },
        description: 'Tender slow-cooked meat with fragrant long grain basmati rice, roasted almonds, and light mint yogurt.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Window Compressing: Maximizing calorie density per cubic centimeter of food prevents early fullness during short evening feeding windows.',
    healthWarnings: ['Eat slowly and chew thoroughly to avoid gastric reflux when consuming high-calorie evening meals.'],
    suitability: {
        "suitableGoals": [
            "weight_gain",
            "ramadan"
        ],
        "minCurrentWeightKg": 42,
        "maxCurrentWeightKg": 85,
        "minTargetWeightKg": 46,
        "maxTargetWeightKg": 95,
        "minHeightCm": 140,
        "maxHeightCm": 215,
        "minAge": 16,
        "maxAge": 65,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 95,
    salesCount: 510,
    createdAt: '2025-02-24T10:00:00Z',
  },
  {
    id: 'prod-rm-03',
    slug: 'ramadan-maintenance-plan',
    title: 'Ramadan Maintenance Plan',
    categoryId: 'cat-ramadan',
    categoryName: 'Ramadan Nutrition',
    goal: 'ramadan',
    durationDays: 30,
    durationLabel: '30 Days (Ramadan)',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'Maintain your exact strength, body composition, and muscle volume throughout the month of Ramadan.',
    fullDescription: 'For those who want zero weight loss and zero fat gain during Ramadan. Perfectly balances daily energy expenditure with isocaloric nutrition, protecting hard-earned muscle tissue and metabolic balance.',
    originalPrice: 1299,
    sellingPrice: 699,
    discountPercentage: 46,
    coverImage: 'https://images.unsplash.com/photo-1541832676-9b763b0239ab?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 28,
    dailyCaloriesTarget: 'Maintenance Baseline (Adjustable ~2,000 – 2,300 kcal)',
    mealStructure: 'Balanced Suhoor + Hydrating Iftar + Wholesome Dinner',
    suitableFor: ['Fitness enthusiasts wanting to lock in current physique and avoid strength regression'],
    whatsIncluded: ['30-day maintenance meal schedule', 'Electrolyte balancing guide', 'Grocery planner'],
    sampleMeals: [
      {
        mealTime: 'Suhoor',
        title: 'Paneer / Egg Bhurji with Whole Wheat Roti & Banana',
        calories: 550,
        macros: { protein: '34g', carbs: '60g', fats: '18g' },
        description: 'Steaming cottage cheese or eggs with warm cumin spices and natural potassium-rich fruit.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Nitrogen Balance: Strategic protein distribution across the open window keeps muscle catabolism near zero.',
    healthWarnings: ['Prioritize adequate sleep between worship and meal schedules.'],
    suitability: {
        "suitableGoals": [
            "weight_maintenance",
            "recomp",
            "ramadan"
        ],
        "minCurrentWeightKg": 45,
        "maxCurrentWeightKg": 110,
        "minTargetWeightKg": 45,
        "maxTargetWeightKg": 110,
        "minHeightCm": 140,
        "maxHeightCm": 215,
        "minAge": 16,
        "maxAge": 75,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 76,
    salesCount: 390,
    createdAt: '2025-02-25T10:00:00Z',
  },
  {
    id: 'prod-rm-04',
    slug: 'ramadan-gym-nutrition-plan',
    title: 'Ramadan Gym Nutrition Plan',
    categoryId: 'cat-ramadan',
    categoryName: 'Ramadan Nutrition',
    goal: 'ramadan',
    durationDays: 30,
    durationLabel: '30 Days (Ramadan)',
    foodPreference: 'both',
    budgetLevel: 'standard',
    shortDescription: 'The definitive protocol for lifters: workout timing (pre-Iftar vs post-Taraweeh) and peak workout fuel.',
    fullDescription: 'Should you lift while fasting or after breaking fast? This comprehensive athletic guide answers every question. Provides exact meal plans tailored to whether you train 1 hour before Iftar, immediately after Iftar, or late at night following Taraweeh prayers.',
    originalPrice: 1699,
    sellingPrice: 899,
    discountPercentage: 47,
    coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 38,
    dailyCaloriesTarget: 'Athletic Maintenance/Mild Surplus (~2,200 – 2,600 kcal)',
    mealStructure: 'Flexible 3-Option Training Window Meal Schedules',
    suitableFor: ['Gym-goers, powerlifters, and athletes training consistently through Ramadan'],
    whatsIncluded: [
      'Option A: Training 1 hour before Iftar protocol',
      'Option B: Training 1-2 hours after Iftar protocol',
      'Option C: Late night post-Taraweeh workout protocol',
      'Pre-workout electrolyte cocktails & Intra-workout guidelines'
    ],
    sampleMeals: [
      {
        mealTime: 'Pre-Workout Fuel (Option B)',
        title: 'Dates, Honey, Whey Isolate & Himalayan Pink Salt',
        calories: 280,
        macros: { protein: '28g', carbs: '42g', fats: '1g' },
        description: 'Light on the stomach with rapid blood flow amplification for high gym pumps without nausea.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Timing Matrix: Never lift heavily dehydrated; timing sodium and simple sugars 45 minutes pre-training preserves vascular volume and prevents dizziness.',
    healthWarnings: ['Do not perform maximum-effort 1RM lifts while in a severely dehydrated fasted state.'],
    suitability: {
        "suitableGoals": [
            "recomp",
            "weight_maintenance",
            "ramadan"
        ],
        "minCurrentWeightKg": 50,
        "maxCurrentWeightKg": 105,
        "minTargetWeightKg": 50,
        "maxTargetWeightKg": 110,
        "minHeightCm": 145,
        "maxHeightCm": 215,
        "minAge": 18,
        "maxAge": 60,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "moderate",
            "high"
        ]
    },
    isPublished: true,
    isFeatured: true,
    rating: 5.0,
    reviewCount: 198,
    salesCount: 1150,
    createdAt: '2025-02-26T10:00:00Z',
  },
  {
    id: 'prod-rm-05',
    slug: 'suhoor-and-iftar-meal-guide',
    title: 'Suhoor and Iftar Meal Guide',
    categoryId: 'cat-ramadan',
    categoryName: 'Ramadan Nutrition',
    goal: 'ramadan',
    durationDays: 30,
    durationLabel: 'Quick Reference Guide',
    foodPreference: 'both',
    budgetLevel: 'budget',
    shortDescription: '50+ easy, rapid 10-minute recipes for Suhoor and Iftar with zero kitchen stress and maximum nutrition.',
    fullDescription: 'The ultimate recipe companion for busy mornings and hurried sunsets. Contains 25 ultra-fast 10-minute Suhoor recipes that keep you hydrated and energized all day, plus 25 wholesome Iftar meals the whole family will love.',
    originalPrice: 999,
    sellingPrice: 599,
    discountPercentage: 40,
    coverImage: 'https://images.unsplash.com/photo-1546548970-71785318a17b?q=80&w=1000&auto=format&fit=crop',
    pdfPageCount: 44,
    dailyCaloriesTarget: 'Flexible Recipe Guide (Nutritional facts listed per serving)',
    mealStructure: '25 Fast Suhoor Recipes + 25 Revitalizing Iftar Recipes',
    suitableFor: ['Families, busy professionals, and students needing rapid cooking ideas'],
    whatsIncluded: [
      '50 detailed recipes with high-resolution imagery',
      'Ingredient substitutions for every recipe',
      'Electrolyte hydration charts'
    ],
    sampleMeals: [
      {
        mealTime: 'Suhoor',
        title: 'Spiced Peanut Butter Date Overnight Oatmeal',
        calories: 420,
        macros: { protein: '18g', carbs: '55g', fats: '14g' },
        description: 'Prepared in 2 minutes the night before. Grab and eat before the morning Azan.'
      }
    ],
    groceryListIncluded: true,
    samplePreviewText: 'Kitchen Efficiency: Batch prepping wholesome spice pastes on weekends saves 45 minutes daily during cooking hours.',
    healthWarnings: ['Nut allergen info included in each recipe card.'],
    suitability: {
        "suitableGoals": [
            "weight_maintenance",
            "weight_loss",
            "ramadan"
        ],
        "minCurrentWeightKg": 40,
        "maxCurrentWeightKg": 140,
        "minTargetWeightKg": 40,
        "maxTargetWeightKg": 130,
        "minHeightCm": 135,
        "maxHeightCm": 215,
        "minAge": 14,
        "maxAge": 85,
        "suitableFoodPreferences": [
            "veg",
            "non_veg",
            "eggetarian",
            "both"
        ],
        "suitableActivityLevels": [
            "low",
            "moderate"
        ]
    },
    isPublished: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 130,
    salesCount: 760,
    createdAt: '2025-02-27T10:00:00Z',
  },
];

export const INITIAL_REVIEWS: Review[] = [
  {
    id: 'rev-01',
    productId: 'prod-wl-02',
    userName: 'Vikram Mehta',
    userGoal: 'Lost 5.2 kg in 30 days',
    rating: 5,
    date: '2025-02-14',
    comment: 'The 30-Day Sustainable Weight Loss Plan is unlike any diet I’ve tried. The meal prep ideas fit right into my 9-to-6 office schedule. I never felt fatigued, and the restaurant survival guide is gold.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-02',
    productId: 'prod-wl-02',
    userName: 'Ananya Sharma',
    userGoal: 'Fit into wedding clothes',
    rating: 5,
    date: '2025-02-10',
    comment: 'I love that this wasn’t an AI-generated generic chart. You can tell real nutritionists designed the portion sizes and fiber balance. Lost 4 kg and skin actually cleared up.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-03',
    productId: 'prod-rm-04',
    userName: 'Tariq Al-Mansoor',
    userGoal: 'Maintained bench press strength in Ramadan',
    rating: 5,
    date: '2025-02-28',
    comment: 'Option B for post-Iftar workouts completely changed my Ramadan. For the first time in 5 years, I didn’t lose muscle or feel dizzy during heavy training. Immediate download was seamless.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-04',
    productId: 'prod-wg-01',
    userName: 'Rohan Deshmukh',
    userGoal: 'Gained 3.8 kg clean mass',
    rating: 5,
    date: '2025-02-19',
    comment: 'Hardgainers know the pain of eating until you feel sick. The monster shake recipes and digestive pacing in this plan made getting 3000 calories effortless. Worth 10x the price.',
    verifiedPurchase: true,
  },
  {
    id: 'rev-05',
    productId: 'prod-rc-01',
    userName: 'Sneha Rao',
    userGoal: 'Dropped 4% body fat & toned up',
    rating: 5,
    date: '2025-02-20',
    comment: 'The PDF layout is gorgeous and the instructions are crystal clear. Love the grocery lists—saved me so much time every Sunday. Highly recommend!',
    verifiedPurchase: true,
  },
];

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coup-01',
    code: 'VITAL20',
    discountPercentage: 20,
    maxDiscount: 500,
    minOrderAmount: 499,
    isActive: true,
    expiresAt: '2027-12-31',
    currentUses: 412,
    maxUses: 1000,
  },
  {
    id: 'coup-02',
    code: 'NEWFIT10',
    discountPercentage: 10,
    minOrderAmount: 0,
    isActive: true,
    expiresAt: '2027-12-31',
    currentUses: 850,
  },
  {
    id: 'coup-03',
    code: 'RAMADAN50',
    discountPercentage: 15,
    minOrderAmount: 799,
    isActive: true,
    expiresAt: '2027-04-30',
    currentUses: 180,
  },
];

