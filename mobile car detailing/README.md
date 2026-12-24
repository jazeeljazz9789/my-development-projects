# PureGloss — Mobile Car Detailing Web App

A fast, accessible, responsive landing page and doorstep booking flow for a mobile car detailing studio, built with **React 19**, **TypeScript**, **Vite 6**, and **Tailwind CSS v4**.

> **Architecture note:** This is a static client-side web application. It has no backend server, database, or authentication layer; booking requests are validated on the client and handed off to WhatsApp via a sanitized deep link (`https://wa.me/...`).

---

## Features

- **Dynamic Package & Pricing Matrix** — Toggle between Hatchback, Sedan / Compact SUV, and Full SUV / Luxury categories to view exact pricing and session duration.
- **Interactive Add-On Bundling** — Select optional detailing treatments and carry them directly into the booking modal.
- **Accessible Before/After Showcase** — Keyboard, mouse, and touch-friendly native range slider comparing exterior and interior transformations.
- **Native Modal Booking Dialog** — Built with the native `<dialog>` element (`showModal()`, light-dismiss fallback), real-time `:user-invalid` validation, whitespace/digit validation, length caps, and WhatsApp dispatch summary.
- **Graceful Error Handling** — Root React `ErrorBoundary` prevents full-screen crashes without exposing stack traces.
- **Performance & Accessibility** — Semantic HTML, skip-to-content link, reduced-motion support, eager hero image preload (`fetchPriority="high"`), lazy-loaded below-the-fold images, and lazy-loaded booking modal.
- **Security Hardening** — Environment-driven business contact config, strict `Referrer-Policy`, static deployment security headers (`public/_headers`), disabled production source maps, sanitized `tel:` and `wa.me` links, and `rel="noopener noreferrer"` on external links.

---

## Tech Stack

- **Frontend:** React 19, TypeScript 5.8
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons:** Lucide React

---

## Screenshots

> Add your own desktop and mobile screenshots under `docs/screenshots/` and update the paths below.

| Desktop Hero | Packages & Pricing | Booking Dialog |
| --- | --- | --- |
| _Coming soon_ | _Coming soon_ | _Coming soon_ |

---

## Project Architecture

```text
.
├── public/
│   ├── _headers                  # Security headers for static hosts (Netlify / Cloudflare Pages)
│   └── images/                   # Static photography assets
├── src/
│   ├── components/
│   │   ├── BeforeAfterShowcase.tsx
│   │   ├── BookingDialog.tsx     # Lazy-loaded native <dialog> booking form
│   │   ├── ErrorBoundary.tsx     # Graceful fallback UI on render errors
│   │   ├── FaqSection.tsx        # Native <details> accordion
│   │   ├── Header.tsx            # Sticky header + accessible mobile drawer
│   │   └── PackagesSection.tsx
│   ├── data/
│   │   └── siteConfig.ts         # Centralized packages, reviews, FAQs & env-based brand config
│   ├── utils/
│   │   └── validation.ts         # Pure input validation & URL sanitization helpers
│   ├── App.tsx
│   ├── index.css                 # Tailwind theme tokens & native UI styles
│   ├── main.tsx
│   └── vite-env.d.ts             # Typed Vite environment variables
├── .env.example
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── SECURITY.md
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Installation & Local Setup

### Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env` and fill in your business details:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_BRAND_NAME` | Brand display name | `PureGloss` |
| `VITE_BRAND_TAGLINE` | Header tagline | `Mobile Detailing Studio` |
| `VITE_BRAND_CITY` | Primary service city | `Kochi & Ernakulam` |
| `VITE_CONTACT_PHONE_DISPLAY` | Formatted phone number | `+91 00000 00000` |
| `VITE_CONTACT_PHONE_HREF` | `tel:` link value | `tel:+910000000000` |
| `VITE_WHATSAPP_NUMBER` | Digits-only WhatsApp number | `910000000000` |
| `VITE_CONTACT_EMAIL` | Public contact email | `hello@example.com` |

> **Security warning:** Any variable prefixed with `VITE_` is embedded into the public client bundle at build time. Never put private API keys, passwords, or secrets in `VITE_*` variables.

### 4. Run locally

```bash
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Testing & Verification

There is no automated test runner configured yet. To verify the project locally:

```bash
npm run typecheck
npm run build
npm audit
```

Recommended future testing setup:
- Unit tests for `src/utils/validation.ts` and component tests using **Vitest** + **React Testing Library**.
- End-to-end booking flow tests using **Playwright**.

---

## Deployment

This project builds to static files in `dist/` and can be deployed to Netlify, Cloudflare Pages, Vercel, or GitHub Pages.

- `public/_headers` includes recommended security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`) for Netlify and Cloudflare Pages.
- If deploying to another host, configure equivalent HTTP response headers in your platform settings.

---

## Future Improvements

- Add Vitest unit tests for `src/utils/validation.ts` and booking form validation.
- Add ESLint + Prettier configuration and a GitHub Actions CI workflow (`typecheck`, `build`, `npm audit`).
- Align `siteConfig.brand.city` and `siteConfig.brand.serviceAreas` with a single target region.
- Upgrade `@types/react` and `@types/react-dom` to `^19.x` to match React 19.
- Optimize photography assets in `public/images/` to modern WebP/AVIF formats with responsive `srcset`.

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Security

To report a security issue, please follow the process in [SECURITY.md](SECURITY.md).

## License

This project is licensed under the [MIT License](LICENSE).

## Author

- **Your Name** — [GitHub](https://github.com/<your-username>) · [LinkedIn](https://linkedin.com/in/<your-username>)
