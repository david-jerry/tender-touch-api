# TenderTouch Backend API (NestJS)

<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
<a href="https://www.npmjs.com/~nestjscore" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>

TenderTouch is an on-demand marketplace connecting verified cleaners and caregivers with users across Nigeria. This backend service handles AI-driven matching, secure payments via mobile money, real-time tracking, and a comprehensive educational certification system.

## Tech Stack

* Framework: NestJS (Node.js)
* Database: PostgreSQL with Drizzle ORM
* Authentication: Better-Auth
* Security: ArcJet (Rate limiting, Bot protection, Shield)
* Caching & Geo-Spatial: Redis (for real-time provider tracking and cursor-based pagination)
* API Documentation: Swagger/OpenAPI

## 🚀 Getting Started

### Prerequisites

* Node.js (v18+)
* Docker (for Postgres and Redis)
* PNPM (recommended for Monorepo management)

### Environment Setup

Create a **.env** file in the root directory:

#### Database

```txt
DATABASE_URL="postgresql://user:password@localhost:5432/tendertouch"
```

#### Auth & Security

```txt
BETTER_AUTH_SECRET="your_secret_here"
ARCJET_KEY="your_arcjet_key"
```

#### Redis

```txt
REDIS_URL="redis://localhost:6379"
```

#### Third Party

```txt
GOOGLE_MAPS_API_KEY="your_key"
PAYSTACK_SECRET_KEY="your_key"
```

### Installation

```sh
pnpm install
```

### Database Migrations (Drizzle)

```sh
# Generate migrations based on schema changes

$ pnpm drizzle-kit generate:pg
```

### Push changes to the database

```sh
pnpm drizzle-kit push:pg
```

## Running the App

### development

```sh
pnpm run start
```

### watch mode

```sh
$ pnpm run start:dev

# production mode

$ pnpm run start:prod
```

## Architecture Highlights

Data Access with Drizzle ORM
We use Drizzle for type-safe SQL execution. All models include a slug for optimized unique queries and createdAt for cursor-based pagination to handle high-volume service listings efficiently.
Security with ArcJet
Every request is filtered through ArcJet before reaching the controller. This provides:

* Bot Detection: Prevents automated scrapers from targeting provider data.
* Rate Limiting: Protects the Better-Auth endpoints from brute-force attacks.
Real-Time Matching (Redis)
The "Smart Match" algorithm utilizes Redis GEOADD and GEOSEARCH to find service givers within a specific kilometer radius of a homeowner in real-time.

## Educational & Certification Flow

As per the business plan, providers must complete mandatory modules to be "Verified".

* Modules: Hygiene, Safety, and Caregiving Ethics.
* Logic: Upon completion, the system updates the training_completed flag and generates a certificate valid for 2 years.
* Incentive: Certified providers are prioritized in the matching algorithm and can charge premium rates.

## Project Structure

```txt
src/
├── modules/
│   ├── auth/          # Better-Auth integration & ArcJet Guards
│   ├── bookings/      # Escrow & Job status logic
[span_13](start_span)│   ├── training/      # LMS, Quizzes, & Certification[span_13](end_span)
[span_14](start_span)│   ├── providers/     # Geo-indexing & Profile management[span_14](end_span)
[span_15](start_span)│   └── payments/      # Paystack/OPay integration[span_15](end_span)
├── db/
│   ├── schema.ts      # Drizzle table definitions
│   └── client.ts      # Database connection
└── common/
    ├── decorators/    # Custom slugs & pagination decorators
    └── middleware/    # ArcJet global security
```

## License

This project is proprietary and confidential property of Byte Stream Innovators Limited LLC.
