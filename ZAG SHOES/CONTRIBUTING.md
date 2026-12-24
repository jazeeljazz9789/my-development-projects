# Contributing to SOLD OUT

Thank you for your interest in contributing!

## Local Setup

1. Fork and clone the repository.
2. Copy `env.config.example.js` to `env.config.js` (never commit `env.config.js`).
3. Start the local server with `npm run dev`.

## Contribution Guidelines

- Keep changes focused and minimal; avoid altering unrelated UI/UX styling.
- Never hardcode credentials, tokens, or personal data.
- Escape all untrusted or dynamic strings before inserting into HTML (`escapeHtml` / `escapeAttr`) and validate image URLs with `sanitizeImageUrl`.
- Run `npm run check` to syntax-check all JavaScript files before opening a pull request.

## Pull Request Checklist

- [ ] No secrets or `.env` / `env.config.js` files staged.
- [ ] `npm run check` passes with zero syntax errors.
- [ ] Verified on both desktop and mobile viewports.
- [ ] Clear summary of what changed and why.
