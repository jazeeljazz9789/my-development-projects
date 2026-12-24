# Contributing to KK Pickle

Thank you for your interest in contributing to this project! Contributions that improve code quality, accessibility, performance, or documentation are welcome.

## Getting Started

1. Fork the repository and create a new branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Guidelines

- Keep changes focused and well-scoped.
- Match the existing code style and formatting conventions.
- Do **not** commit `.env` files, secrets, `node_modules/`, or `dist/`.
- Respect the existing UI/UX design unless the change explicitly targets a visual improvement.
- Verify that the production build succeeds before opening a pull request:
  ```bash
  npm run build
  ```

## Pull Request Process

1. Provide a clear title and summary of your changes.
2. Include screenshots or a short screen recording for any visual or animation changes.
3. Ensure there are no console errors or broken asset paths.
4. Keep commit messages descriptive (e.g., `fix: remove unused logo import`).

## Reporting Bugs

Please open a GitHub issue with:
- A clear description of the bug.
- Steps to reproduce.
- Browser, OS, and Node.js versions.
- Screenshots or console errors if applicable.
