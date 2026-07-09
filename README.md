# EN2H Booking Platform API

A REST API for managing a service catalog and customer bookings, built with NestJS and TypeScript as part of the EN2H Software Engineer Intern (NestJS) technical assignment.

## Project Overview

The platform exposes three concerns:

- **Auth** — JWT-based registration/login with refresh tokens.
- **Services** — authenticated CRUD over the bookable service catalog (title, description, duration, price, active flag).
- **Bookings** — public booking creation for customers, plus authenticated listing/status management, with business rules enforced server-side (no past-dated bookings, no double-booking a slot, no resurrecting a cancelled booking, etc.).

The database is **SQLite** by default (via `better-sqlite3`) so the project runs with zero external services — clone, `npm install`, run migrations, and it works. The schema is written to be equally valid on **PostgreSQL**; see [Switching to PostgreSQL](#switching-to-postgresql).

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | NestJS 11 + TypeScript |
| Database / ORM | SQLite (`better-sqlite3`) by default, PostgreSQL-compatible via TypeORM |
| Auth | Passport + `@nestjs/jwt`, bcrypt password hashing, access + refresh tokens |
| Validation | `class-validator` / `class-transformer`, global `ValidationPipe` |
| API Docs | `@nestjs/swagger` (OpenAPI/Swagger UI) + a companion Postman collection |
| Config | `@nestjs/config` with a Joi validation schema (fails fast on bad env vars) |
| Tests | Jest — unit tests for business logic, e2e tests against a real in-memory DB |
| Containerization | Docker + docker-compose |

## Project Structure

```
src/
  main.ts                        # bootstrap: global prefix, ValidationPipe, Swagger
  app.module.ts                  # root module wiring config/db/guards/filters
  config/                        # env config + Joi validation schema
  database/                      # TypeORM data source (CLI) + runtime config + migrations
  common/                        # cross-cutting: filters, interceptors,
                                  # decorators (@Public, @CurrentUser), pagination DTO/helper
  auth/                          # register/login/refresh/logout, JWT strategies & guards
  users/                         # User entity + service (used internally by auth)
  services/                      # Service entity, CRUD controller/service, DTOs
  bookings/                      # Booking entity, enum, controller/service, DTOs
test/
  app.e2e-spec.ts                # health check e2e
  booking-flow.e2e-spec.ts       # full auth + service + booking flow e2e
postman/                         # Postman collection + environment
```

Each domain module follows the same shape: `*.entity.ts`, `*.controller.ts`, `*.service.ts`, `*.module.ts`, `dto/`. Business rules live in the service layer; DTOs are responsible for shape/format validation only.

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
| `API_PREFIX` | Global route prefix | `api` |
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
```

The app also runs pending migrations automatically on boot (`migrationsRun: true`), so `npm run start` alone is enough for local development — the explicit commands above are for CI/production control and for generating new migrations.

## Running the Application

```bash
npm run start:dev     # watch mode
npm run start         # single run
npm run build && npm run start:prod   # production build
```

The API listens at `http://localhost:3000/api` by default. Health check: `GET /api/health`.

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

- **Swagger UI**: `http://localhost:3000/api/docs` (bearer-auth aware — click "Authorize" and paste an access token to try protected routes).
- **Swagger JSON**: `http://localhost:3000/api/docs-json`.
- **Postman**: import `postman/EN2H-Booking-Platform.postman_collection.json` and `postman/EN2H-Booking-Platform.postman_environment.json`. `Register`/`Login`/`Create Service`/`Create Booking` requests have test scripts that auto-populate `accessToken`, `refreshToken`, `serviceId`, and `bookingId` collection variables, so requests can be run top-to-bottom without manual copy-pasting.

### Endpoint Summary

**Auth** (`/api/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | Public | Create an account, returns tokens |
| POST | `/login` | Public | Authenticate, returns tokens |
| POST | `/refresh` | Refresh token | Exchange refresh token for a new pair |
| POST | `/logout` | Access token | Invalidate the stored refresh token |

**Services** (`/api/services`) — all authenticated

| Method | Path | Description |
|---|---|---|
| POST | `/` | Create a service |
| GET | `/` | List services (paginated, `search`, `isActive` filter) |
| GET | `/:id` | Get a service by id |
| PATCH | `/:id` | Update a service |
| DELETE | `/:id` | Delete a service |

**Bookings** (`/api/bookings`)

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | Public | Create a booking |
| GET | `/` | Authenticated | List bookings (paginated; filter by `status`, `serviceId`, `customerEmail`; `search` on name/email) |
| GET | `/:id` | Authenticated | Get a booking by id |
| PATCH | `/:id/status` | Authenticated | Update status (validates allowed transitions) |
| PATCH | `/:id/cancel` | Authenticated | Cancel a booking |

All list responses are shaped as `{ items, meta: { total, page, limit, totalPages } }`, and every response is wrapped as `{ success, statusCode, data }` by a global interceptor. Errors are wrapped consistently as `{ statusCode, timestamp, path, method, message, error }` by a global exception filter.

## Business Rules Implemented

- A booking must reference an existing service (404 otherwise) and the service must be `isActive` (400 otherwise).
- `bookingDate` + `bookingTime` cannot be in the past (400).
- A service cannot be double-booked for the same date/time while a non-cancelled booking already occupies that slot (409) — enforced both in the service layer (friendly error) and via a partial unique DB index as a concurrency-safe backstop.
- Status transitions are validated with an explicit state machine: `PENDING → CONFIRMED|CANCELLED`, `CONFIRMED → COMPLETED|CANCELLED`; `CANCELLED` and `COMPLETED` are terminal. This guarantees cancelled bookings can never become `COMPLETED`.
- Service management endpoints (create/update/delete/list/get) require authentication; booking creation does not.

## Testing

```bash
npm test           # unit tests
npm run test:e2e   # e2e tests (spins up the app against an in-memory SQLite DB)
npm run test:cov   # coverage report
```

Unit tests cover the booking state machine, duplicate/past-date/inactive-service rejection, and auth credential/refresh-token logic. The e2e suite drives the real HTTP layer through register → login → create service → create booking → duplicate/past-date rejection → list/filter → cancel → blocked re-completion.

## Assumptions Made

- **SQLite over PostgreSQL**: no Docker or PostgreSQL was available on the machine used to build this submission, so SQLite (explicitly allowed by the assignment) was used to guarantee a fully-tested, zero-dependency submission. The schema/migrations are written to be Postgres-compatible (see [Switching to PostgreSQL](#switching-to-postgresql)); only the driver in `data-source.ts`/`typeorm-config.service.ts` needs to change to run against Postgres.
- **Read access to services/bookings**: the assignment lists "Get All Services"/"Get Service by ID" under "authenticated users should be able to," so all `/services` routes require auth. Booking's read endpoints (`GET /bookings`, `GET /bookings/:id`) are treated as staff/admin operations and also require auth, while `POST /bookings` is public per the explicit rule "customers can create bookings without authentication."
- **Inactive services can't be booked**: not explicitly stated, but a natural extension of `isActive` existing on the model — booking against an inactive service is rejected with 400.
- **Status transition state machine**: the assignment only mandates "cancelled bookings cannot be marked as completed." A full transition map (`PENDING→CONFIRMED/CANCELLED`, `CONFIRMED→COMPLETED/CANCELLED`, terminal `CANCELLED`/`COMPLETED`) was added as a reasonable, minimal extension so `updateStatus` can't produce nonsensical states either.
- **Cancel is a dedicated PATCH**, not a `DELETE` — cancellation is a status change, not record deletion, so booking history is preserved.
- **Docker not build-verified**: see the note under [Running the Application](#running-the-application).

## Future Improvements

- Role-based access control (e.g. distinguish staff from a super-admin) rather than a single authenticated-user tier.
- Soft-delete for services instead of hard delete, to preserve booking history when a service is removed.
- Rate limiting on the public `POST /bookings` endpoint to deter abuse.
- Email/SMS notifications on booking status changes.
- CI pipeline running lint/test/build on every push, plus automated Postgres integration tests alongside the SQLite ones.
