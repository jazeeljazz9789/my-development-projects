import { useState } from 'react';
import { ArrowLeftRight, CheckCircle2 } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

export function BeforeAfterShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [splitPercent, setSplitPercent] = useState(54);

  const current = siteConfig.transformations[activeIndex];

  return (
    <section id="results" className="border-y border-slate-200/80 bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-blue-700 uppercase">
              Real Doorstep Results
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              No studio filters. Inspect every panel in daylight.
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Drag the slider to compare pre-treatment stages against the finished ceramic and cabin restoration.
            </p>
          </div>

          <div
            role="group"
            aria-label="Select transformation preview"
            className="inline-flex rounded-xl border border-slate-200 bg-[#FAF9F6] p-1"
          >
            {siteConfig.transformations.map((item, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActiveIndex(idx);
                    setSplitPercent(54);
                  }}
                  className={`min-h-[44px] cursor-pointer rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm select-none">
              {/* After / Finished Layer */}
              <img
                src={current.afterImage}
                alt={current.afterLabel}
                width={960}
                height={720}
                loading="lazy"
                className="h-full w-full object-cover"
              />

              {/* Before / Stage Layer clipped by splitPercent */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              >
                <img
                  src={current.beforeImage}
                  alt={current.beforeLabel}
                  width={960}
                  height={720}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Divider Line & Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgba(15,23,42,0.4)]"
                style={{ left: `${splitPercent}%` }}
              >
                <div className="absolute top-1/2 left-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-md">
                  <ArrowLeftRight className="h-4 w-4" />
                </div>
              </div>

              {/* Corner Labels */}
              <span className="pointer-events-none absolute bottom-3 left-3 rounded-lg bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                {current.beforeLabel}
              </span>
              <span className="pointer-events-none absolute right-3 bottom-3 rounded-lg bg-blue-700/90 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-xs">
                {current.afterLabel}
              </span>

              {/* Native Accessible Range Input for Keyboard + Touch + Mouse */}
              <label htmlFor="comparison-slider" className="visually-hidden">
                Comparison slider percentage between {current.beforeLabel} and {current.afterLabel}
              </label>
              <input
                id="comparison-slider"
                type="range"
                min={10}
                max={90}
                value={splitPercent}
                onChange={(e) => setSplitPercent(Number(e.target.value))}
                className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
              />
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-[#FAF9F6] p-6 sm:p-8">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Verified Doorstep Standard
              </span>
              <h3 className="mt-4 font-display text-2xl font-bold text-slate-900">
                {current.title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {current.caption}
              </p>

              <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-200 pt-6">
                {current.metrics.map((metric) => (
                  <div key={metric.label}>
                    <dt className="text-xs font-medium text-slate-500">{metric.label}</dt>
                    <dd className="mt-1 font-display text-lg font-bold text-slate-900 tabular-nums">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
