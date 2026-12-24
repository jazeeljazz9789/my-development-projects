import { Check, Clock, Plus, Sparkles } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';
import type { VehicleSizeId } from './BookingDialog';

interface PackagesSectionProps {
  vehicleSize: VehicleSizeId;
  onChangeVehicleSize: (size: VehicleSizeId) => void;
  selectedAddOns: string[];
  onToggleAddOn: (id: string) => void;
  onBookPackage: (packageId: string) => void;
}

export function PackagesSection({
  vehicleSize,
  onChangeVehicleSize,
  selectedAddOns,
  onToggleAddOn,
  onBookPackage,
}: PackagesSectionProps) {
  return (
    <section id="packages" className="py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-blue-700 uppercase">
              Transparent Packages
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Tailored care for every vehicle size
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Select your car category to see exact doorstep pricing and session duration. Zero hidden fees.
            </p>
          </div>

          {/* Vehicle Size Switcher */}
          <div
            role="group"
            aria-label="Select vehicle category"
            className="inline-grid grid-cols-3 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xs"
          >
            {siteConfig.vehicleSizes.map((size) => {
              const active = vehicleSize === size.id;
              return (
                <button
                  key={size.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeVehicleSize(size.id)}
                  className={`min-h-[44px] cursor-pointer rounded-xl px-3 py-2 text-left transition-colors sm:px-4 ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="block text-xs font-semibold sm:text-sm">{size.label}</span>
                  <span
                    className={`hidden text-[11px] sm:block ${
                      active ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {size.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Core 3 Package Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {siteConfig.packages.map((pkg) => {
            const isPopular = pkg.popular;
            return (
              <article
                key={pkg.id}
                className={`relative flex flex-col justify-between rounded-2xl border bg-white p-7 transition-shadow ${
                  isPopular
                    ? 'border-blue-700 shadow-lg ring-1 ring-blue-700/20'
                    : 'border-slate-200 shadow-xs hover:shadow-md'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        isPopular
                          ? 'bg-blue-50 text-blue-800 ring-1 ring-blue-200'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {isPopular && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
                      {pkg.badge}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="tabular-nums">{pkg.duration[vehicleSize]}</span>
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-2xl font-bold text-slate-900">
                    {pkg.name}
                  </h3>
                  <p className="mt-2 min-h-[3rem] text-sm leading-relaxed text-slate-600">
                    {pkg.summary}
                  </p>

                  <div className="mt-5 flex items-baseline gap-2 border-y border-slate-100 py-4">
                    <span className="font-display text-3xl font-extrabold tracking-tight text-slate-900 tabular-nums">
                      {pkg.prices[vehicleSize]}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      all-inclusive doorstep
                    </span>
                  </div>

                  <ul className="mt-5 space-y-3">
                    {pkg.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                        <Check
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            isPopular ? 'text-blue-700' : 'text-emerald-600'
                          }`}
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onBookPackage(pkg.id)}
                  className={`mt-8 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-xl px-5 text-sm font-semibold transition-colors ${
                    isPopular
                      ? 'bg-blue-700 text-white shadow-xs hover:bg-blue-800'
                      : 'border border-slate-300 bg-white text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  Book {pkg.name}
                </button>
              </article>
            );
          })}
        </div>

        {/* A La Carte Add-Ons */}
        <div className="mt-14 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                Targeted Add-On Treatments
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Select any optional treatments to bundle with your booking.
              </p>
            </div>
            {selectedAddOns.length > 0 && (
              <button
                type="button"
                onClick={() => onBookPackage('deep-clean-plus')}
                className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl bg-slate-900 px-4 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Book with {selectedAddOns.length} add-on{selectedAddOns.length > 1 ? 's' : ''}
              </button>
            )}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {siteConfig.addOns.map((addon) => {
              const selected = selectedAddOns.includes(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggleAddOn(addon.id)}
                  className={`flex min-h-[96px] cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-all ${
                    selected
                      ? 'border-blue-700 bg-blue-50/60 ring-1 ring-blue-700/20'
                      : 'border-slate-200 bg-[#FAF9F6] hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div className="flex w-full items-start justify-between gap-3">
                    <span className="font-display text-sm font-bold text-slate-900">
                      {addon.name}
                    </span>
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white text-slate-600'
                      }`}
                    >
                      {selected ? (
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600">{addon.detail}</p>
                  <span className="mt-3 inline-block text-xs font-semibold text-blue-700 tabular-nums">
                    {addon.price}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
