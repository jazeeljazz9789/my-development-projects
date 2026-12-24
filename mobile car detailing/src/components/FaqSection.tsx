import { ChevronDown } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

export function FaqSection() {
  return (
    <section id="faq" aria-labelledby="faq-heading" className="py-20 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold tracking-widest text-blue-700 uppercase">
            Questions &amp; Answers
          </p>
          <h2
            id="faq-heading"
            className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl"
          >
            Everything about doorstep detailing
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Clear answers on parking requirements, water access, weather rescheduling, and payments.
          </p>
        </div>

        <div className="mt-10 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {siteConfig.faqs.map((faq) => (
            <details key={faq.q} className="faq-item group">
              <summary className="flex min-h-[56px] cursor-pointer items-center justify-between gap-4 px-6 py-4 text-left text-base font-semibold text-slate-900 transition-colors hover:bg-slate-50">
                <span>{faq.q}</span>
                <ChevronDown
                  className="faq-chevron h-5 w-5 shrink-0 text-slate-500"
                  aria-hidden="true"
                />
              </summary>
              <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
