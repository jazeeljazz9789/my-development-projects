# Contributing to VitalForge Nutrition Platform

Thank you for your interest in contributing to the **VitalForge Nutrition Platform**. We welcome bug fixes, security improvements, test coverage enhancements, and documentation updates.

---

## Development Workflow

1. **Fork & Clone**
   ```bash
   git clone https://github.com/<your-username>/vitalforge-nutrition-platform.git
   cd vitalforge-nutrition-platform
   npm install
   ```

2. **Create a Feature Branch**
   ```bash
   git checkout -b feat/your-feature-name
   ```

3. **Configure Local Environment**
   ```bash
   cp .env.example .env.local
   ```
   Never commit `.env.local` or real API keys.

4. **Follow Code & Security Standards**
   - Keep TypeScript strictly typed (`npm run typecheck`).
   - Validate all external/API inputs with Zod schemas in `src/lib/security/validation.ts`.
   - Never hardcode secrets, tokens, or fallback credentials.
   - Maintain existing accessibility, light theme tokens, and responsive behavior.
   - Add or update tests under `tests/` for new business logic or security rules.

5. **Run Verification Before Opening a Pull Request**
   ```bash
   npm run typecheck
   npm run lint
   npm test
   npm run build
   ```

---

## Pull Request Guidelines

- Keep PRs focused and scoped to a single concern.
- Include a clear description of the problem solved and any database migrations added under `supabase/migrations/`.
- Confirm that no `.env*`, credential files, or build artifacts are included in your diff.
