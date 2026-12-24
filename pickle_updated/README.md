# KK Pickle – Interactive Product Showcase

An interactive, scroll-driven product showcase website for **KK Pickle**, built with **React**, **Vite**, and **GSAP (ScrollTrigger)**. The experience pairs layered hero animations with pinned scroll transitions and editorial typography to highlight authentic pickle varieties.

## Features

- **Multi-Layer Floating Hero:** Independent CSS keyframe animations for the pickle jar, spices, garlic cloves, and curry leaves with depth shadows.
- **Scroll-Driven Product Storytelling:** Pinned, scrubbed **GSAP ScrollTrigger** transitions that smoothly scale, rotate, and cycle through four varieties (**Mango**, **Lemon**, **Garlic**, and **Mixed** pickle).
- **Parallax Lifestyle Section:** Scroll-linked image motion paired with staggered headline and subtitle reveals.
- **Explore Product Grid:** Responsive 4-column product grid (1-column on mobile) with hover zoom and staggered entrance animations.
- **Editorial Brand Design:** Custom CSS variable palette (cream, deep green, spice red, warm gold), Google Fonts (`Playfair Display`, `Bodoni Moda`, `Inter`), and a fixed `mix-blend-mode: difference` navigation bar.
- **Error Boundary & Reduced Motion Support:** Root-level React `ErrorBoundary` fallback UI and `@media (prefers-reduced-motion: reduce)` handling for accessibility.

## Tech Stack

- **Frontend:** React 18, JavaScript (ES6+)
- **Build Tool:** Vite 5
- **Animations:** GSAP 3 (`ScrollTrigger`) & CSS Keyframes
- **Styling:** Custom CSS3 (CSS Variables, Flexbox, Grid, `mix-blend-mode`)
- **Typography:** Google Fonts (`Playfair Display`, `Bodoni Moda`, `Inter`)

## Screenshots

> Add screenshots or a short demo GIF in a `docs/screenshots/` folder and replace the placeholders below.

- **Hero Section:** `![Hero Section](docs/screenshots/hero.png)`
- **Scroll Showcase:** `![Scroll Showcase](docs/screenshots/showcase.png)`
- **Product Grid:** `![Product Grid](docs/screenshots/grid.png)`

## Project Architecture

```text
kk-pickle/
├── images/                  # Static brand and hero layer imagery
├── src/
│   ├── components/
│   │   └── ErrorBoundary.jsx  # Root React error boundary
│   ├── App.jsx              # Main application and GSAP ScrollTrigger logic
│   ├── index.css            # Global styles, design tokens, animations, responsive rules
│   └── main.jsx             # React entry point
├── .env.example             # Example environment variables template
├── .gitignore               # Ignored files and build artifacts
├── CONTRIBUTING.md          # Contribution guidelines
├── index.html               # HTML entry point, fonts, and metadata
├── LICENSE                  # MIT License
├── package.json             # Dependencies and npm scripts
├── SECURITY.md              # Security policy and reporting guidelines
└── vite.config.js           # Vite configuration
```

## Getting Started

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (v9 or higher)

### Installation

```bash
git clone https://github.com/jazeeljazz9789/my-development-projects.git
cd my-development-projects
npm install
```

### Environment Configuration

This project currently runs entirely on the client side and does **not** require environment variables or API keys.

If you extend it with API integrations in the future, copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

> Never commit real credentials or `.env` files to version control.

### Running Locally

Start the development server:

```bash
npm run dev
```

Vite will print a local URL (typically `http://localhost:5173`).

### Production Build

Create an optimized production bundle:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Testing & Verification

No automated test suite is configured yet. Before publishing changes, verify:

```bash
npm run build
npm audit
```

## Security Notes

- This is a static client-side frontend with no backend, authentication, or database.
- When deploying (Vercel, Netlify, Cloudflare Pages, Nginx, etc.), configure standard HTTP security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, and `Permissions-Policy`).
- See [SECURITY.md](SECURITY.md) for vulnerability reporting instructions.

## Future Improvements

- Add interactive product detail views and functional shopping cart state.
- Add distinct photography for each pickle variety in the scroll showcase and product grid.
- Rename image assets with spaces (e.g., `new Pickle background .jpg`) to kebab-case and convert large PNG/JPG assets to WebP/AVIF for faster loading.
- Configure ESLint and Prettier in `devDependencies` so `npm run lint` works out of the box.
- Add automated tests (e.g., Vitest + React Testing Library) and a GitHub Actions CI workflow.
- Add semantic `<button>` / `<a>` navigation controls and ARIA labels for improved keyboard accessibility.

## Author

- **GitHub:** [https://github.com/jazeeljazz9789](https://github.com/jazeeljazz9789)
- **Repository:** [https://github.com/jazeeljazz9789/my-development-projects](https://github.com/jazeeljazz9789/my-development-projects)
- **LinkedIn:** `https://linkedin.com/in/<your-handle>`
