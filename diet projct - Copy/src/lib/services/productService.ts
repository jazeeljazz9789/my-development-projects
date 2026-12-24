'use client';

import { DietProduct, Category, FitnessGoal, FoodPreference, BudgetLevel } from '@/types';
import { INITIAL_PRODUCTS, INITIAL_CATEGORIES } from '@/data/mockData';

// Manage local products in memory/localStorage for instant reactive updates & admin CRUD
const STORAGE_KEY_PRODUCTS = 'vitalforge_products_v1';
const STORAGE_KEY_CATEGORIES = 'vitalforge_categories_v1';

export function getAllCategories(): Category[] {
  if (typeof window === 'undefined') return INITIAL_CATEGORIES;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error(e);
  }
  return INITIAL_CATEGORIES;
}

export function saveCategories(categories: Category[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_CATEGORIES, JSON.stringify(categories));
  } catch (e) {
    console.error(e);
  }
}

export function getAllProducts(): DietProduct[] {
  if (typeof window === 'undefined') return INITIAL_PRODUCTS;
  try {
    const saved = localStorage.getItem(STORAGE_KEY_PRODUCTS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure suitability is populated from INITIAL_PRODUCTS if missing in localStorage
        return parsed.map((p: DietProduct) => {
          if (!p.suitability) {
            const initial = INITIAL_PRODUCTS.find((init) => init.id === p.id);
            return {
              ...p,
              suitability: initial?.suitability || {
                suitableGoals: [p.goal as any],
                suitableFoodPreferences: [p.foodPreference],
              },
            };
          }
          return p;
        });
      }
    }
  } catch (e) {
    console.error(e);
  }
  return INITIAL_PRODUCTS;
}

export function saveProducts(products: DietProduct[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY_PRODUCTS, JSON.stringify(products));
  } catch (e) {
    console.error(e);
  }
}

export function getProductBySlug(slug: string): DietProduct | undefined {
  const products = getAllProducts();
  return products.find((p) => p.slug === slug);
}

export function getProductsByCategory(categorySlug: string): DietProduct[] {
  const products = getAllProducts();
  const category = getAllCategories().find((c) => c.slug === categorySlug);
  if (!category) return [];
  return products.filter((p) => p.categoryId === category.id && p.isPublished);
}

export function filterProducts(options: {
  search?: string;
  category?: string;
  goal?: FitnessGoal | 'all';
  foodPreference?: FoodPreference | 'all';
  budgetLevel?: BudgetLevel | 'all';
  duration?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'popularity' | 'price_asc' | 'price_desc' | 'newest';
}): DietProduct[] {
  let list = getAllProducts().filter((p) => p.isPublished);

  // Search
  if (options.search && options.search.trim()) {
    const q = options.search.toLowerCase();
    list = list.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q)
    );
  }

  // Category
  if (options.category && options.category !== 'all') {
    list = list.filter((p) => p.categoryId === options.category || p.goal === options.category);
  }

  // Goal
  if (options.goal && options.goal !== 'all') {
    list = list.filter((p) => p.goal === options.goal);
  }

  // Food Preference
  if (options.foodPreference && options.foodPreference !== 'all') {
    list = list.filter((p) => p.foodPreference === options.foodPreference || p.foodPreference === 'both');
  }

  // Budget
  if (options.budgetLevel && options.budgetLevel !== 'all') {
    list = list.filter((p) => p.budgetLevel === options.budgetLevel);
  }

  // Duration
  if (options.duration && options.duration !== 'all') {
    if (options.duration === '7') {
      list = list.filter((p) => p.durationDays <= 7);
    } else if (options.duration === '30') {
      list = list.filter((p) => p.durationDays === 30);
    } else if (options.duration === '45+') {
      list = list.filter((p) => p.durationDays >= 45);
    }
  }

  // Price range
  if (options.minPrice !== undefined) {
    list = list.filter((p) => p.sellingPrice >= (options.minPrice || 0));
  }
  if (options.maxPrice !== undefined) {
    list = list.filter((p) => p.sellingPrice <= (options.maxPrice || 999999));
  }

  // Sort
  if (options.sortBy) {
    switch (options.sortBy) {
      case 'popularity':
        list.sort((a, b) => b.salesCount - a.salesCount);
        break;
      case 'price_asc':
        list.sort((a, b) => a.sellingPrice - b.sellingPrice);
        break;
      case 'price_desc':
        list.sort((a, b) => b.sellingPrice - a.sellingPrice);
        break;
      case 'newest':
        list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        break;
    }
  }

  return list;
}

// Admin Operations
export function addProduct(product: DietProduct): DietProduct {
  const products = getAllProducts();
  const updated = [product, ...products];
  saveProducts(updated);
  return product;
}

export function updateProduct(id: string, updates: Partial<DietProduct>): DietProduct | null {
  const products = getAllProducts();
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return null;

  products[index] = { ...products[index], ...updates };
  saveProducts(products);
  return products[index];
}

export function deleteProduct(id: string): boolean {
  const products = getAllProducts();
  const filtered = products.filter((p) => p.id !== id);
  saveProducts(filtered);
  return true;
}

