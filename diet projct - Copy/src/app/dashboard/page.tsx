'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/store/authContext';
import { getAllProducts } from '@/lib/services/productService';
import { getUserOrders } from '@/lib/services/orderService';
import { getUserBookings } from '@/lib/services/trainingService';
import { generateDietPlanPDF } from '@/lib/pdf/generator';
import { formatINR, formatDate } from '@/lib/utils';
import { 
  User, 
  FileText, 
  ShoppingBag, 
  Settings, 
  Download, 
  Lock,
  ArrowRight,
  LogOut,
  ExternalLink,
  Dumbbell,
  Calendar,
  Clock,
  MessageSquare,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

function CustomerDashboardContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') || 'overview';

  const { user, logout, purchasedPlanIds } = useAuth();
  const [activeTab, setActiveTab] = useState<'overview' | 'plans' | 'orders' | 'training' | 'settings'>(
    initialTab as any
  );

  const allProducts = getAllProducts();
  const userOrders = getUserOrders(user?.email || 'customer@vitalforge.fit');
  const userBookings = getUserBookings(user?.email || 'customer@vitalforge.fit');

  // Filter products that the user has purchased
  const myPurchasedPlans = allProducts.filter((p) =>
    purchasedPlanIds.includes(p.id)
  );

  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  // Settings State
  const [settingsName, setSettingsName] = useState(user?.fullName || 'Arjun Verma');
  const [settingsEmail, setSettingsEmail] = useState(user?.email || 'customer@vitalforge.fit');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleDownloadPDF = (product: any) => {
    setDownloadingId(product.id);
    try {
      const doc = generateDietPlanPDF(product, {
        customerName: user?.fullName || 'Verified Athlete',
        customerEmail: user?.email || 'customer@vitalforge.fit',
        orderNumber: 'VF-PAID-ACCESS',
        isSample: false,
      });
      doc.save(`${product.slug}-diet-plan.pdf`);
    } catch (e) {
      console.error(e);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="min-h-screen py-10 bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* User Welcome Banner */}
        <div className="rounded-3xl border border-surface-border bg-white p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-card">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-brand-soft border border-brand/20 flex items-center justify-center text-xl font-extrabold text-brand uppercase shadow-sm">
              {user?.fullName?.substring(0, 2) || 'AV'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-brand-soft border border-brand/20 px-2.5 py-0.5 text-[10px] font-bold text-brand uppercase">
                  Verified Athlete
                </span>
                <span className="text-xs text-text-muted">ID: {user?.id || 'usr-customer-demo'}</span>
              </div>
              <h1 className="text-2xl font-black text-text-primary mt-1">
                WELCOME BACK, {user?.fullName?.toUpperCase() || 'ARJUN'}
              </h1>
              <p className="text-xs text-text-secondary">{user?.email || 'customer@vitalforge.fit'}</p>
            </div>
          </div>

          <div className="flex items-center gap-6 border-t md:border-t-0 md:border-l border-surface-border pt-4 md:pt-0 md:pl-8">
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold text-text-secondary block">Total Blueprints</span>
              <span className="text-2xl font-black text-brand">{myPurchasedPlans.length}</span>
            </div>
            <div className="text-left pl-6 border-l border-surface-border">
              <span className="text-[10px] uppercase font-bold text-text-secondary block">Total Orders</span>
              <span className="text-2xl font-black text-text-primary">{userOrders.length}</span>
            </div>
            <div className="text-left pl-6 border-l border-surface-border">
              <span className="text-[10px] uppercase font-bold text-text-secondary block">1-on-1 Coaching</span>
              <span className="text-2xl font-black text-brand">{userBookings.length}</span>
            </div>
          </div>
        </div>

        {/* Dashboard Navigation Tabs */}
        <div className="flex border-b border-surface-border gap-2 sm:gap-6 mb-8 overflow-x-auto pb-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'overview'
                ? 'border-brand text-brand'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <User className="h-4 w-4" /> Overview
          </button>

          <button
            onClick={() => setActiveTab('plans')}
            className={`flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'plans'
                ? 'border-brand text-brand'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <FileText className="h-4 w-4" /> My Diet Plans ({myPurchasedPlans.length})
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'orders'
                ? 'border-brand text-brand'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <ShoppingBag className="h-4 w-4" /> Order History ({userOrders.length})
          </button>

          <button
            onClick={() => setActiveTab('training')}
            className={`flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'training'
                ? 'border-brand text-brand'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <Dumbbell className="h-4 w-4" /> Personal Training ({userBookings.length})
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-2 pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-brand text-brand'
                : 'border-transparent text-text-secondary hover:text-text-primary'
            }`}
          >
            <Settings className="h-4 w-4" /> Account Settings
          </button>
        </div>

        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Quick Action Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <span className="text-xs font-bold text-text-secondary uppercase">Available for Download</span>
                <p className="text-3xl font-black text-brand mt-1">{myPurchasedPlans.length}</p>
                <p className="text-[11px] text-text-secondary mt-2">Active digital PDF licenses on your account.</p>
              </div>

              <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <span className="text-xs font-bold text-text-secondary uppercase">Account Status</span>
                <p className="text-xl font-bold text-text-primary mt-2 flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" /> Active & Verified
                </p>
                <p className="text-[11px] text-text-secondary mt-2">Authenticated single-user lifetime access.</p>
              </div>

              <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
                <span className="text-xs font-bold text-text-secondary uppercase">Need A New Plan?</span>
                <p className="text-sm font-bold text-text-primary mt-2">20+ Pre-Created Blueprints</p>
                <Link
                  href="/plans"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-brand hover:underline"
                >
                  Explore Storefront <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Recently Purchased Plans Section */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-extrabold text-text-primary uppercase tracking-wider">
                  Recently Unlocked Diet Plans
                </h3>
                <button
                  onClick={() => setActiveTab('plans')}
                  className="text-xs font-bold text-brand hover:underline"
                >
                  View All
                </button>
              </div>

              {myPurchasedPlans.length === 0 ? (
                <div className="rounded-3xl border border-surface-border bg-white p-10 text-center shadow-card">
                  <FileText className="h-8 w-8 text-text-muted mx-auto mb-2" />
                  <p className="text-sm font-bold text-text-primary">No Diet Plans Unlocked Yet</p>
                  <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
                    Browse our digital store and purchase your first scientifically designed diet blueprint.
                  </p>
                  <Link
                    href="/plans"
                    className="mt-4 inline-block rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white shadow-brand"
                  >
                    Explore Diet Plans
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {myPurchasedPlans.slice(0, 2).map((plan) => (
                    <div
                      key={plan.id}
                      className="flex items-center justify-between gap-4 rounded-3xl border border-surface-border bg-white p-4.5 hover:border-brand/40 transition-all shadow-card"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <img
                          src={plan.coverImage}
                          alt={plan.title}
                          className="h-16 w-16 rounded-2xl object-cover flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-brand uppercase">{plan.categoryName}</span>
                          <h4 className="text-xs font-bold text-text-primary truncate mt-0.5">{plan.title}</h4>
                          <p className="text-[11px] text-text-secondary mt-0.5">{plan.durationLabel} • {plan.pdfPageCount} Page PDF</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDownloadPDF(plan)}
                        disabled={downloadingId === plan.id}
                        className="flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all flex-shrink-0"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {downloadingId === plan.id ? 'Saving...' : 'Download PDF'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: MY DIET PLANS ================= */}
        {activeTab === 'plans' && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-text-primary uppercase">Your Purchased Blueprints</h2>
                <p className="text-xs text-text-secondary mt-0.5">
                  Click below to generate and download your high-resolution watermarked PDFs.
                </p>
              </div>
            </div>

            {myPurchasedPlans.length === 0 ? (
              <div className="rounded-3xl border border-surface-border bg-white p-12 text-center shadow-card">
                <Lock className="h-10 w-10 text-text-muted mx-auto mb-3" />
                <h3 className="text-base font-bold text-text-primary">No plans purchased yet</h3>
                <p className="text-xs text-text-secondary mt-1 max-w-sm mx-auto">
                  Browse our catalogue to unlock instant access to our pre-created nutrition guides.
                </p>
                <Link
                  href="/plans"
                  className="mt-5 inline-block rounded-xl bg-brand px-5 py-2.5 text-xs font-bold text-white shadow-brand"
                >
                  Browse Storefront
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {myPurchasedPlans.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex flex-col justify-between rounded-3xl border border-surface-border bg-white overflow-hidden hover:border-brand/40 transition-all shadow-card"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-surface-secondary">
                      <img
                        src={plan.coverImage}
                        alt={plan.title}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="rounded-lg bg-white/95 backdrop-blur-md px-2.5 py-0.5 text-[10px] font-bold text-brand uppercase shadow-sm">
                          {plan.categoryName}
                        </span>
                      </div>
                      <div className="absolute top-3 right-3">
                        <span className="rounded-lg bg-emerald-600 text-white px-2.5 py-0.5 text-[10px] font-bold uppercase shadow-sm">
                          UNLOCKED
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex flex-1 flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-extrabold text-text-primary line-clamp-1">{plan.title}</h4>
                        <p className="text-xs text-text-secondary mt-1 line-clamp-2">{plan.shortDescription}</p>
                        <div className="mt-3 flex items-center justify-between text-[11px] text-text-secondary pt-2 border-t border-surface-border">
                          <span>Target: {plan.dailyCaloriesTarget.split('(')[0]}</span>
                          <span>{plan.durationLabel}</span>
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-surface-border grid grid-cols-2 gap-2">
                        <Link
                          href={`/plans/${plan.slug}`}
                          className="flex items-center justify-center rounded-xl border border-surface-border bg-surface-secondary py-2.5 text-xs font-bold text-text-primary hover:border-brand hover:text-brand transition-colors"
                        >
                          View Details
                        </Link>
                        <button
                          onClick={() => handleDownloadPDF(plan)}
                          disabled={downloadingId === plan.id}
                          className="flex items-center justify-center gap-1.5 rounded-xl bg-brand py-2.5 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                        >
                          <Download className="h-3.5 w-3.5" />
                          {downloadingId === plan.id ? 'Saving...' : 'Download PDF'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: ORDER HISTORY ================= */}
        {activeTab === 'orders' && (
          <div>
            <h2 className="text-xl font-bold text-text-primary uppercase mb-4">Past Order Receipts</h2>
            <div className="rounded-3xl border border-surface-border bg-white overflow-hidden shadow-card">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-text-secondary">
                  <thead className="border-b border-surface-border bg-surface-secondary/70 text-[11px] uppercase tracking-wider text-text-primary font-bold">
                    <tr>
                      <th className="px-5 py-3.5">Order Number</th>
                      <th className="px-5 py-3.5">Purchased Plans</th>
                      <th className="px-5 py-3.5">Date</th>
                      <th className="px-5 py-3.5">Amount</th>
                      <th className="px-5 py-3.5">Payment Status</th>
                      <th className="px-5 py-3.5 text-right">Receipt</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-border font-medium">
                    {userOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-surface-secondary/40 transition-colors">
                        <td className="px-5 py-4 font-mono font-bold text-text-primary">{ord.orderNumber}</td>
                        <td className="px-5 py-4">
                          <div className="space-y-1">
                            {ord.items.map((it: any) => (
                              <p key={it.id} className="text-text-primary font-semibold line-clamp-1">
                                {it.productTitle}
                              </p>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4 text-text-secondary">{formatDate(ord.createdAt)}</td>
                        <td className="px-5 py-4 font-bold text-text-primary">{formatINR(ord.total)}</td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 uppercase">
                            {ord.paymentStatus}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <Link
                            href={`/checkout/success?order_id=${ord.orderNumber}`}
                            className="inline-flex items-center gap-1 text-brand hover:underline font-bold"
                          >
                            View Receipt <ExternalLink className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB: PERSONAL TRAINING ================= */}
        {activeTab === 'training' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-text-primary uppercase">
                  1-on-1 Personal Training Bookings
                </h2>
                <p className="text-xs text-text-secondary mt-1">
                  Track your coaching status, intake reviews, and scheduled consultation sessions.
                </p>
              </div>
              <Link
                href="/training"
                className="inline-flex items-center gap-2 rounded-2xl bg-brand px-5 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all w-fit"
              >
                <Dumbbell className="h-4 w-4" />
                Explore & Book Coaching
              </Link>
            </div>

            {userBookings.length === 0 ? (
              <div className="rounded-3xl border border-surface-border bg-white p-12 text-center shadow-card">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand mb-4">
                  <Dumbbell className="h-8 w-8" />
                </div>
                <h3 className="text-lg font-black text-text-primary">NO ACTIVE COACHING BOOKINGS</h3>
                <p className="text-xs text-text-secondary max-w-md mx-auto mt-2 leading-relaxed">
                  You have not scheduled a 1-on-1 personal coaching package yet. Partner with our credentialed coaches for customized periodization and weekly biomechanical video audits.
                </p>
                <div className="mt-6">
                  <Link
                    href="/training"
                    className="inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-xs font-bold text-white shadow-brand hover:bg-brand-hover transition-all"
                  >
                    View Coaching Packages
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {userBookings.map((bk) => {
                  const getStatusBadge = (status: string) => {
                    switch (status) {
                      case 'confirmed':
                        return (
                          <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" /> Confirmed / Active
                          </span>
                        );
                      case 'rejected':
                        return (
                          <span className="flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-[11px] font-bold text-rose-700">
                            <AlertCircle className="h-3.5 w-3.5" /> Rejected
                          </span>
                        );
                      case 'completed':
                        return (
                          <span className="flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-300 px-3 py-1 text-[11px] font-bold text-slate-700">
                            Completed
                          </span>
                        );
                      default:
                        return (
                          <span className="flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-[11px] font-bold text-amber-700">
                            <Clock className="h-3.5 w-3.5" /> Pending Coach Review
                          </span>
                        );
                    }
                  };

                  return (
                    <div
                      key={bk.id}
                      className="rounded-3xl border border-surface-border bg-white p-6 sm:p-8 shadow-card text-left transition-all hover:border-brand/40"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-surface-border">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-black text-brand bg-brand-soft px-2.5 py-0.5 rounded-lg border border-brand/20">
                              {bk.bookingNumber}
                            </span>
                            <span className="text-xs text-text-muted">
                              Submitted: {formatDate(bk.createdAt)}
                            </span>
                          </div>
                          <h3 className="text-lg font-black text-text-primary mt-1.5">
                            {bk.packageName}
                          </h3>
                        </div>

                        <div>{getStatusBadge(bk.status)}</div>
                      </div>

                      {/* Detail Metrics Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-5 border-b border-surface-border text-xs">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-text-muted block">Duration</span>
                          <span className="font-bold text-text-primary">{bk.packageDuration}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-text-muted block">Package Investment</span>
                          <span className="font-bold text-brand">{formatINR(bk.packagePrice)}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-text-muted block">Assigned Coach</span>
                          <span className="font-bold text-text-primary">{bk.trainerName || 'Assigned by Head Coach'}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-text-muted block">Consultation Window</span>
                          <span className="font-bold text-text-primary">{bk.preferredTimeSlot.split('(')[0]}</span>
                        </div>
                      </div>

                      {/* Target Goal & Intake */}
                      <div className="py-4 space-y-2 text-xs">
                        <div>
                          <span className="text-text-muted font-bold">Stated Fitness Goal: </span>
                          <span className="text-text-primary font-medium">{bk.fitnessGoal}</span>
                        </div>
                        {bk.additionalNotes && (
                          <div>
                            <span className="text-text-muted font-bold">Client Notes & History: </span>
                            <span className="text-text-secondary">{bk.additionalNotes}</span>
                          </div>
                        )}
                      </div>

                      {/* Coach / Admin Notes Callout */}
                      {bk.adminNotes && (
                        <div className="rounded-2xl border border-surface-border bg-surface-secondary/70 p-4 mt-2 text-xs text-text-secondary flex items-start gap-3">
                          <MessageSquare className="h-4 w-4 text-brand flex-shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-text-primary block">Coach / Coordinator Status Note:</span>
                            <p className="mt-0.5 leading-relaxed">{bk.adminNotes}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: ACCOUNT SETTINGS ================= */}
        {activeTab === 'settings' && (
          <div className="max-w-2xl">
            <h2 className="text-xl font-bold text-text-primary uppercase mb-4">Account Profile & Security</h2>
            <form onSubmit={handleSaveSettings} className="rounded-3xl border border-surface-border bg-white p-7 space-y-6 shadow-card">
              {savedSuccess && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5 text-xs text-emerald-800 font-bold">
                  ✓ Profile settings saved successfully!
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">Full Name</label>
                <input
                  type="text"
                  value={settingsName}
                  onChange={(e) => setSettingsName(e.target.value)}
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-text-primary mb-1">Email Address</label>
                <input
                  type="email"
                  value={settingsEmail}
                  onChange={(e) => setSettingsEmail(e.target.value)}
                  className="w-full rounded-2xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand font-medium"
                />
                <p className="text-[11px] text-text-muted mt-1">Used for single-user PDF watermarking.</p>
              </div>

              <div className="pt-4 border-t border-surface-border">
                <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider mb-2">Change Password</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="password"
                    placeholder="New password"
                    className="rounded-2xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                  />
                  <input
                    type="password"
                    placeholder="Confirm new password"
                    className="rounded-2xl border border-surface-border bg-surface-secondary px-4 py-2.5 text-xs text-text-primary focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-surface-border flex items-center justify-between">
                <button
                  type="submit"
                  className="rounded-xl bg-brand px-6 py-3 text-xs font-bold text-white hover:bg-brand-hover shadow-brand transition-all"
                >
                  Save Changes
                </button>

                <button
                  type="button"
                  onClick={() => logout()}
                  className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:underline"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CustomerDashboardPage() {
  return (
    <Suspense fallback={<div className="min-h-screen py-20 text-center text-xs text-text-muted">Loading athlete dashboard...</div>}>
      <CustomerDashboardContent />
    </Suspense>
  );
}
