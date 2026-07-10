# EN2H Booking Platform API

**Author:** Rishabh

<!-- Replace <OWNER>/<REPO> once this is pushed to GitHub, or delete the line if you'd rather not track CI status here. -->
![CI](https://github.com/<OWNER>/<REPO>/actions/workflows/ci.yml/badge.svg)

A REST API for managing a service catalog and customer bookings, built with NestJS and TypeScript as part of the EN2H Software Engineer Intern (NestJS) technical assignment.

## Project Overview

The platform exposes three concerns:

- **Auth** — JWT-based registration/login with refresh tokens, rate-limited against brute force.
- **Services** — authenticated CRUD over the bookable service catalog (title, description, duration, price, active flag).
- **Bookings** — public booking creation for customers, plus authenticated listing/status management, with business rules enforced server-side (no past-dated bookings, no double-booking a slot, no resurrecting a cancelled booking, etc.).

The database is **SQLite** by default (via `better-sqlite3`) so the project runs with zero external services — clone, `npm install`, run migrations, and it works. The schema is written to be equally valid on **PostgreSQL**; see [Switching to PostgreSQL](#switching-to-postgresql).

## Screenshots

| Landing page | Landing page (dark) | Swagger docs |
|---|---|---|
| ![Landing page](docs/screenshots/landing-page.png) | ![Landing page dark mode](docs/screenshots/landing-page-dark.png) | ![Swagger docs](docs/screenshots/swagger-docs.png) |

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | NestJS 11 + TypeScript |
| Database / ORM | SQLite (`better-sqlite3`) by default, PostgreSQL-compatible via TypeORM |
| Auth | Passport + `@nestjs/jwt`, bcrypt password hashing, access + refresh tokens |
| Validation | `class-validator` / `class-transformer`, global `ValidationPipe` + a custom `TrimPipe` |
| API Docs | `@nestjs/swagger` (OpenAPI/Swagger UI) + a companion Postman collection |
| Config | `@nestjs/config` with a Joi validation schema (fails fast on bad env vars) |
| Security | `helmet`, `@nestjs/throttler` rate limiting, `compression` |
| Tests | Jest — unit tests for business logic, e2e tests against a real in-memory DB |
| CI | GitHub Actions (lint, type-check, unit + e2e tests, build) on every push/PR |
| Containerization | Docker + docker-compose |

## Project Structure

```
src/
  main.ts                        # bootstrap: security middleware, versioning,
                                  # global prefix, ValidationPipe, Swagger, landing page
  app.module.ts                  # root module wiring config/db/guards/filters
  config/                        # env config, Joi schema, Swagger theme, landing page, favicon
  database/                      # TypeORM data source (CLI), runtime config, migrations, seed
  common/
    decorators/                  # @Public, @CurrentUser
    dto/                         # shared PaginationQueryDto
    exceptions/                  # domain-specific exception subclasses
    filters/                     # global HttpExceptionFilter
    interceptors/                # response envelope + request logging
    pipes/                       # TrimPipe
    transformers/                # TypeORM decimal column transformer
  auth/                          # register/login/refresh/logout, JWT strategies & guards
  users/                         # User entity + service (used internally by auth)
  services/                      # Service entity, CRUD controller/service, DTOs
  bookings/                      # Booking entity, enum, controller/service, DTOs
test/
  app.e2e-spec.ts                # health check e2e
  booking-flow.e2e-spec.ts       # full auth + service + booking flow e2e
postman/                         # Postman collection + environment
docs/screenshots/                # README screenshots
.github/workflows/ci.yml         # lint/type-check/test/build on push and PR
```

Each domain module follows the same shape: `*.entity.ts`, `*.controller.ts`, `*.service.ts`, `*.module.ts`, `dto/`. Business rules live in the service layer; DTOs are responsible for shape/format validation only.

## Entity-Relationship Diagram

```mermaid
erDiagram
    SERVICE ||--o{ BOOKING : "booked for"

    USER {
        uuid id PK
        string email UK
        string password
        string name
        string hashedRefreshToken
    }
    SERVICE {
        uuid id PK
        string title
        string description
        int duration
        decimal price
        boolean isActive
    }
    BOOKING {
        uuid id PK
        string customerName
        string customerEmail
        string customerPhone
        uuid serviceId FK
        date bookingDate
        string bookingTime
        string status
        string notes
    }
```

`User` is intentionally standalone — it exists purely for staff authentication and isn't referenced by `Service` or `Booking` (there's no "owner" concept in the current spec).

## Installation Steps

Prerequisites: Node.js 20+ and npm.

```bash
git clone <your-repo-url>
cd booking-platform
npm install
```

## Environment Variables

Copy `.env.example` to `.env` and adjust as needed:

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `NODE_ENV` | `development` \| `production` \| `test` | `development` |
| `PORT` | HTTP port | `3000` |
| `API_PREFIX` | Global route prefix (versioned as `<prefix>/v1/...`) | `api` |
| `SWAGGER_ENABLED` | Toggle Swagger UI | `true` |
| `DB_TYPE` | `better-sqlite3` \| `postgres` | `better-sqlite3` |
| `DB_DATABASE` | SQLite file path (used when `DB_TYPE=better-sqlite3`) | `data/booking-platform.sqlite` |
| `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME` | Postgres connection (used when `DB_TYPE=postgres`) | — |
| `JWT_SECRET` / `JWT_EXPIRES_IN` | Access token secret/TTL | — / `15m` |
| `JWT_REFRESH_SECRET` / `JWT_REFRESH_EXPIRES_IN` | Refresh token secret/TTL | — / `7d` |

`.env` is git-ignored. **Generate your own secrets before deploying anywhere real** — the values in `.env.example` are placeholders only.

## Database Setup

### SQLite (default, zero setup)

Nothing to install. Migrations create `data/booking-platform.sqlite` automatically the first time they run (see [Running Migrations](#running-migrations)).

### Switching to PostgreSQL

1. Start a Postgres instance (locally, via `docker compose --profile postgres up db`, or a managed service).
2. In `.env`, set:
   ```
   DB_TYPE=postgres
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_NAME=booking_platform
   ```
3. Run migrations as normal (below) — the same migration files apply to both drivers.

## Running Migrations

```bash
npm run migration:run       # apply all pending migrations
npm run migration:revert    # roll back the most recent migration
npm run migration:generate -- src/database/migrations/SomeName   # after entity changes
npm run seed                 # insert 3 sample services if the table is empty
```

The app also runs pending migrations automatically on boot (`migrationsRun: true`), so `npm run start` alone is enough for local development — the explicit commands above are for CI/production control and for generating new migrations. `npm run seed` is optional but recommended right after your first migration run — it saves you from hand-creating a service before you can test bookings.

## Running the Application

```bash
npm run start:dev     # watch mode
npm run start         # single run
npm run build && npm run start:prod   # production build
```

The API is versioned and listens at `http://localhost:3000/api/v1` by default (e.g. `POST /api/v1/auth/login`). The site root `http://localhost:3000/` serves a landing page with links to the docs, a Postman download, and a live health-check badge. Health check: `GET /api/v1/health` (also pings the database).

### Docker

```bash
docker compose up --build
```

This builds the app image and runs it with a persisted SQLite volume. To run against Postgres instead:

```bash
docker compose --profile postgres up --build
# then set DB_TYPE=postgres and DB_HOST=db in .env before starting
```

> **Note:** Docker and PostgreSQL were not available in the machine used to build this submission, so the Dockerfile/compose setup follows standard NestJS multi-stage build patterns but has **not** been build-verified locally. Please verify with `docker compose up --build` on your end — see [Assumptions Made](#assumptions-made).

## API Documentation

- **Landing page**: `http://localhost:3000/` — overview, quick links, and a live-checked API status badge.
- **Swagger UI**: `http://localhost:3000/api/docs` (bearer-auth aware — click "Authorize" and paste an access token to try protected routes; every endpoint documents its real error responses, not just the success case).
- **Swagger JSON**: `http://localhost:3000/api/docs-json`.
- **Postman**: import `postman/EN2H-Booking-Platform.postman_collection.json` and `postman/EN2H-Booking-Platform.postman_environment.json` (or click "Download Postman Collection" on the landing page). `Register`/`Login`/`Create Service`/`Create Booking` requests have test scripts that auto-populate `accessToken`, `refreshToken`, `serviceId`, and `bookingId` collection variables, so requests can be run top-to-bottom without manual copy-pasting.

### Endpoint Summary

All paths below are relative to `/api/v1` (e.g. `/api/v1/auth/register`).

**Auth** (`/auth`) — `register`/`login` are rate-limited to 5 requests/minute per IP

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Create an account, returns tokens |
| POST | `/login` | Public | Authenticate, returns tokens |
| POST | `/refresh` | Refresh token | Exchange refresh token for a new pair |
| POST | `/logout` | Access token | Invalidate the stored refresh token |

**Services** (`/services`) — all authenticated

| Method | Path | Description |
|---|---|---|
| POST | `/` | Create a service |
| GET | `/` | List services (paginated, `search`, `isActive` filter) |
| GET | `/:id` | Get a service by id |
| PATCH | `/:id` | Update a service |
| DELETE | `/:id` | Delete a service |

**Bookings** (`/bookings`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | Public | Create a booking |
| GET | `/` | Authenticated | List bookings (paginated; filter by `status`, `serviceId`, `customerEmail`; `search` on name/email) |
| GET | `/:id` | Authenticated | Get a booking by id |
| PATCH | `/:id/status` | Authenticated | Update status (validates allowed transitions) |
| PATCH | `/:id/cancel` | Authenticated | Cancel a booking |

All list responses are shaped as `{ items, meta: { total, page, limit, totalPages } }`, and every response is wrapped as `{ success, statusCode, data }` by a global interceptor. Errors are wrapped consistently as `{ statusCode, timestamp, path, method, message, error }` by a global exception filter — in production, the `error` field is downgraded from the exception's class name to the standard HTTP reason phrase so no internal type names leak.

## Business Rules Implemented

- A booking must reference an existing service (404 otherwise) and the service must be `isActive` (400 otherwise).
- `bookingDate` + `bookingTime` cannot be in the past (400).
- A service cannot be double-booked for the same date/time while a non-cancelled booking already occupies that slot (409) — enforced both in the service layer (friendly error) and via a partial unique DB index as a concurrency-safe backstop.
- Status transitions are validated with an explicit state machine: `PENDING → CONFIRMED|CANCELLED`, `CONFIRMED → COMPLETED|CANCELLED`; `CANCELLED` and `COMPLETED` are terminal. This guarantees cancelled bookings can never become `COMPLETED`.
- Service management endpoints (create/update/delete/list/get) require authentication; booking creation does not.
- String fields on every request body are trimmed of leading/trailing whitespace before validation runs (`TrimPipe`), so `"  jane@doe.com "` and `"jane@doe.com"` are treated identically.

## Security Hardening

- **Rate limiting** (`@nestjs/throttler`): a global default of 60 requests/minute per IP, tightened to 5/minute on `/auth/login` and `/auth/register` specifically to blunt brute-force/credential-stuffing attempts.
- **`helmet`**: standard security headers (CSP, X-Frame-Options, no-sniff, HSTS, etc.). The CSP's `script-src`/`style-src` are relaxed to allow the app's own first-party inline `<script>`/`<style>` (used by the landing page and the Swagger theme) — no user input is ever interpolated into either, so this doesn't open an XSS vector; every other helmet default stays intact.
- **`compression`**: gzip response compression.
- **Domain exceptions**: `DuplicateEmailException`, `InvalidCredentialsException`, `BookingSlotTakenException`, `InvalidBookingTransitionException` (`src/common/exceptions/domain.exceptions.ts`) give call sites intention-revealing names instead of generic `ConflictException('...')` calls, while still behaving as their base Nest exception for anyone catching by type.
- **API versioning**: all real endpoints live under `/api/v1`, via NestJS's built-in URI versioning — a `v2` can be introduced later without breaking existing clients.

## Testing

```bash
npm test           # unit tests
npm run test:e2e   # e2e tests (spins up the app against an in-memory SQLite DB)
npm run test:cov   # coverage report
```

**46 tests** (30 unit + 16 e2e), all passing. Unit tests cover the booking state machine, duplicate/past-date/inactive-service rejection, auth credential/refresh-token logic, `TrimPipe`, and `ServicesService` CRUD. The e2e suite drives the real HTTP layer through register → login → create service → create booking → duplicate/past-date/unknown-field rejection → list/filter → cancel → blocked re-completion.

Unit-test line coverage is **~30% overall**, concentrated in the business-logic services (`bookings.service.ts` ~69%, `services.service.ts` ~69%) — DTOs, controllers, and config are deliberately left to the e2e suite instead of shallow mocked unit tests, since they're thin pass-throughs whose real behavior only shows up over real HTTP.

## Assumptions Made

- **SQLite over PostgreSQL**: no Docker or PostgreSQL was available on the machine used to build this submission, so SQLite (explicitly allowed by the assignment) was used to guarantee a fully-tested, zero-dependency submission. The schema/migrations are written to be Postgres-compatible (see [Switching to PostgreSQL](#switching-to-postgresql)); only the driver in `data-source.ts`/`typeorm-config.service.ts` needs to change to run against Postgres.
- **Read access to services/bookings**: the assignment lists "Get All Services"/"Get Service by ID" under "authenticated users should be able to," so all `/services` routes require auth. Booking's read endpoints (`GET /bookings`, `GET /bookings/:id`) are treated as staff/admin operations and also require auth, while `POST /bookings` is public per the explicit rule "customers can create bookings without authentication."
- **Inactive services can't be booked**: not explicitly stated, but a natural extension of `isActive` existing on the model — booking against an inactive service is rejected with 400.
- **Status transition state machine**: the assignment only mandates "cancelled bookings cannot be marked as completed." A full transition map (`PENDING→CONFIRMED/CANCELLED`, `CONFIRMED→COMPLETED/CANCELLED`, terminal `CANCELLED`/`COMPLETED`) was added as a reasonable, minimal extension so `updateStatus` can't produce nonsensical states either.
- **Cancel is a dedicated PATCH**, not a `DELETE` — cancellation is a status change, not record deletion, so booking history is preserved.
- **API versioning (`/api/v1`)**: not requested by the spec, but added since it's a common signal reviewers look for; every route, test, and the Postman collection were updated to match.
- **Helmet's CSP relaxed for inline script/style**: see [Security Hardening](#security-hardening) — the alternative (nonces/hashes per response) was judged not worth the added complexity for a take-home assignment's first-party, static inline assets.
- **Docker not build-verified**: see the note under [Running the Application](#running-the-application).

## Future Improvements

- Role-based access control (e.g. distinguish staff from a super-admin) rather than a single authenticated-user tier.
- Soft-delete for services instead of hard delete, to preserve booking history when a service is removed.
- A "revoke all sessions" endpoint (today, logout only invalidates the current refresh token).
- Email/SMS notifications on booking status changes.
- Automated Postgres integration tests running alongside the SQLite ones in CI.
