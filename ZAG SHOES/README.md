# SOLD OUT — Streetwear Footwear Storefront

A responsive, streetwear-inspired footwear e-commerce storefront and admin panel built with **HTML5, CSS3, Vanilla JavaScript, HTML5 Canvas, and Supabase** (Auth, Postgres, Storage, and Realtime).

## Overview

**SOLD OUT** delivers a complete multi-page retail experience with real-time catalog synchronization, mobile-first interactions, a full product details workflow, WhatsApp checkout, and a secured admin dashboard—without heavy frontend frameworks or build tooling.

## Key Features

- **Hero Showcase:** Looping 4K sneaker banner video, animated metallic `SHOE STORE` sheen typography, and balanced desktop/mobile layouts.
- **Best Sellers 3D Carousel:**
  - Crisp circular left/right navigation buttons on desktop.
  - Custom mobile horizontal swipe dot slider with a draggable black sneaker SVG handle.
- **New Arrivals & Catalog Filtering:** Responsive 4-column desktop / 2-column mobile grids with a multi-filter sheet (Sort By, dynamic Categories, Size, Label, Launch window, and Colour).
- **Full Product Details Page (`product.html`):** UK size picker, Add to Bag, instant WhatsApp ordering, wishlist toggle, and related sneakers.
- **Interactive Shoe Models (`shoe-models.html`):** Theme-switching showcase stage with a centered, organically stacked deck-of-cards switcher.
- **Editorial About Us (`about.html`):** Monochrome luxury brand story featuring a custom **HTML5 Canvas interactive particle logo** reacting smoothly to mouse and touch.
- **Contact Us (`contact.html`):** Direct WhatsApp concierge, studio details, quick-help modals, and validated inquiry form.
- **Admin Dashboard (`admin.html` / `admin-login.html`):** Supabase Auth-protected product and category CRUD, image compression & upload to Supabase Storage (`shoe-images`), and instant Realtime storefront sync.

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES2020+), HTML5 Canvas
- **Icons & Fonts:** Phosphor Icons, Google Fonts (`Inter`, `Oswald`, `Orbitron`)
- **Backend & Cloud:** Supabase (Authentication, PostgreSQL with Row Level Security, Storage, Realtime)
- **Hosting Config:** `vercel.json` and `_headers` (HTTP security headers + CSP)

## Screenshots

> Add screenshots or a short screen recording of desktop and mobile views in `docs/screenshots/` and update the links below.

- `docs/screenshots/home-desktop.png` *(placeholder)*
- `docs/screenshots/home-mobile.png` *(placeholder)*
- `docs/screenshots/shoe-models.png` *(placeholder)*
- `docs/screenshots/about-particles.png` *(placeholder)*

## Project Architecture

```text
├── index.html              # Homepage (Hero, Categories, Best Sellers, New Arrivals, Promos)
├── category.html / .js     # Dynamic category catalog & Nike-style filter modal
├── product.html / .js      # Dedicated product details & WhatsApp order page
├── shoe-models.html / .css / .js  # Interactive showcase stage & stacked card deck
├── about.html / .css / .js # Editorial brand story & Canvas interactive particle logo
├── contact.html / .js      # Customer concierge & contact form
├── admin-login.html        # Supabase Auth admin login with cooldown protection
├── admin.html / .css / .js # Protected inventory, category, & image upload dashboard
├── script.js               # Shared storefront state (bag, wishlist, search, modals, sync)
├── supabase-config.js      # Supabase client reading runtime config from env.config.js
├── supabase-schema.sql     # Database tables, strict admin RLS, Storage limits & Realtime
├── env.config.example.js   # Safe runtime configuration template (copy to env.config.js)
├── .env.example            # Environment variable reference
├── vercel.json / _headers  # Deployment security headers & CSP
└── styles.css              # Shared storefront responsive styles
```

## Installation & Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/<your-username>/<your-repo>.git
   cd <your-repo>
   ```

2. **Configure environment (do not commit `env.config.js`):**
   ```bash
   cp env.config.example.js env.config.js
   ```
   Open `env.config.js` and add your Supabase **Project URL**, **Publishable / Anon key**, and optional **WhatsApp order number** (digits only with country code).

3. **Set up Supabase Database & Storage:**
   - Open your **Supabase Dashboard → SQL Editor → New Query**.
   - Paste and execute [`supabase-schema.sql`](supabase-schema.sql).
   - Create an admin user in **Authentication → Users**, then grant admin write privileges:
     ```sql
     insert into public.admin_users (user_id, email)
     values ('<YOUR-AUTH-USER-UUID>', 'admin@yourdomain.com');
     ```

4. **Run locally:**
   ```bash
   npm run dev
   ```
   *(Required for Canvas pixel sampling on `about.html` and clean navigation without `file://` CORS issues.)*

## Scripts & Verification

```bash
npm run dev      # Serve the static storefront locally (npx serve)
npm run check    # Syntax-check all JavaScript files via node --check
```

## Security Highlights

- Zero hardcoded admin passwords or client-side auth bypasses.
- Runtime configuration isolated in gitignored `env.config.js`.
- Least-privilege Supabase RLS via `public.admin_users` and `public.is_soldout_admin()`.
- Upload MIME (`JPG`/`PNG`/`WEBP`) and 5 MB size enforcement on both client and Storage bucket.
- Output escaping (`escapeHtml` / `escapeAttr`), URL scheme validation (`sanitizeImageUrl`), and `noopener,noreferrer` external links.
- Deployment HTTP security headers (`CSP`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`).

See [SECURITY.md](SECURITY.md) for reporting guidelines.

## Future Improvements

- Move media assets (`video_4k_enhanced.mp4`, product photos) to a CDN/cloud storage to keep the Git repository lightweight.
- Add server-side Edge Functions for contact form email notifications and order logging.
- Add automated Playwright end-to-end tests covering auth guards, catalog filtering, and cart persistence.

## License

Licensed under the [MIT License](LICENSE).

## Author

Built and maintained by the **SOLD OUT** project author. Replace with your name, GitHub, and LinkedIn links before publishing.
