import { Suspense, lazy, useCallback, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Droplets,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Wallet,
} from 'lucide-react';
import { siteConfig } from './data/siteConfig';
import { Header } from './components/Header';
import { PackagesSection } from './components/PackagesSection';
import { BeforeAfterShowcase } from './components/BeforeAfterShowcase';
import { FaqSection } from './components/FaqSection';
import type { VehicleSizeId } from './components/BookingDialog';
import { buildSafeWhatsAppUrl } from './utils/validation';

const BookingDialog = lazy(() =>
  import('./components/BookingDialog').then((mod) => ({ default: mod.BookingDialog }))
);

const pillars = [
  {
    icon: MapPin,
    title: 'Zero Studio Drop-Offs',
    description:
      'Skip traffic and waiting lounges. Our mobile bay operates cleanly in your home driveway, apartment lot, or office parking.',
  },
  {
    icon: Droplets,
    title: 'Paint-Safe Two-Bucket & Foam',
    description:
      'Thick pH-neutral snow foam lifts grit before a fresh plush microfiber ever touches your clear coat—eliminating wash swirls.',
  },
  {
    icon: Award,
    title: 'Global Detailing Chemistry',
    description:
      'Authentic CarPro, Koch Chemie, and Soft99 formulas calibrated for Indian dust, monsoon water spots, and harsh UV heat.',
  },
  {
    icon: Wallet,
    title: 'Pay Only After Inspection',
    description:
      'Zero booking deposits. Inspect every vent, seat rail, alloy barrel, and panel under natural daylight before settling.',
  },
];

export function App() {
  const [vehicleSize, setVehicleSize] = useState<VehicleSizeId>('sedan');
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [hasOpenedBooking, setHasOpenedBooking] = useState(false);
  const [activePackageId, setActivePackageId] = useState('deep-clean-plus');

  const handleToggleAddOn = useCallback((id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const openBookingFor = useCallback((packageId = 'deep-clean-plus') => {
    setActivePackageId(packageId);
    setHasOpenedBooking(true);
    setBookingOpen(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-slate-900">
      <Header onOpenBooking={() => openBookingFor('deep-clean-plus')} />

      <main id="main-content">
        {/* Hero Section */}
        <section className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
              <div className="lg:col-span-6">
                <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs">
                  <span className="inline-flex items-center gap-1 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                    <span className="text-slate-900 tabular-nums">{siteConfig.brand.rating}</span>
                  </span>
                  <span aria-hidden="true" className="text-slate-300">|</span>
                  <span>{siteConfig.brand.reviewCount} Verified Reviews · {siteConfig.brand.city}</span>
                </div>

                <h1
                  id="hero-heading"
                  tabIndex={-1}
                  className="mt-6 font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.35rem] lg:leading-[1.08]"
                >
                  Showroom-grade detailing, right in your driveway.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  Skip the detailing queue. Our trained mobile crew brings studio-grade snow foam,
                  140 °C steam sanitization, and 1-year ceramic protection directly to your home or
                  workplace.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={() => openBookingFor('deep-clean-plus')}
                    className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-800"
                  >
                    <span>Book Doorstep Wash</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#packages"
                    className="inline-flex min-h-[50px] items-center justify-center rounded-xl border border-slate-300 bg-white px-6 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                  >
                    Compare Packages
                  </a>
                </div>

                <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm font-medium text-slate-600">
                  <li className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>No advance payment</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>pH-neutral safe chemistry</span>
                  </li>
                  <li className="inline-flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Home or office bay</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-2.5 shadow-xl shadow-slate-900/5">
                  <img
                    src="/images/hero-puregloss.jpg"
                    alt="PureGloss detailing specialist hand-washing a black sedan with rich snow foam"
                    width={960}
                    height={720}
                    fetchPriority="high"
                    loading="eager"
                    className="aspect-[4/3] w-full rounded-2xl object-cover"
                  />

                  <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-[#FAF9F6] p-3 text-center sm:px-5">
                    <div>
                      <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                        2–4 hrs
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">Thorough Care</p>
                    </div>
                    <div className="border-x border-slate-200">
                      <p className="font-display text-lg font-bold text-slate-900 tabular-nums">
                        12 Mo
                      </p>
                      <p className="text-[11px] font-medium text-slate-500">SiO2 Ceramic Seal</p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-bold text-emerald-700">₹0 Upfront</p>
                      <p className="text-[11px] font-medium text-slate-500">Pay After Inspect</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Partner Chemistry & Standards Strip */}
        <section aria-label="Professional products and standards" className="border-y border-slate-200/80 bg-white py-6">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Formulated with global studio brands
              </p>
              <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
                {siteConfig.partnerChemistry.map((item) => (
                  <li key={item.name} className="flex items-baseline gap-2">
                    <span className="font-display text-sm font-bold tracking-tight text-slate-800">
                      {item.name}
                    </span>
                    <span className="text-xs text-slate-400">{item.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-blue-700 uppercase">
                How It Works
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Three calm steps to a spotless car
              </h2>
            </div>

            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {siteConfig.steps.map((step) => (
                <li
                  key={step.num}
                  className="rounded-2xl border border-slate-200 bg-white p-7 shadow-2xs"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 font-display text-sm font-bold text-blue-700 tabular-nums ring-1 ring-blue-100">
                    {step.num}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-slate-900">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Packages & Add-ons */}
        <PackagesSection
          vehicleSize={vehicleSize}
          onChangeVehicleSize={setVehicleSize}
          selectedAddOns={selectedAddOns}
          onToggleAddOn={handleToggleAddOn}
          onBookPackage={openBookingFor}
        />

        {/* Before & After Showcase */}
        <BeforeAfterShowcase />

        {/* Why Doorstep Detailing */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-blue-700 uppercase">
                The {siteConfig.brand.name} Standard
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Clean execution, zero rushed wipe-downs
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Every technician follows a 32-point inspection checklist covering tight seams, emblems,
                seat tracks, and wheel barrels.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <article
                    key={pillar.title}
                    className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="font-display text-lg font-bold text-slate-900">
                        {pillar.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                        {pillar.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Reviews */}
        <section id="reviews" className="border-y border-slate-200/80 bg-white py-20 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-widest text-blue-700 uppercase">
                  Client Feedback
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  Trusted by daily drivers &amp; enthusiasts
                </h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-[#FAF9F6] px-4 py-2.5 text-sm font-semibold text-slate-900">
                <div className="flex items-center gap-0.5 text-amber-400" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="tabular-nums">{siteConfig.brand.rating} / 5.0</span>
                <span className="font-normal text-slate-500">Google Reviews</span>
              </div>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {siteConfig.reviews.map((review) => (
                <article
                  key={review.name}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#FAF9F6] p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-amber-400" aria-label="5 out of 5 stars">
                        {Array.from({ length: review.rating }).map((_, i) => (
                          <Star key={i} className="h-4 w-4 fill-current" aria-hidden="true" />
                        ))}
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                        {review.packageTag}
                      </span>
                    </div>
                    <blockquote className="mt-4 text-sm leading-relaxed text-slate-700">
                      “{review.quote}”
                    </blockquote>
                  </div>

                  <footer className="mt-6 border-t border-slate-200/80 pt-4">
                    <p className="font-display text-sm font-bold text-slate-900">{review.name}</p>
                    <p className="text-xs text-slate-500">{review.vehicle}</p>
                  </footer>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <FaqSection />

        {/* Final Editorial CTA */}
        <section className="pb-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-white shadow-xl sm:px-12 sm:py-16">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-200">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Satisfaction Guaranteed · Pay After Inspection
                  </span>
                  <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Ready for a spotless drive tomorrow morning?
                  </h2>
                  <p className="mt-3 max-w-xl text-base text-slate-300">
                    Reserve your doorstep slot in under 30 seconds across {siteConfig.brand.city}.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:col-span-5 lg:justify-end">
                  <button
                    type="button"
                    onClick={() => openBookingFor('deep-clean-plus')}
                    className="inline-flex min-h-[50px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                  >
                    <span>Book Slot Online</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <a
                    href={buildSafeWhatsAppUrl(siteConfig.brand.whatsappNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-display text-base font-bold text-slate-900">
                  {siteConfig.brand.name}
                </span>
              </div>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
                Doorstep mobile car detailing, deep cabin sanitization, and 1-year ceramic protection
                built around convenience and zero paint swirls.
              </p>
              <p className="mt-4 text-xs font-medium text-slate-500">{siteConfig.brand.hours}</p>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold tracking-wider text-slate-900 uppercase">
                Service Areas
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {siteConfig.brand.serviceAreas.map((area) => (
                  <li key={area}>{area}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-bold tracking-wider text-slate-900 uppercase">
                Contact
              </h3>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                <li>
                  <a
                    href={siteConfig.brand.phoneHref}
                    className="inline-flex items-center gap-2 hover:text-slate-900"
                  >
                    <Phone className="h-4 w-4 text-blue-700" aria-hidden="true" />
                    <span className="tabular-nums">{siteConfig.brand.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${siteConfig.brand.email}`}
                    className="hover:text-slate-900"
                  >
                    {siteConfig.brand.email}
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openBookingFor('deep-clean-plus')}
                    className="cursor-pointer font-semibold text-blue-700 hover:text-blue-800"
                  >
                    Request a custom quote →
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} {siteConfig.brand.name}. All rights reserved.</p>
            <p>Customizable template · Edit details in src/data/siteConfig.ts</p>
          </div>
        </div>
      </footer>

      {hasOpenedBooking && (
        <Suspense fallback={null}>
          <BookingDialog
            isOpen={bookingOpen}
            initialPackageId={activePackageId}
            initialVehicleSize={vehicleSize}
            initialAddOns={selectedAddOns}
            onClose={() => setBookingOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;
