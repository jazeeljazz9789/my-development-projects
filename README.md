# Mohalla — Local Community Services & Transport Marketplace

Mohalla is a full-stack multi-role marketplace application connecting customers with trusted local service professionals, neighborhood transport (auto, car, bus), and emergency ambulance services.

Built with a **Flutter** client (Android, Web, Desktop) and a **Node.js + Express + Prisma + PostgreSQL/PostGIS** backend.

---

## Features

- **Multi-Role Architecture**
  - **Customer:** Browse categories, search providers, discover nearby professionals on an interactive map, save favorite providers, book services, track transport/ambulance requests, rate completed bookings, and submit support tickets.
  - **Entrepreneur (Provider):** Manage service listings and pricing, update business location/radius and contact preferences, and accept/update booking statuses.
  - **Admin:** View platform overview metrics, manage users, review and approve/reject provider listings, manage service categories, and triage support tickets.
- **Geospatial Discovery:** Location-aware filtering and distance sorting powered by **PostGIS** (`ST_DWithin`, `ST_Distance`).
- **Security Controls:** JWT authentication, bcrypt password hashing, role-based access control (RBAC), resource ownership checks (IDOR prevention), server-side booking price validation, Helmet headers, CORS policy enforcement, and endpoint-level rate limiting.
- **Adaptive UI:** Light, Dark, and System theme modes persisted via `SharedPreferences`.

---

## Technologies Used

### Frontend (`mohalla_app/`)
- **Flutter & Dart** (`sdk >= 3.0.0`)
- **State & Storage:** `provider`, `flutter_secure_storage`, `shared_preferences`
- **Maps & Location:** `flutter_map`, `latlong2`, `geolocator`, `geocoding`
- **Networking & UI:** `http`, `google_fonts`, `url_launcher`, `permission_handler`, `image_picker`

### Backend (`backend/`)
- **Runtime & Framework:** Node.js, Express
- **Database & ORM:** PostgreSQL with PostGIS extension, Prisma ORM (`@prisma/client`, `@prisma/adapter-pg`)
- **Security & Auth:** `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Testing:** Jest, Supertest

---

## Screenshots

> Add app screenshots in `docs/screenshots/` and update the links below before publishing.

| Customer Home (Light / Dark) | Provider Profile & Booking | Admin Dashboard |
| :---: | :---: | :---: |
| *Screenshot placeholder* | *Screenshot placeholder* | *Screenshot placeholder* |

---

## Project Architecture

```text
app/
├── backend/                     # Node.js + Express REST API
│   ├── prisma/
│   │   ├── migrations/          # Prisma SQL migrations (PostGIS setup)
│   │   ├── schema.prisma        # Relational + geospatial data model
│   │   └── migrateData.js       # Data import script
│   ├── src/
│   │   ├── config/              # Env validation & Prisma client setup
│   │   ├── controllers/         # Business logic (auth, bookings, providers, etc.)
│   │   ├── middleware/          # JWT auth, RBAC, centralized error handler
│   │   ├── routes/              # Express route definitions + rate limiters
│   │   ├── utils/               # Pagination, validation, distance, response helpers
│   │   └── server.js            # Express app entry point
│   ├── tests/                   # Jest + Supertest API & security tests
│   └── .env.example             # Environment variable template
│
├── mohalla_app/                 # Flutter client application
│   ├── lib/
│   │   ├── core/                # Config, constants, API client, theme
│   │   ├── models/              # Data models
│   │   ├── navigation/          # AppRouter
│   │   ├── repositories/        # API repository abstractions
│   │   ├── screens/             # Auth, Customer, Entrepreneur, Admin, Location, Transport
│   │   ├── services/            # Auth, SecureStorage, Location, OTP services
│   │   └── widgets/             # Reusable UI widgets
│   └── test/                    # Flutter unit & theme tests
│
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── README.md
└── SECURITY.md
```

---

## Prerequisites

- **Node.js** v18+ and **npm**
- **PostgreSQL** 14+ with the **PostGIS** extension enabled (local or hosted such as Supabase)
- **Flutter SDK** 3.x+ (with Chrome or Android SDK configured)

---

## Installation & Environment Configuration

### 1. Clone the repository

```bash
git clone -b mohalla https://github.com/jazeeljazz9789/my-development-projects.git
cd my-development-projects
```

### 2. Configure the Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` with your local/hosted PostgreSQL credentials and a strong random `JWT_SECRET` (at least 32 characters in production):

```env
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/mohalla
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000
JWT_SECRET=your_random_secret_at_least_32_characters
JWT_EXPIRES_IN=7d
```

Generate the Prisma client and apply migrations:

```bash
npx prisma generate
npx prisma migrate deploy
```

### 3. Configure the Flutter App

```bash
cd ../mohalla_app
flutter pub get
```

---

## How to Run Locally

### Start the Backend Server

```bash
cd backend
npm run dev
```

Verify the health endpoint:

```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

### Run the Flutter App

Open a second terminal in `mohalla_app/`:

- **Web (Chrome):**
  ```bash
  flutter run -d chrome
  ```
- **Android Emulator:**
  ```bash
  flutter run --dart-define=API_BASE_URL=http://10.0.2.2:3000/api
  ```
- **Physical Mobile Device (same Wi-Fi network):**
  ```bash
  flutter run --dart-define=API_BASE_URL=http://<YOUR_PC_LAN_IP>:3000/api
  ```
- **Production Release Build:**
  ```bash
  flutter build apk --release --dart-define=API_BASE_URL=https://api.yourdomain.com/api
  ```

---

## API Documentation

Base URL: `http://localhost:3000/api` (Health check: `GET /health`)

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a `customer` or `entrepreneur` account (rate-limited).
- `POST /api/auth/login` — Authenticate with email/phone and password; returns JWT and user profile (rate-limited).
- `GET /api/auth/me` — Fetch current authenticated user (`Bearer` token required).
- `PUT /api/auth/me` — Update current authenticated user profile.

### Categories (`/api/categories`)
- `GET /api/categories` — List service categories (paginated).
- `GET /api/categories/:id` — Get category by ID.
- `POST /api/categories` — Create category *(Admin only)*.
- `PUT /api/categories/:id` — Update category *(Admin only)*.
- `DELETE /api/categories/:id` — Delete unused category *(Admin only)*.

### Providers & Services (`/api/providers`, `/api/services`)
- `GET /api/providers` — List/search verified active providers; supports `latitude`, `longitude`, `radius`, `category`, `transportType`, `search`, and pagination.
- `GET /api/providers/saved` — List saved providers for authenticated user.
- `GET /api/providers/:id` — Get provider details.
- `PUT /api/providers/:id` — Update provider profile *(Owner or Admin)*.
- `POST /api/providers/:id/save` / `DELETE /api/providers/:id/save` — Save or unsave a provider.
- `GET /api/providers/:providerId/services` — List services for a provider.
- `POST /api/providers/:providerId/services` — Create service *(Entrepreneur owner)*.
- `GET /api/services/:id` — Get service details.
- `PUT /api/services/:id` / `DELETE /api/services/:id` — Update or delete service *(Entrepreneur owner)*.

### Bookings & Support (`/api/bookings`, `/api/support`)
- `GET /api/bookings` — List bookings scoped to authenticated customer/entrepreneur (or all for admin).
- `GET /api/bookings/:id` — Get booking details *(Owner/Provider/Admin)*.
- `POST /api/bookings` — Create booking (price derived server-side from service record).
- `PATCH /api/bookings/:id/status` — Transition booking status with role-enforced state validation.
- `POST /api/bookings/:id/rate` — Submit rating (`1–5`) for a completed booking.
- `POST /api/support` — Submit a support ticket or problem report.

### Admin (`/api/admin`, Admin JWT required)
- `GET /api/admin/dashboard` — Platform summary metrics.
- `GET /api/admin/users` / `GET /api/admin/users/:id` — List/inspect users.
- `GET /api/admin/support` / `GET /api/admin/support/:id` / `PUT /api/admin/support/:id/status` — Manage support tickets.

### OTP (`/api/otp`)
- `POST /api/otp/send-otp` & `POST /api/otp/verify-otp` — Currently disabled (`503`) pending SMS provider integration.

---

## Testing

### Backend Unit & Security Tests

```bash
cd backend
npm test
```

### Flutter Analysis & Tests

```bash
cd mohalla_app
flutter analyze
flutter test
```

---

## Future Improvements

- Integrate a production SMS/Email OTP verification provider and password-reset flow.
- Add real-time ride/booking status updates over WebSockets or Server-Sent Events.
- Wire CI/CD workflows (GitHub Actions) for automated `jest`, `flutter analyze`, and `flutter test` checks on pull requests.
- Add dedicated Android release keystore configuration via `key.properties` (excluded from Git).

---

## Author

- **Jazeel** — Full-Stack & Mobile Developer
- GitHub: https://github.com/jazeeljazz9789
