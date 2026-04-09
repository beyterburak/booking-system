# Booking System

Full-stack booking management system built with Next.js, NestJS, PostgreSQL, and Drizzle ORM.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, TailwindCSS |
| Backend | NestJS, TypeScript |
| Validation | Zod (shared between frontend and backend) |
| Database | PostgreSQL 16, Drizzle ORM |
| Auth | JWT (`passport-jwt`) |
| Monorepo | Turborepo + pnpm workspaces |

---

## Project Structure

```text
booking-system/
├── apps/
│   ├── web/          -> Next.js frontend (port 3000)
│   └── api/          -> NestJS backend (port 4000)
├── packages/
│   └── schemas/      -> Shared Zod type definitions
├── pnpm-workspace.yaml
└── turbo.json
```

---

## Setup

### Requirements

- Node.js 20+
- pnpm 9+
- Docker (for PostgreSQL)

### 1. Install dependencies

```bash
git clone <repo-url>
cd booking-system
pnpm install
```

### 2. Create environment files

Create the local environment files for each app:

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Then fill in the values inside `apps/api/.env`.

### 3. Start the database

```bash
docker run --name booking-db \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=booking_db \
  -p 5432:5432 \
  -d postgres:16
```

### 4. Run migrations

```bash
pnpm --filter api run db:migrate
```

### 5. Start the development servers

```bash
pnpm dev
# web -> http://localhost:3000
# api -> http://localhost:4000
```

---

## Environment Variables

### `apps/api/.env`

| Variable | Description | Example |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection URL | `postgresql://postgres:password@localhost:5432/booking_db` |
| `JWT_SECRET` | JWT signing secret | `change-me-in-production` |
| `PORT` | API port | `4000` |

### `apps/web/.env.local`

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API base URL | `http://localhost:4000` |

---

## Database Setup

### Schema

```text
users
├── id          UUID (PK)
├── email       VARCHAR(255) UNIQUE
├── password    VARCHAR(255)         -- bcrypt hash
├── name        VARCHAR(255)
└── created_at  TIMESTAMP

bookings
├── id          UUID (PK)
├── user_id     UUID (FK -> users.id)
├── date        VARCHAR(10)          -- "2024-03-15"
├── time_slot   VARCHAR(10)          -- "09:00"
├── duration    VARCHAR(10)          -- "60min"
├── status      VARCHAR(20)          -- "confirmed"
└── created_at  TIMESTAMP

INDEX: bookings_date_timeslot_unique (date, time_slot) -- prevents double booking
```

### Migration commands

```bash
# Generate migration files
pnpm --filter api run db:generate

# Apply migrations to the database
pnpm --filter api run db:migrate

# Open Drizzle Studio
pnpm --filter api run db:studio
```

---

## API Documentation

Base URL: `http://localhost:4000`

### Auth

#### `POST /auth/register`

Creates a new user account.

**Request body:**
```json
{
  "name": "Alex Johnson",
  "email": "alex@example.com",
  "password": "123456"
}
```

**Response `201`:**
```json
{
  "access_token": "eyJhbGc...",
  "userId": "uuid",
  "email": "alex@example.com"
}
```

---

#### `POST /auth/login`

Signs in an existing user.

**Request body:**
```json
{
  "email": "alex@example.com",
  "password": "123456"
}
```

**Response `200`:** Same format as `POST /auth/register`.

**Error responses:**

| Code | Description |
|---|---|
| `401` | Invalid email or password |

---

#### `GET /auth/me` 🔒

Returns the currently authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response `200`:**
```json
{
  "id": "uuid",
  "email": "alex@example.com",
  "name": "Alex Johnson",
  "createdAt": "2024-03-15T10:00:00Z"
}
```

---

### Bookings

#### `GET /bookings/available`

Returns available booking slots for a specific date.

**Query params:**

| Param | Required | Description | Example |
|---|---|---|---|
| `date` | Yes | Date in `YYYY-MM-DD` format | `2024-06-15` |
| `timezone` | No | IANA timezone, defaults to `UTC` | `Europe/Istanbul` |

**Response `200`:**
```json
[
  {
    "timeSlot": "09:00",
    "available": true,
    "duration": "60min",
    "utcTime": "2024-06-15T06:00:00.000Z"
  },
  {
    "timeSlot": "10:00",
    "available": false,
    "duration": "60min",
    "utcTime": "2024-06-15T07:00:00.000Z"
  }
]
```

**Error responses:**

| Code | Description |
|---|---|
| `400` | Past date, invalid format, or invalid timezone |

---

#### `POST /bookings` 🔒

Creates a new booking.

**Headers:** `Authorization: Bearer <token>`

**Request body:**
```json
{
  "date": "2024-06-15",
  "timeSlot": "09:00",
  "duration": "60min"
}
```

**Response `201`:**
```json
{
  "message": "Booking created successfully",
  "booking": {
    "id": "uuid",
    "userId": "uuid",
    "date": "2024-06-15",
    "timeSlot": "09:00",
    "duration": "60min",
    "status": "confirmed",
    "createdAt": "2024-03-15T10:00:00Z"
  }
}
```

**Error responses:**

| Code | Description |
|---|---|
| `400` | Invalid slot, invalid format, or invalid timezone |
| `401` | Missing or invalid token |
| `409` | Slot already booked |

---

#### `GET /bookings/my` 🔒

Returns the authenticated user's bookings.

**Headers:** `Authorization: Bearer <token>`

**Response `200`:**
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "date": "2024-06-15",
    "timeSlot": "09:00",
    "duration": "60min",
    "status": "confirmed",
    "createdAt": "2024-03-15T10:00:00Z"
  }
]
```

Protected endpoints require the `Authorization: Bearer <token>` header.

---

## Tests

```bash
# All backend tests
pnpm --filter api exec jest --runInBand

# Backend unit tests only
pnpm --filter api exec jest src/bookings/bookings.service.spec.ts src/auth/auth.service.spec.ts --runInBand

# Backend integration tests only
pnpm --filter api exec jest test/bookings.e2e-spec.ts --runInBand

# Frontend E2E tests
pnpm --filter web run e2e

# Coverage report
pnpm --filter api exec jest --coverage --runInBand
```

Current coverage: about `89%` statements and `77%` branches.

---

## Development Commands

```bash
pnpm dev              # Start all apps
pnpm build            # Production build
pnpm lint             # Run lint across the workspace
pnpm typecheck        # Run TypeScript checks

pnpm --filter api run db:generate   # Generate migrations
pnpm --filter api run db:migrate    # Apply migrations
pnpm --filter api run db:studio     # Open Drizzle Studio
```
