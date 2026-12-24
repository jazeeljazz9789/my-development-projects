# Contributing

Thank you for your interest in contributing to this project!

## Development Workflow

1. Fork the repository and create a new branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies and create your local `.env` from `.env.example`:
   ```bash
   npm install
   cp .env.example .env
   ```
3. Make your changes following these guidelines:
   - Keep TypeScript strictly typed (avoid `any`).
   - Do not commit `.env`, API keys, personal phone numbers, or build artifacts (`dist/`).
   - Preserve accessibility (semantic headings, labels, keyboard focus, `prefers-reduced-motion`).
   - Keep changes focused and minimal.
4. Verify your changes before opening a pull request:
   ```bash
   npm run typecheck
   npm run build
   ```
5. Open a pull request describing what changed, why, and how you tested it.

## Reporting Bugs

Open an issue with:
- A clear description of the bug
- Steps to reproduce
- Expected vs. actual behavior
- Browser and device details (if UI-related)
