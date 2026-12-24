# Security Policy

## Scope

This repository is a static client-side React + TypeScript + Vite web application with no backend server, database, or user authentication.

Security areas in scope include:
- Cross-site scripting (XSS) or unsafe URL handling
- Exposed secrets, credentials, or personal data in source code or Git history
- Vulnerable npm dependencies
- Client-side validation bypasses and HTTP security header misconfigurations

## Reporting a Vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, report vulnerabilities privately via GitHub Security Advisories or by contacting the maintainer directly through the email listed on their GitHub profile.

Please include:
- A description of the vulnerability and potential impact
- Steps to reproduce or a minimal proof of concept
- Any suggested remediation

You can expect an initial acknowledgment within 3–5 business days.

## Client-Side Environment Variables

All environment variables prefixed with `VITE_` are embedded in the public JavaScript bundle during build. Never store private API keys, passwords, database URLs, or tokens in `.env` files with the `VITE_` prefix.
