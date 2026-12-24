# Security Policy

## Supported Versions

Security updates and patches are actively applied to the main branch of this repository.

---

## Reporting a Vulnerability

If you discover a security vulnerability in this repository (such as authentication bypass, payment verification flaws, injection vectors, or exposed credentials), **please do not open a public GitHub issue**.

Instead, please report it privately so it can be investigated and patched before public disclosure:

- **Security Contact**: `support@nutritionplans.fit` (Subject: `[SECURITY] VitalForge Vulnerability Report`)
- **Include**:
  - Clear description of the vulnerability and affected files or endpoints
  - Steps to reproduce or proof-of-concept request
  - Potential security impact

We aim to acknowledge security reports within 48 hours and provide a remediation timeline after verification.

---

## Security Architecture Highlights

- **Payment Integrity**: Razorpay payments are verified server-side using constant-time HMAC-SHA256 signature verification (`crypto.timingSafeEqual`) alongside authoritative server-side catalog & coupon total checks.
- **Demo Mode Isolation**: Development demo conveniences (1-click demo accounts and sandbox checkout) are disabled in production unless explicitly opted in via `NEXT_PUBLIC_DEMO_MODE=true`.
- **Input Validation & Rate Limiting**: API route handlers validate request bodies and query parameters with Zod and apply sliding-window per-IP rate limiting.
- **Transport & Browser Hardening**: Configured HTTP security headers (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, `Permissions-Policy`) and same-origin/CORS validation in `src/middleware.ts`.
- **Database Access Control**: Supabase PostgreSQL tables use Row Level Security (RLS) to isolate customer orders, assessments, and training bookings by authenticated ownership.
