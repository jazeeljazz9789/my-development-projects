'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CartItem, DietProduct, Coupon } from '@/types';
import { INITIAL_COUPONS } from '@/data/mockData';
import { calculateCartTotals } from '@/lib/pricing';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: DietProduct) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  appliedCoupon: Coupon | null;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load cart from localStorage safely
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('vitalforge_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
      const savedCoupon = localStorage.getItem('vitalforge_coupon');
      if (savedCoupon) {
        const parsedCoupon = JSON.parse(savedCoupon);
        if (parsedCoupon && typeof parsedCoupon.code === 'string') {
          setAppliedCoupon(parsedCoupon);
        }
      }
    } catch (e) {
      console.error('Failed to load cart from localStorage', e);
    } finally {
      setIsInitialized(true);
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem('vitalforge_cart', JSON.stringify(cart));
      if (appliedCoupon) {
        localStorage.setItem('vitalforge_coupon', JSON.stringify(appliedCoupon));
      } else {
        localStorage.removeItem('vitalforge_coupon');
      }
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cart, appliedCoupon, isInitialized]);

  const addToCart = useCallback((product: DietProduct) => {
    setCart((prev) => {
      const exists = prev.find((item) => item.product.id === product.id);
      if (exists) {
        return prev;
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const applyCoupon = useCallback(
    (code: string) => {
      const cleanCode = code.trim().toUpperCase();
      const coupon = INITIAL_COUPONS.find((c) => c.code === cleanCode && c.isActive);

      if (!coupon) {
        return { success: false, message: 'Invalid or expired coupon code.' };
      }

      const totals = calculateCartTotals(cart, cleanCode);
      if (!totals.appliedCoupon) {
        if (coupon.minOrderAmount && totals.subtotal < coupon.minOrderAmount) {
          return {
            success: false,
            message: `This coupon requires a minimum cart value of ₹${coupon.minOrderAmount}.`,
          };
        }
        return { success: false, message: 'This coupon has expired or is unavailable.' };
      }

      setAppliedCoupon(totals.appliedCoupon);
      return {
        success: true,
        message: `Coupon applied: ${totals.appliedCoupon.discountPercentage}% discount!`,
      };
    },
    [cart]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const itemCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const { subtotal, discount, total } = useMemo(
    () => calculateCartTotals(cart, appliedCoupon?.code),
    [cart, appliedCoupon]
  );

  const value = useMemo<CartContextType>(
    () => ({
      cart,
      addToCart,
      removeFromCart,
      clearCart,
      itemCount,
      subtotal,
      discount,
      total,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      isCartOpen,
      setIsCartOpen,
    }),
    [
      cart,
      addToCart,
      removeFromCart,
      clearCart,
      itemCount,
      subtotal,
      discount,
      total,
      appliedCoupon,
      applyCoupon,
      removeCoupon,
      isCartOpen,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
