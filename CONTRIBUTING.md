# Contributing to Mohalla

Thank you for your interest in contributing to Mohalla!

## Getting Started

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Follow the setup instructions in [README.md](README.md) to configure `backend/` and `mohalla_app/`.
3. Never commit `.env` files, API keys, database dumps, keystores, or personal user data.

## Code Standards

- **Backend (`backend/`):**
  - Keep business logic in controllers/services and validation helpers in `src/utils/`.
  - Enforce authentication (`requireAuth`), role checks (`requireRole`), and resource ownership checks on all protected endpoints.
  - Add or update Jest + Supertest tests under `backend/tests/` for any new routes, validation, or bug fixes.
- **Flutter (`mohalla_app/`):**
  - Follow `flutter_lints` rules configured in `analysis_options.yaml`.
  - Support both light and dark themes via `AppColors` and `AppTextStyles`.
  - Run `flutter analyze` and `flutter test` before opening a pull request.

## Pull Request Checklist

- [ ] Backend tests pass (`cd backend && npm test`)
- [ ] Flutter analyzer and tests pass (`cd mohalla_app && flutter analyze && flutter test`)
- [ ] No secrets, `.env` files, or build artifacts included in the diff
- [ ] Clear PR description explaining the motivation and testing performed
