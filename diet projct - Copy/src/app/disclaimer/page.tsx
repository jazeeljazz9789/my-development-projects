import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function DisclaimerPage() {
  return (
    <div className="min-h-screen py-16 bg-background">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-text-secondary hover:text-brand mb-6 transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
        </Link>

        <div className="rounded-3xl border border-surface-border bg-white p-8 sm:p-12 shadow-card">
          <div className="flex items-center gap-3.5 mb-6">
            <div className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 flex-shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-amber-700 uppercase tracking-widest">
                Mandatory Legal Notice
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-text-primary">
                HEALTH & MEDICAL DISCLAIMER
              </h1>
            </div>
          </div>

          <div className="text-xs sm:text-sm text-text-secondary space-y-6 leading-relaxed font-medium">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-amber-900 space-y-2">
              <p className="font-bold text-amber-950">
                CRITICAL NOTICE: NOT PERSONALIZED MEDICAL NUTRITION THERAPY
              </p>
              <p>
                All digital nutrition plans, PDF meal guides, and macronutrient frameworks sold on this platform are pre-created, standardized educational digital products. They are NOT tailored, customized, or prescribed for any specific individual medical diagnosis.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                1. No Doctor-Patient or Dietitian-Patient Relationship
              </h3>
              <p>
                The purchase, download, or review of any digital product from this storefront does not establish a doctor-patient, dietitian-client, or clinical healthcare relationship. The materials provided are for general educational, physical fitness, and informational purposes only.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                2. Mandatory Physician Consultation
              </h3>
              <p>
                You must consult with a licensed physician, clinical endocrinologist, or registered healthcare practitioner prior to beginning any dietary restriction, caloric deficit, or sports nutrition regimen, particularly if you:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1 text-text-secondary">
                <li>Are pregnant, planning to become pregnant, or lactating.</li>
                <li>Have Type 1 or Type 2 Diabetes, or are taking insulin or glycemic medications.</li>
                <li>Have chronic kidney disease (CKD), reduced renal filtration, or liver conditions.</li>
                <li>Have cardiovascular disorders, hypertension, or take cardiovascular medications.</li>
                <li>Have a history of disordered eating or gastrointestinal illnesses.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                3. Severe Allergies & Ingredient Disclosures
              </h3>
              <p>
                Our diet plans contain common food ingredients including dairy (milk, paneer, curd, whey), peanuts, tree nuts, soy, gluten (wheat, oats), eggs, poultry, and fish. It is your sole responsibility to inspect the ingredient lists and sample meal previews before consuming any food item. Always substitute known allergens with safe alternatives.
              </p>
            </div>

            <div>
              <h3 className="text-base font-bold text-text-primary uppercase tracking-wider mb-2">
                4. No Transformation or Medical Guarantees
              </h3>
              <p>
                We make no claims of guaranteed physical transformation, specific kilogram fat loss, or health cures. Human metabolic rates, genetic baseline factors, daily energy expenditure (NEAT), adherence consistency, and sleep architecture dictate physiological outcomes.
              </p>
            </div>

            <div className="pt-6 border-t border-surface-border text-xs text-text-muted">
              <p>Last Updated: February 2025 • Digital Nutrition Publishing Board</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
