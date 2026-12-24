# Security Policy

## Supported Versions

Security updates are applied to the latest `main` branch of both `backend/` and `mohalla_app/`.

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please **do not** open a public GitHub issue. Instead:

1. Contact the maintainer privately via GitHub Security Advisories or private email.
2. Include steps to reproduce, affected files/endpoints, and potential impact.
3. Allow reasonable time for a fix and coordinated disclosure before sharing details publicly.

## Security Best Practices for Deployment

- Always run the backend with `NODE_ENV=production`.
- Set a strong, randomly generated `JWT_SECRET` (at least 32 characters).
- Configure `ALLOWED_ORIGINS` strictly to trusted production frontend origins.
- Use HTTPS for all API traffic (`API_BASE_URL=https://...` in release Flutter builds).
- Never commit `.env`, database credentials, or Android release keystores (`.jks`, `.keystore`, `key.properties`) to version control.
