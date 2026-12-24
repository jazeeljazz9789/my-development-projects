'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/lib/store/cartContext';
import { useAuth } from '@/lib/store/authContext';
import { 
  ShoppingBag, 
  Menu, 
  X, 
  ShieldCheck, 
  LogOut, 
  LayoutDashboard, 
  FileText,
  ChevronDown
} from 'lucide-react';
import { CartDrawer } from '@/components/cart/CartDrawer';

export const Navbar = () => {
  const pathname = usePathname();
  const { itemCount, setIsCartOpen } = useCart();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about' },
    { label: 'Find My Plan', href: '/recommendation' },
    { label: 'Explore Plans', href: '/plans' },
    { label: 'Personal Training', href: '/training' },
    { label: 'Contact', href: '/contact' },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-surface-border bg-white/95 backdrop-blur-md shadow-sm">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Mobile menu hamburger (left on mobile) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-white text-text-primary shadow-sm"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-7">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-semibold transition-colors hover:text-brand ${
                    isActive ? 'text-brand font-bold' : 'text-text-secondary'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Icons: Cart & Auth */}
          <div className="flex items-center gap-3.5">
            {/* Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-surface-border bg-white text-text-primary transition-all hover:border-brand hover:text-brand hover:shadow-sm"
              aria-label="View Cart"
            >
              <ShoppingBag className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-brand text-[11px] font-extrabold text-white shadow-sm">
                  {itemCount}
                </span>
              )}
            </button>

            {/* User Dropdown or Login */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 rounded-xl border border-surface-border bg-white px-3 py-1.5 text-sm font-semibold text-text-primary hover:border-brand transition-all shadow-sm"
                >
                  <div className="h-7 w-7 rounded-full bg-brand-soft border border-brand/20 flex items-center justify-center text-xs font-bold text-brand uppercase">
                    {user.fullName.substring(0, 2)}
                  </div>
                  <span className="hidden sm:inline max-w-[100px] truncate text-xs text-text-primary">
                    {user.fullName}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-text-secondary" />
                </button>

                {userDropdownOpen && (
                  <div 
                    className="absolute right-0 mt-2 w-56 rounded-2xl border border-surface-border bg-white p-2 shadow-elevated z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onMouseLeave={() => setUserDropdownOpen(false)}
                  >
                    <div className="px-3 py-2.5 border-b border-surface-border mb-1">
                      <p className="text-xs font-bold text-text-primary truncate">{user.fullName}</p>
                      <p className="text-[11px] text-text-secondary truncate">{user.email}</p>
                      <span className={`inline-block mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        user.role === 'admin' 
                          ? 'bg-amber-50 text-amber-700 border border-amber-200' 
                          : 'bg-brand-soft text-brand border border-brand/20'
                      }`}>
                        {user.role === 'admin' ? 'Administrator' : 'Customer Account'}
                      </span>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text-primary rounded-xl hover:bg-surface-secondary hover:text-brand"
                    >
                      <LayoutDashboard className="h-4 w-4 text-brand" />
                      Customer Dashboard
                    </Link>

                    <Link
                      href="/dashboard?tab=plans"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-text-primary rounded-xl hover:bg-surface-secondary hover:text-brand"
                    >
                      <FileText className="h-4 w-4 text-brand" />
                      My Purchased Plans
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        href="/admin"
                        onClick={() => setUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-amber-700 rounded-xl hover:bg-amber-50"
                      >
                        <ShieldCheck className="h-4 w-4 text-amber-600" />
                        Admin Dashboard
                      </Link>
                    )}

                    <div className="border-t border-surface-border mt-1 pt-1">
                      <button
                        onClick={() => {
                          logout();
                          setUserDropdownOpen(false);
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-600 rounded-xl hover:bg-rose-50"
                      >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="rounded-xl px-4 py-2 text-xs font-bold text-text-secondary hover:text-text-primary transition-colors"
                >
                  Log In
                </Link>
                <Link
                  href="/register"
                  className="hidden sm:inline-flex items-center justify-center rounded-xl bg-brand px-4 py-2 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-surface-border bg-white px-5 pt-3 pb-6 space-y-3 shadow-lg">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block py-2 text-sm font-semibold text-text-primary hover:text-brand"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-4 border-t border-surface-border flex gap-3">
              {!user && (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl border border-surface-border text-xs font-bold text-text-primary bg-surface-secondary"
                  >
                    Log In
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center py-2.5 rounded-xl bg-brand text-xs font-bold text-white"
                  >
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Cart Drawer */}
      <CartDrawer />
    </>
  );
};
