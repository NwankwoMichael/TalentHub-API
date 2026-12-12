# TalentHub API

[![TalentHub CI Pipeline](https://github.com)](https://github.com)
![Node.js](https://shields.io)
![TypeScript](https://shields.io)
![Express](https://shields.io)
![PostgreSQL](https://shields.io)
![Prisma](https://shields.io)
![Redis](https://shields.io)
![Docker](https://shields.io)

**TalentHub** is a production-grade, event-driven recruitment platform REST API that connects job seekers (`CANDIDATE`) with hiring organizations (`EMPLOYER`). Candidates build progressive profiles, upload resumes, bookmark opportunities, and track applications, while employers publish roles, manage company pages, review applicants, and advance hiring pipelines.

Built as a **Modular Monolith** paired with an **asynchronous BullMQ background worker**, TalentHub demonstrates end-to-end backend engineering: strict TypeScript contracts, Zod runtime validation, JWT authentication & RBAC, Redis read-through caching and distributed rate limiting, automated integration testing, and multi-container Docker deployment on AWS EC2.

---

## Live Deployment & Interactive Docs

- **Interactive Swagger UI:** `http://13.51.250.214/talenthub/api/v1/docs`
- **OpenAPI 3.0 JSON Spec:** `http://13.51.250.214/talenthub/api/v1/docs.json`
- **Liveness Health Check:** `http://13.51.250.214/talenthub/v1/system/health`
- **Database & Redis Readiness:** `http://13.51.250.214/talenthub/v1/system/health/db`

---

## System Architecture

```text
                        ┌──────────────────────────────┐
                        │      Nginx Reverse Proxy      │
                        │          (Port 80)            │
                        └──────────────┬───────────────┘
                                       │
                        ┌──────────────▼───────────────┐
                        │     talenthub-api (Node 22)   │
                        │  Express v5 • Zod • JWT/RBAC  │
                        └───┬──────────┬───────────┬───┘
                            │          │           │
         Prisma v7 (pg)     │          │           │  Cloudinary SDK
        ┌───────────────────┘          │           └──────────────────┐
        ▼                              ▼                              ▼
┌────────────────┐          ┌─────────────────────┐        ┌─────────────────────┐
│ PostgreSQL 16  │          │       Redis 7       │        │     Cloudinary      │
│ Primary Store  │          │ Cache • Rate Limit  │        │   Resume Storage    │
└───────▲────────┘          │   • BullMQ Queue    │        └─────────────────────┘
        │                   └──────────┬──────────┘
        │                              │
        │                   ┌──────────▼──────────┐
        └───────────────────┤  talenthub-worker   │
          Persist In-App    │   BullMQ Consumer   │
          Notifications     │  (In-App + Email)   │
                            └─────────────────────┘
```

### Core Engineering Highlights

- **Domain-Driven Modular Monolith:** Clean separation of concerns across `Routes -> DTOs (Zod) -> Controllers -> Services -> Repositories -> Prisma` for 7 cohesive modules (`auth`, `company`, `job`, `profile`, `application`, `bookmark`, `notification`).
- **Event-Driven Notifications (BullMQ):** Decoupled background worker (`talenthub-worker`) processes domain events (`WELCOME`, `APPLICATION_SUBMITTED`, `APPLICATION_STATUS_CHANGED`, `APPLICATION_WITHDRAWN`) with exponential backoff retries (`3` attempts) and pluggable delivery channels (In-App DB active + Email delivery slot ready).
- **Redis Caching & Distributed Rate Limiting:** Read-through JSON caching (`CACHE HIT` / `CACHE MISS`) with automatic write-through invalidation on mutations, plus Redis-backed sliding rate limiters protecting auth, uploads, and general API routes.
- **Cloud Resume Pipeline:** Memory-buffered `Multer` validation (PDF, DOC, DOCX up to 5MB) streamed directly to Cloudinary with automatic asset cleanup on replacement or deletion—and active-application safeguards preventing deletion of resumes currently under employer review.
- **Progressive Candidate Onboarding:** Dynamic `isComplete` profile evaluation ensuring candidates satisfy required profile fields and resume upload before submitting job applications.
- **Code-First OpenAPI 3.0 Documentation:** Auto-generated Swagger UI and Postman-importable OpenAPI JSON derived directly from Zod validation schemas (`@asteasolutions/zod-to-openapi`).
- **Production Hardening & Graceful Shutdown:** Configured with `Helmet` security headers, configurable CORS, proxy trust (`trust proxy`), structured `Pino` logging, and coordinated `SIGINT`/`SIGTERM` shutdown across HTTP, BullMQ, PostgreSQL, and Redis.

---

## Tech Stack

| Layer                        | Technologies                                                                        |
| :--------------------------- | :---------------------------------------------------------------------------------- |
| **Runtime & Language**       | Node.js 22 (ESM), TypeScript (Strict Mode, `exactOptionalPropertyTypes`)            |
| **Web Framework**            | Express v5, Helmet, CORS, Multer                                                    |
| **Database & ORM**           | PostgreSQL 16, Prisma v7 (`@prisma/adapter-pg`)                                     |
| **Caching, Queues & Limits** | Redis 7, ioredis, BullMQ, `express-rate-limit` + `rate-limit-redis`                 |
| **Validation & API Docs**    | Zod v4, `@asteasolutions/zod-to-openapi`, `swagger-ui-express`                      |
| **File Storage & Auth**      | Cloudinary SDK, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`                        |
| **Testing & Observability**  | Vitest, Supertest, Pino                                                             |
| **DevOps & Deployment**      | Docker, Multi-stage `Dockerfile`, Docker Compose, GitHub Actions CI, Nginx, AWS EC2 |

---

## Project Structure

```text
talenthub-api/
├── .github/workflows/ci.yml      # GitHub Actions CI (Postgres + Redis services, Vitest, Docker build)
├── prisma/
│   ├── schema.prisma             # Relational schema & indexes
│   └── migrations/               # Version-controlled SQL migrations
├── src/
│   ├── modules/
│   │   ├── application/          # Job application lifecycle & pipeline status transitions
│   │   ├── auth/                 # Registration, login, JWT issuance, account status checks
│   │   ├── bookmark/             # Candidate job bookmarks & filtered retrieval
│   │   ├── company/              # Company profiles, slug lookups, ownership RBAC
│   │   ├── health/               # Liveness & PostgreSQL/Redis readiness probes
│   │   ├── job/                  # Job CRUD, search/filtering, Redis caching
│   │   ├── notification/         # BullMQ queue producer, worker, channels & inbox endpoints
│   │   └── profile/              # Progressive candidate profiles & Cloudinary resume uploads
│   ├── shared/
│   │   ├── config/               # Env validation, Prisma v7 adapter, Redis, BullMQ, Cloudinary
│   │   ├── docs/                 # OpenAPI 3.0 registry & shared schemas
│   │   ├── errors/               # Custom operational error hierarchy
│   │   ├── lib/                  # Pino logger, JWT helpers, Zod OpenAPI extension
│   │   ├── middleware/           # Auth guard, RBAC restrictTo, Zod validation, Multer, rate limiters
│   │   └── utils/                # Async wrapper, slug generator, password hashing
│   ├── app.ts                    # Express application factory
│   ├── server.ts                 # HTTP server & graceful shutdown
│   └── worker.ts                 # Standalone BullMQ background worker entry point
├── tests/
│   ├── integration/              # End-to-end Vitest + Supertest suites (22 tests)
│   └── setup/                    # Isolated DB migration, truncation & Redis/BullMQ reset helpers
├── Dockerfile                    # Multi-stage production Alpine build (non-root user)
├── docker-compose.yml            # Orchestrates api, worker, postgres, and redis
└── prisma7.config.ts             # Prisma v7 datasource & migration configuration
```

---

## API Endpoints Overview

Base URL: `/talenthub/api/v1`

| Module            | Method & Endpoint                | Access               | Description                                                         |
| :---------------- | :------------------------------- | :------------------- | :------------------------------------------------------------------ |
| **Auth**          | `POST /auth/register`            | Public               | Register a `CANDIDATE` or `EMPLOYER` account                        |
| **Auth**          | `POST /auth/login`               | Public               | Authenticate credentials and issue JWT                              |
| **Companies**     | `GET /companies`                 | Public               | List companies (paginated)                                          |
| **Companies**     | `GET /companies/slug/:slug`      | Public               | Fetch company by URL slug (Redis-cached)                            |
| **Companies**     | `POST /companies`                | `EMPLOYER`           | Create a company profile                                            |
| **Companies**     | `PATCH /companies/:id`           | Owner / `ADMIN`      | Update company details                                              |
| **Companies**     | `DELETE /companies/:id`          | Owner / `ADMIN`      | Delete company (blocked if active jobs exist)                       |
| **Jobs**          | `GET /jobs`                      | Public               | Search & filter jobs by location, workType, experience, company     |
| **Jobs**          | `GET /jobs/slug/:slug`           | Public               | Fetch job details by slug (Redis-cached)                            |
| **Jobs**          | `POST /jobs`                     | `EMPLOYER` / `ADMIN` | Publish a new job opening                                           |
| **Jobs**          | `PATCH /jobs/:id`                | Owner / `ADMIN`      | Update job details or status                                        |
| **Jobs**          | `DELETE /jobs/:id`               | Owner / `ADMIN`      | Delete job (blocked if applications exist)                          |
| **Profile**       | `POST /profile/me`               | `CANDIDATE`          | Create candidate profile                                            |
| **Profile**       | `GET /profile/me`                | `CANDIDATE`          | Retrieve profile with dynamic `isComplete` status                   |
| **Profile**       | `PATCH /profile/me`              | `CANDIDATE`          | Update bio, location, experience, and skills                        |
| **Profile**       | `PATCH /profile/me/resume`       | `CANDIDATE`          | Upload/replace resume (`multipart/form-data`, max 5MB)              |
| **Profile**       | DELETE /profile/me/resume        | CANDIDATE            | Delete resume (blocked if active applications exist)                |
| **Profile**       | GET /profile/:userId             | EMPLOYER / ADMIN     | View candidate profile during hiring review                         |
| **Applications**  | POST /jobs/:jobId/apply          | CANDIDATE            | Apply to an active job (requires complete profile + resume)         |
| **Applications**  | GET /jobs/:jobId/applications    | Owner / ADMIN        | List applicants for a specific job                                  |
| **Applications**  | GET /applications/me             | CANDIDATE            | Track personal job applications                                     |
| **Applications**  | PATCH /applications/:id/status   | Owner / ADMIN        | Advance application (REVIEWED, INTERVIEW, OFFERED, HIRED, REJECTED) |
| **Applications**  | PATCH /applications/:id/withdraw | CANDIDATE            | Withdraw a pending/active application                               |
| **Bookmarks**     | POST /jobs/:jobId/bookmark       | CANDIDATE            | Bookmark a job                                                      |
| **Bookmarks**     | DELETE /jobs/:jobId/bookmark     | CANDIDATE            | Remove a bookmark                                                   |
| **Bookmarks**     | GET /bookmarks/me                | CANDIDATE            | List bookmarked jobs with filters                                   |
| **Notifications** | GET /notifications/me            | Authenticated        | Fetch paginated notifications & unread badge count                  |
| **Notifications** | PATCH /notifications/:id/read    | Authenticated        | Mark a single notification as read                                  |
| **Notifications** | PATCH /notifications/read-all    | Authenticated        | Mark all unread notifications as read                               |
| **Notifications** | DELETE /notifications/:id        | Authenticated        | Delete a notification                                               |

Getting Started

Option 1: Run with Docker Compose (Recommended)

1. Clone the repository:
   bash git clone https://github.com cd TalentHub-API
2. Configure environment variables:
   bash cp .env.example .env  
   Fill in JWT*ACCESS_SECRET, POSTGRES_PASSWORD, and your CLOUDINARY*\* credentials in .env.
3. Build and launch all services (api, worker, postgres, redis):
   bash docker compose up --build -d
4. Access the API:
   • Swagger UI: http://localhost:5005/talenthub/api/v1/docs
   • Health Check: http://localhost:5005/talenthub/v1/system/health/db

Option 2: Local Development Setup

1. Install dependencies:
   bash npm install
2. Start PostgreSQL and Redis locally, configure .env, and run migrations:
   bash npx prisma migrate dev --config prisma7.config.ts
3. Start the API server and BullMQ worker:
   bash npm run dev

Automated Testing

TalentHub includes an isolated integration test suite powered by Vitest and Supertest covering Auth/RBAC, Company & Job ownership rules, progressive onboarding with mocked Cloudinary uploads, and asynchronous BullMQ notification delivery.

```bash

Configure .env.test pointing to an isolated test DB & Redis DB index

npm test
```

License

ISC License — built by Michael Nwankwo.
