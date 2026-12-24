'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { UserProfile, UserRole } from '@/types';
import { supabase, isSupabaseConfigured } from '@/lib/supabase/client';
import { isDemoMode } from '@/lib/security/env';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole;
  isAuthenticated: boolean;
  isLoading: boolean;
  purchasedPlanIds: string[];
  login: (email: string, role?: UserRole, password?: string) => Promise<void>;
  register: (name: string, email: string, password?: string) => Promise<void>;
  logout: () => Promise<void>;
  markPlanAsPurchased: (planIds: string[]) => void;
  hasPurchased: (planId: string) => boolean;
}

const DEFAULT_DEMO_USER: UserProfile = {
  id: 'usr-customer-demo',
  email: 'customer@vitalforge.fit',
  fullName: 'Arjun Verma',
  role: 'customer',
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
  createdAt: '2025-01-01T00:00:00Z',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [purchasedPlanIds, setPurchasedPlanIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('vitalforge_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        if (parsed && typeof parsed.email === 'string' && typeof parsed.id === 'string') {
          setUser(parsed);
        }
      } else if (isDemoMode() && !isSupabaseConfigured()) {
        // Pre-authenticate demo customer only in demo/development mode
        setUser(DEFAULT_DEMO_USER);
      }

      const savedPurchases = localStorage.getItem('vitalforge_purchases');
      if (savedPurchases) {
        const parsedIds = JSON.parse(savedPurchases);
        if (Array.isArray(parsedIds)) {
          setPurchasedPlanIds(parsedIds);
        }
      } else if (isDemoMode() && !isSupabaseConfigured()) {
        setPurchasedPlanIds(['prod-wl-02']);
      }
    } catch (e) {
      console.error('Failed to restore auth session:', e);
    }
  }, []);

  const savePurchases = useCallback((ids: string[]) => {
    setPurchasedPlanIds(ids);
    try {
      localStorage.setItem('vitalforge_purchases', JSON.stringify(ids));
    } catch (e) {
      console.error('Failed to persist purchased plan IDs:', e);
    }
  }, []);

  const markPlanAsPurchased = useCallback(
    (newIds: string[]) => {
      setPurchasedPlanIds((prev) => {
        const updated = Array.from(new Set([...prev, ...newIds]));
        try {
          localStorage.setItem('vitalforge_purchases', JSON.stringify(updated));
        } catch (e) {
          console.error('Failed to update purchased plans:', e);
        }
        return updated;
      });
    },
    []
  );

  const hasPurchased = useCallback(
    (planId: string) => {
      if (user?.role === 'admin') return true;
      return purchasedPlanIds.includes(planId);
    },
    [user?.role, purchasedPlanIds]
  );

  const login = useCallback(async (email: string, requestedRole: UserRole = 'customer', password?: string) => {
    setIsLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();

      if (isSupabaseConfigured()) {
        if (!password) {
          throw new Error('Password is required to sign in.');
        }

        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });

        if (error || !data.user) {
          throw new Error(error?.message || 'Invalid email or password.');
        }

        // Resolve authoritative role from profiles table (never trust client-supplied role)
        const { data: profileRow } = await supabase
          .from('profiles')
          .select('full_name, role, avatar_url, created_at')
          .eq('id', data.user.id)
          .maybeSingle();

        const resolvedRole: UserRole = profileRow?.role === 'admin' ? 'admin' : 'customer';

        const profile: UserProfile = {
          id: data.user.id,
          email: data.user.email || normalizedEmail,
          fullName: profileRow?.full_name || normalizedEmail.split('@')[0],
          role: resolvedRole,
          avatarUrl: profileRow?.avatar_url || undefined,
          createdAt: profileRow?.created_at || data.user.created_at || new Date().toISOString(),
        };

        setUser(profile);
        localStorage.setItem('vitalforge_user', JSON.stringify(profile));
        return;
      }

      // Demo / Local fallback is strictly gated behind demo mode
      if (!isDemoMode()) {
        throw new Error('Authentication service is unavailable in production without Supabase configuration.');
      }

      const assignedRole: UserRole = requestedRole === 'admin' ? 'admin' : 'customer';
      const profile: UserProfile = {
        id: assignedRole === 'admin' ? 'usr-admin-demo' : 'usr-' + Math.random().toString(36).substring(2, 9),
        email: normalizedEmail,
        fullName: assignedRole === 'admin' ? 'Admin Master' : normalizedEmail.split('@')[0],
        role: assignedRole,
        avatarUrl:
          assignedRole === 'admin'
            ? 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop'
            : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
        createdAt: new Date().toISOString(),
      };

      setUser(profile);
      localStorage.setItem('vitalforge_user', JSON.stringify(profile));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password?: string) => {
    setIsLoading(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const trimmedName = name.trim();

      if (isSupabaseConfigured()) {
        if (!password || password.length < 8) {
          throw new Error('Password must be at least 8 characters.');
        }

        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            data: { full_name: trimmedName },
          },
        });

        if (error || !data.user) {
          throw new Error(error?.message || 'Registration failed.');
        }

        const profile: UserProfile = {
          id: data.user.id,
          email: data.user.email || normalizedEmail,
          fullName: trimmedName,
          role: 'customer',
          createdAt: data.user.created_at || new Date().toISOString(),
        };

        setUser(profile);
        localStorage.setItem('vitalforge_user', JSON.stringify(profile));
        return;
      }

      if (!isDemoMode()) {
        throw new Error('Registration service is unavailable without Supabase configuration.');
      }

      const profile: UserProfile = {
        id: 'usr-' + Math.random().toString(36).substring(2, 9),
        email: normalizedEmail,
        fullName: trimmedName,
        role: 'customer',
        avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=200&auto=format&fit=crop',
        createdAt: new Date().toISOString(),
      };
      setUser(profile);
      localStorage.setItem('vitalforge_user', JSON.stringify(profile));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    if (isSupabaseConfigured()) {
      await supabase.auth.signOut();
    }
    setUser(null);
    try {
      localStorage.removeItem('vitalforge_user');
    } catch {
      // Ignore storage error
    }
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      role: user?.role || 'customer',
      isAuthenticated: !!user,
      isLoading,
      purchasedPlanIds,
      login,
      register,
      logout,
      markPlanAsPurchased,
      hasPurchased,
    }),
    [user, isLoading, purchasedPlanIds, login, register, logout, markPlanAsPurchased, hasPurchased]
  );

  // Suppress unused import warning on savePurchases if replaced internally
  void savePurchases;

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
