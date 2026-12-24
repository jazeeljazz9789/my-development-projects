# Security Policy

## Scope

This project (`kk-pickle`) is a static, client-side React + Vite showcase website. It does not process payments, store user credentials, or operate a backend database.

## Supported Versions

| Version | Supported |
| ------- | --------- |
| `main` (latest) | Yes |

## Reporting a Vulnerability

If you discover a security vulnerability in this repository (for example, a vulnerable dependency, cross-site scripting vector, or accidentally committed secret):

1. **Do not** open a public GitHub issue with sensitive exploit details.
2. Report it privately to the repository maintainer via GitHub Security Advisories (**Security → Advisories → Report a vulnerability**) or direct email configured in the repository owner's profile.
3. Include:
   - A clear description of the issue and its potential impact.
   - Steps to reproduce or the affected file/dependency.
   - Suggested remediation, if available.

## Security Practices

- Dependencies should be checked regularly with `npm audit`.
- Never commit `.env` files, API keys, tokens, or private certificates.
- When deploying to production, configure HTTP security headers at your hosting provider or reverse proxy:
  - `Content-Security-Policy`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy`
  - `Strict-Transport-Security` (when serving over HTTPS)
