# VitalForge Nutrition Platform

A full-stack e-commerce storefront, smart plan recommendation engine, and 1-on-1 personal coaching portal built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL + RLS)**, and **Razorpay**.

> **Core Product Model**: VitalForge sells pre-created, professionally reviewed nutrition blueprints created in advance by certified coaches—not AI-generated meal prescriptions.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Screenshots](#screenshots)
- [Project Architecture](#project-architecture)
- [Getting Started](#getting-started)
- [Environment Configuration](#environment-configuration)
- [API Documentation](#api-documentation)
- [Testing & Verification](#testing--verification)
- [Security Controls](#security-controls)
- [Future Improvements](#future-improvements)
- [Author & License](#author--license)

---

## Overview

VitalForge Nutrition combines three core pillars into a unified Next.js platform:

1. **Digital Nutrition Storefront**: Categorized catalog of pre-created diet plans across *Weight Loss*, *Weight Gain*, *Body Recomposition*, and *Ramadan Nutrition*, complete with PDF sample previews, coupon support, Razorpay checkout, and watermarked PDF generation (`jsPDF`).
2. **Smart Diet Plan Recommendation System**: A multi-step assessment engine that evaluates customer body metrics, goals, dietary preferences, and activity levels strictly against administrator-defined suitability metadata on published blueprints—never generating unverified meal plans.
3. **1-on-1 Personal Coaching & Founder Showcase**: Coaching package booking system with Coach Habeeb Rahman, client transformation before/after comparisons, an editorial Founder/About page with physique gallery, and an Enterprise Admin Portal for managing products, suitability rules, orders, bookings, and founder content.

---

## Key Features

- **Pre-Created Nutrition Storefront (`/plans`, `/plans/[slug]`, `/category/[slug]`)**:
  - Dedicated sections for Weight Loss, Weight Gain, Body Recomposition, and Ramadan Nutrition.
  - Watermarked Day-01 sample PDF preview modal prior to purchase.
  - Persistent cart drawer & coupon validation (`VITAL20`, `NEWFIT10`, `RAMADAN50`).
- **Smart Plan Matcher (`/recommendation`)**:
  - Multi-step responsive intake (Body Info → Fitness Goal → Lifestyle & Consent).
  - BMI calculation, clinical safety advisories, and strict suitability-based filtering.
- **Interactive Client Transformations & Reviews (`/`)**:
  - Draggable Before/After comparison sliders (`BeforeAfterCard`) with keyboard accessibility.
- **1-on-1 Personal Training (`/training`) & Founder Editorial (`/about`)**:
  - Coaching intake booking workflow with schedule preferences and status tracking.
  - Editorial founder profile, natural statement, credentials, and lightbox-enabled physique gallery.
- **Customer & Admin Portals (`/dashboard`, `/admin`)**:
  - Customer order history, licensed PDF downloads, and coaching booking statuses.
  - Admin analytics (`Recharts`), product & suitability CRUD, booking status management, and founder gallery CMS.

---

## Tech Stack

- **Framework**: Next.js 14.2 (`App Router`, Server/Client Components, Middleware)
- **Language**: TypeScript (`strict: true`)
- **Styling**: Tailwind CSS & Lucide React icons
- **Database & Auth**: Supabase PostgreSQL, Row Level Security (`RLS`), `@supabase/supabase-js`, `@supabase/ssr`
- **Payments**: Razorpay SDK (`razorpay`) with server-side HMAC-SHA256 verification
- **Validation & Security**: Zod schemas, IP sliding-window rate limiting, Origin/CORS middleware, CSP & HTTP security headers
- **PDF & Data Visualization**: `jspdf`, `recharts`, `canvas-confetti`

---

## Screenshots

> Add screenshots under `docs/screenshots/` and update the links below before publishing a release.

| Homepage & Hero | Smart Plan Matcher |
| --- | --- |
| ![Homepage Placeholder](docs/screenshots/home-placeholder.png) | ![Recommendation Engine Placeholder](docs/screenshots/recommendation-placeholder.png) |

| Client Transformations | Founder / About Editorial |
| --- | --- |
| ![Before After Transformations Placeholder](docs/screenshots/transformations-placeholder.png) | ![Founder About Page Placeholder](docs/screenshots/about-placeholder.png) |

---

## Project Architecture

```text
├── docs/                           # Documentation assets (add screenshots here)
├── public/                         # Static image assets (transformations, coach, about gallery)
├── supabase/
│   ├── schema.sql                  # Full PostgreSQL schema, triggers, indexes, and RLS policies
│   ├── seed.sql                    # Sample categories and coupons seed data
│   └── migrations/                 # Incremental SQL migrations (suitability, RLS hardening)
├── src/
│   ├── middleware.ts               # API CORS & origin enforcement
│   ├── app/
│   │   ├── api/
│   │   │   ├── contact/route.ts    # Validated & rate-limited support desk endpoint
│   │   │   ├── download/[id]/      # Purchase & order ownership authorization endpoint
│   │   │   └── payment/
│   │   │       ├── create-order/   # Server-side price computation & Razorpay order creation
│   │   │       └── verify/         # Constant-time HMAC-SHA256 payment signature verification
│   │   ├── about/page.tsx          # Editorial Founder / About Coach page + physique gallery
│   │   ├── admin/page.tsx          # Store control center & CMS
│   │   ├── cart/page.tsx           # Shopping bag & coupon application
│   │   ├── category/[slug]/        # Dynamic discipline landing pages
│   │   ├── checkout/               # Razorpay checkout & order completion
│   │   ├── contact/page.tsx        # Client support form
│   │   ├── dashboard/page.tsx      # Customer purchased plans & bookings portal
│   │   ├── plans/                  # Categorized blueprint explorer & product details
│   │   ├── recommendation/         # Smart Diet Plan Recommendation multi-step flow
│   │   └── training/               # 1-on-1 Personal Coaching portal
│   ├── components/                 # Reusable UI modules (cart, home, layout, products, training)
│   ├── data/mockData.ts            # Standardized catalog, reviews, and coupons dataset
│   ├── lib/
│   │   ├── pdf/generator.ts        # Client-side watermarked PDF generator
│   │   ├── pricing.ts              # Shared subtotal, coupon, and server total calculator
│   │   ├── security/               # Env guards, Zod schemas, rate limiter, API error helpers, HMAC
│   │   ├── services/               # Product, order, recommendation, training, founder services
│   │   ├── store/                  # React Auth & Cart state providers
│   │   └── supabase/               # Browser, cookie-aware SSR, and server-only Admin clients
│   └── types/index.ts              # Shared TypeScript interfaces
├── tests/                          # Unit & security tests (Node built-in test runner)
├── next.config.mjs                 # Security headers (CSP, HSTS, X-Frame-Options) & image config
├── package.json
└── tsconfig.test.json              # TypeScript test compilation config
```

---

## Getting Started

### Prerequisites

- **Node.js**: v20.x or v22.x LTS
- **npm**: v10+
- Optional for production mode: A **Supabase** project and **Razorpay** merchant test/live keys

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/vitalforge-nutrition-platform.git
cd vitalforge-nutrition-platform

# 2. Install dependencies
npm install

# 3. Copy environment template
cp .env.example .env.local
```

### Database Setup (Supabase)

1. Open the SQL Editor in your Supabase project.
2. Execute `supabase/schema.sql` to create tables, indexes, triggers, and RLS policies.
3. Run `supabase/seed.sql` to populate initial categories and coupons.
4. For existing databases, run migrations in `supabase/migrations/` in chronological order.

### Running Locally

```bash
# Development server (http://localhost:3000)
npm run dev

# Production build & start
npm run build
npm start
```

---

## Environment Configuration

Configure `.env.local` based on `.env.example`:

| Variable | Required | Scope | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | Public | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production | Server-only | Supabase service role key for download verification |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Production | Public | Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | Production | Server-only | Razorpay Key Secret for order creation & HMAC verification |
| `NEXT_PUBLIC_APP_URL` | Recommended | Public | Canonical site origin used for CORS validation & SEO |
| `NEXT_PUBLIC_DEMO_MODE` | Optional | Public | Set `false` in production to disable demo shortcuts |

---

## API Documentation

All `/api/*` routes enforce same-origin/CORS validation via `src/middleware.ts`, per-IP sliding-window rate limiting, and Zod schema validation.

### `POST /api/payment/create-order`
Computes the authoritative total from server-side product pricing & active coupons and creates a Razorpay order.
- **Request Body**: `{ items: [{ productId, quantity }], couponCode?, amount?, customerEmail? }`
- **Responses**: `200 OK` `{ id, amount, currency, keyId, mode }` | `400` validation/price mismatch | `429` rate limit | `503` gateway unconfigured in production

### `POST /api/payment/verify`
Verifies Razorpay payment completion via constant-time HMAC-SHA256 signature verification (`crypto.timingSafeEqual`).
- **Request Body**: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature, items?, couponCode?, total? }`
- **Responses**: `200 OK` `{ success: true, orderId, paymentId }` | `400` signature mismatch | `429` rate limit

### `GET /api/download/[id]?order_id=...&email=...`
Authorizes blueprint PDF downloads. Queries Supabase `orders` and `order_items` for paid ownership when server credentials are configured.
- **Responses**: `200 OK` `{ success: true, productTitle, productSlug, isAuthorized, watermark }` | `403` unauthorized order | `404` product not found

### `POST /api/contact`
Validates, sanitizes, and rate-limits customer support inquiries.
- **Request Body**: `{ name, email, subject, message }`
- **Responses**: `201 Created` `{ success: true, referenceId, email, message }` | `400` validation error | `429` rate limit

---

## Testing & Verification

```bash
# Run unit, pricing, security, and recommendation test suites
npm test

# Run strict TypeScript typechecking
npm run typecheck

# Run Next.js ESLint checks
npm run lint

# Audit production dependencies for known vulnerabilities
npm run audit:deps

# Create optimized production build
npm run build
```

---

## Security Controls

- **Zero Hardcoded Secrets**: Production API handlers refuse missing secrets rather than falling back to hardcoded test keys.
- **Server-Side Price & Signature Integrity**: Checkout totals are recalculated server-side against catalog prices, and Razorpay signatures are verified using `crypto.timingSafeEqual`.
- **HTTP Security Headers**: Configured in `next.config.mjs` (`Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`).
- **Input Sanitization & Validation**: Request payloads and auth inputs are strictly parsed with Zod (`src/lib/security/validation.ts`).
- **Database Row Level Security**: Supabase RLS isolates assessments, orders, and coaching bookings per user and blocks status/price spoofing on insert.

---

## Future Improvements

- Migrate local browser storage fallbacks (`productService`, `orderService`, `trainingService`, `founderService`) to full server-side Supabase PostgreSQL API endpoints with server-session RBAC.
- Stream pre-uploaded signed PDFs directly from private Supabase Storage buckets inside `/api/download/[id]`.
- Replace in-memory rate limiting with a distributed Redis store (e.g., Upstash) for multi-region serverless deployments.
- Add end-to-end Playwright checkout and accessibility tests in CI/CD via GitHub Actions.

---

## Author & License

- **Coach & Founder**: Habeeb Rahman — *VitalForge Nutrition*
- **Support Contact**: `support@nutritionplans.fit`
- **License**: Distributed under the [MIT License](LICENSE).
