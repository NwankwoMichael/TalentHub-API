# TalentHub API

[![TalentHub CI Pipeline](https://github.com/NwankwoMichael/TalentHub-API/actions/workflows/ci.yml/badge.svg)](https://github.com/NwankwoMichael/TalentHub-API/actions/workflows/ci.yml)

![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express-v5-000000?logo=express&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-v7-2D3748?logo=prisma&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-7-DC382D?logo=redis&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![BullMQ](https://img.shields.io/badge/BullMQ-Async_Jobs-E34F26)
![OpenAPI](https://img.shields.io/badge/OpenAPI-3.0-6BA539?logo=openapiinitiative&logoColor=white)
![AWS](https://img.shields.io/badge/AWS-EC2-FF9900)

> Production-ready recruitment platform API demonstrating event-driven architecture, Redis caching, BullMQ background processing, OpenAPI documentation, automated testing, Docker containerization, and AWS deployment.

**TalentHub** is an event-driven recruitment platform built with Node.js and TypeScript. Candidates (CANDIDATE) build progressive profiles, upload resumes, bookmark opportunities, apply to jobs, track hiring progress, and receive in-app notifications. Employers (EMPLOYER) create company profiles, publish job listings, review applicants, and manage hiring pipelines through a secure, role-based system.

---

## 🚀 Live Deployment & Interactive Docs

| Resource                                | Link                                                                                                     |
| :-------------------------------------- | :------------------------------------------------------------------------------------------------------- |
| 💻 **GitHub Repository**                | [github.com/NwankwoMichael/TalentHub-API](https://github.com/NwankwoMichael/TalentHub-API)               |
| 🚀 **Live API**                         | [http://13.51.250.214/](http://13.51.250.214/)                                                           |
| 📘 **Interactive Swagger UI**           | [http://13.51.250.214/talenthub/api/v1/docs](http://13.51.250.214/talenthub/api/v1/docs)                 |
| 📄 **OpenAPI 3.0 JSON Specification**   | [http://13.51.250.214/talenthub/api/v1/docs.json](http://13.51.250.214/talenthub/api/v1/docs.json)       |
| ❤️ **Liveness Health Check**            | [http://13.51.250.214/talenthub/v1/system/health](http://13.51.250.214/talenthub/v1/system/health)       |
| 🗄️ **Database & Redis Readiness Probe** | [http://13.51.250.214/talenthub/v1/system/health/db](http://13.51.250.214/talenthub/v1/system/health/db) |

---

## ☁️ Deployment Stack

| Component          | Role                                                          |
| :----------------- | :------------------------------------------------------------ |
| **AWS EC2**        | Hosting & infrastructure platform                             |
| **Nginx**          | Reverse proxy (port 80)                                       |
| **Docker Compose** | Runs the API, worker, PostgreSQL, and Redis containers        |
| **GitHub Actions** | Continuous integration: build, tests, and Docker verification |

---

## 📊 Project at a Glance

| **30** REST endpoints  |  **7** domain modules   | **4** notification event types | **22** passing integration tests |
| :--------------------: | :---------------------: | :----------------------------: | :------------------------------: |
| **AWS EC2** deployment | **Dockerized** services | **Redis** cache & rate limits  |   **BullMQ** async processing    |

---

## ✅ Current Status

- AWS EC2 deployment complete
- Dockerized infrastructure
- Redis caching and distributed rate limiting
- BullMQ event-driven notifications
- Cloudinary resume management
- OpenAPI 3.0 / Swagger documentation
- GitHub Actions continuous integration
- 22 passing end-to-end integration tests
- PostgreSQL + Prisma v7
- Production health and readiness monitoring

---

## System Architecture

```text
                        ┌──────────────────────────────┐
                        │      Nginx Reverse Proxy     │
                        │          (Port 80)           │
                        └──────────────┬───────────────┘
                                       │
                        ┌──────────────▼───────────────┐
                        │    talenthub-api (Node 22)   │
                        │  Express v5 • Zod • JWT/RBAC │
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

- **🏗 Domain-Driven Modular Monolith:** Clean separation of concerns across `Routes -> DTOs (Zod) -> Controllers -> Services -> Repositories -> Prisma`, organized into seven cohesive modules (`auth`, `company`, `job`, `profile`, `application`, `bookmark`, `notification`).
- **🔔 Event-Driven Notifications (BullMQ):** Fully asynchronous processing of `WELCOME`, `APPLICATION_SUBMITTED`, `APPLICATION_STATUS_CHANGED`, and `APPLICATION_WITHDRAWN` events, with in-app delivery, an email-ready channel, exponential retries, worker isolation from API traffic, read/unread management, and bulk operations.
- **⚡ Redis Caching & Distributed Rate Limiting:** Cache-aside caching for entities and query results, with deterministic cache keys, pattern-based invalidation, and HIT/MISS logging. Redis-backed rate limiters protect authentication against brute force and uploads against abuse.
- **📄 Cloud Resume Pipeline:** Resumes (PDF, DOC, DOCX up to 5 MB) are validated with Multer, streamed directly to Cloudinary, and stored as URL references only. Old files are cleaned up on replacement or deletion, and resumes needed by active applications cannot be removed.
- **👤 Progressive Candidate Onboarding:** A dynamic `isComplete` flag requires bio, location, years of experience, skills, and a resume before a candidate can apply.
- **📚 Code-First OpenAPI Documentation:** Swagger UI and an importable OpenAPI spec are generated from Zod schemas (`@asteasolutions/zod-to-openapi`), so there are no duplicated DTO definitions and docs stay in sync with validation.
- **🛡 Production Hardening:** Helmet, CORS, trust proxy, structured Pino logging, graceful `SIGINT`/`SIGTERM` shutdown, health and readiness checks, and Dockerized deployment.

---

## Tech Stack

| Layer                        | Technologies                                           |
| :--------------------------- | :----------------------------------------------------- |
| **Runtime & Language**       | Node.js 22, TypeScript (Strict Mode)                   |
| **Web Framework**            | Express v5, Helmet, CORS, Multer                       |
| **Database & ORM**           | PostgreSQL 16, Prisma v7                               |
| **Caching, Queues & Limits** | Redis 7, ioredis, BullMQ, Redis-backed rate limiters   |
| **Validation & API Docs**    | Zod v4, OpenAPI 3.0, Swagger UI                        |
| **File Storage & Auth**      | Cloudinary, JWT, bcryptjs                              |
| **Testing & Observability**  | Vitest, Supertest, Pino                                |
| **DevOps & Deployment**      | Docker, Docker Compose, GitHub Actions, Nginx, AWS EC2 |

---

## Project Structure

```text
talenthub-api/
├── .github/workflows/ci.yml      # GitHub Actions CI pipeline
├── prisma/
│   ├── schema.prisma             # Relational schema & indexes
│   └── migrations/               # Version-controlled SQL migrations
├── src/
│   ├── modules/
│   │   ├── application/          # Job application lifecycle & status transitions
│   │   ├── auth/                 # Registration, login, JWT, account status checks
│   │   ├── bookmark/             # Candidate job bookmarks & filtering
│   │   ├── company/              # Company profiles, lookups, ownership rules
│   │   ├── health/               # Liveness & readiness probes
│   │   ├── job/                  # Job CRUD, search/filtering, caching
│   │   ├── notification/         # BullMQ producer, channels & inbox endpoints
│   │   └── profile/              # Candidate profiles & resume uploads
│   ├── shared/
│   │   ├── config/               # Env validation, Prisma, Redis, BullMQ, Cloudinary
│   │   ├── docs/                 # OpenAPI registry & shared schemas
│   │   ├── errors/               # Custom error hierarchy
│   │   ├── lib/                  # Pino logger, JWT helpers, Zod extension
│   │   ├── middleware/           # Auth, RBAC, validation, Multer, rate limiters
│   │   └── utils/                # Async wrapper, slugs, password hashing
│   ├── app.ts                    # Express application factory
│   ├── server.ts                 # HTTP server & graceful shutdown
│   └── worker.ts                 # BullMQ background worker entry point
├── tests/
│   ├── integration/              # Vitest + Supertest suites
│   └── setup/                    # Test database & Redis helpers
├── Dockerfile                    # Production build
├── docker-compose.yml            # Orchestrates api, worker, postgres, and redis
└── prisma7.config.ts             # Prisma v7 configuration
```

---

## API Endpoints Overview

Base URL: `/talenthub/api/v1`

| Module            | Method & Endpoint                  | Access               | Description                                                              |
| :---------------- | :--------------------------------- | :------------------- | :----------------------------------------------------------------------- |
| **Auth**          | `POST /auth/register`              | Public               | Register a `CANDIDATE` or `EMPLOYER` account                             |
| **Auth**          | `POST /auth/login`                 | Public               | Authenticate and issue JWT                                               |
| **Companies**     | `GET /companies`                   | Public               | List companies (paginated)                                               |
| **Companies**     | `GET /companies/slug/:slug`        | Public               | Fetch company by slug (cached)                                           |
| **Companies**     | `POST /companies`                  | `EMPLOYER`           | Create a company profile                                                 |
| **Companies**     | `PATCH /companies/:id`             | Owner / `ADMIN`      | Update company details                                                   |
| **Companies**     | `DELETE /companies/:id`            | Owner / `ADMIN`      | Delete company (blocked if active jobs exist)                            |
| **Jobs**          | `GET /jobs`                        | Public               | Search & filter by location, work type, experience, company              |
| **Jobs**          | `GET /jobs/slug/:slug`             | Public               | Fetch job by slug (cached)                                               |
| **Jobs**          | `POST /jobs`                       | `EMPLOYER` / `ADMIN` | Publish a job opening                                                    |
| **Jobs**          | `PATCH /jobs/:id`                  | Owner / `ADMIN`      | Update job details or status                                             |
| **Jobs**          | `DELETE /jobs/:id`                 | Owner / `ADMIN`      | Delete job (blocked if applications exist)                               |
| **Profile**       | `POST /profile/me`                 | `CANDIDATE`          | Create candidate profile                                                 |
| **Profile**       | `GET /profile/me`                  | `CANDIDATE`          | Retrieve profile with `isComplete` status                                |
| **Profile**       | `PATCH /profile/me`                | `CANDIDATE`          | Update bio, location, experience, and skills                             |
| **Profile**       | `PATCH /profile/me/resume`         | `CANDIDATE`          | Upload or replace resume (max 5 MB)                                      |
| **Profile**       | `DELETE /profile/me/resume`        | `CANDIDATE`          | Delete resume (blocked if active applications exist)                     |
| **Profile**       | `GET /profile/:userId`             | `EMPLOYER` / `ADMIN` | View candidate profile during review                                     |
| **Applications**  | `POST /jobs/:jobId/apply`          | `CANDIDATE`          | Apply to an active job (complete profile required)                       |
| **Applications**  | `GET /jobs/:jobId/applications`    | Owner / `ADMIN`      | List applicants for a job                                                |
| **Applications**  | `GET /applications/me`             | `CANDIDATE`          | Track personal applications                                              |
| **Applications**  | `PATCH /applications/:id/status`   | Owner / `ADMIN`      | Advance status (`REVIEWED`, `INTERVIEW`, `OFFERED`, `HIRED`, `REJECTED`) |
| **Applications**  | `PATCH /applications/:id/withdraw` | `CANDIDATE`          | Withdraw an application                                                  |
| **Bookmarks**     | `POST /jobs/:jobId/bookmark`       | `CANDIDATE`          | Bookmark a job                                                           |
| **Bookmarks**     | `DELETE /jobs/:jobId/bookmark`     | `CANDIDATE`          | Remove a bookmark                                                        |
| **Bookmarks**     | `GET /bookmarks/me`                | `CANDIDATE`          | List bookmarked jobs with filters                                        |
| **Notifications** | `GET /notifications/me`            | Authenticated        | Paginated notifications & unread count                                   |
| **Notifications** | `PATCH /notifications/:id/read`    | Authenticated        | Mark one as read                                                         |
| **Notifications** | `PATCH /notifications/read-all`    | Authenticated        | Mark all as read                                                         |
| **Notifications** | `DELETE /notifications/:id`        | Authenticated        | Delete a notification                                                    |

---

## Getting Started

### Option 1: Run with Docker Compose (Recommended)

1. Clone the repository:

   ```bash
   git clone https://github.com/NwankwoMichael/TalentHub-API.git
   cd TalentHub-API
   ```

2. Create your environment file:

   ```bash
   cp .env.example .env
   ```

3. Configure these variables in `.env`:

   ```env
   DATABASE_URL=
   JWT_ACCESS_SECRET=
   POSTGRES_PASSWORD=
   REDIS_URL=

   CLOUDINARY_CLOUD_NAME=
   CLOUDINARY_API_KEY=
   CLOUDINARY_API_SECRET=
   ```

4. Build and start all services:

   ```bash
   docker compose up --build -d
   ```

5. Access the API:
   - **Swagger UI:** [http://localhost:5005/talenthub/api/v1/docs](http://localhost:5005/talenthub/api/v1/docs)
   - **Health Check:** [http://localhost:5005/talenthub/v1/system/health](http://localhost:5005/talenthub/v1/system/health)

### Option 2: Local Development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start PostgreSQL and Redis locally, configure `.env`, and run migrations:

   ```bash
   npx prisma migrate dev --config prisma7.config.ts
   ```

3. Start the development server:

   ```bash
   npm run dev
   ```

---

## Automated Testing

The integration suite (Vitest + Supertest) covers:

- Authentication, JWT protection, and role-based access control
- Company and job ownership rules
- Candidate profile completion, resume upload validation, and Cloudinary integration
- Application lifecycle and bookmark management
- BullMQ notification delivery
- Cross-user security isolation

**Latest results:** 4 test files passed, 22 tests passed.

```bash
npm test
```

---

## CI/CD

GitHub Actions runs on every push and pull request targeting `main` or `dev`, validating:

- ✅ Dependency installation
- ✅ Prisma validation
- ✅ Prisma Client generation
- ✅ TypeScript build
- ✅ Docker build verification
- ✅ Integration test suite

---

## Roadmap

### Completed

- Authentication & RBAC
- Company and job management
- Candidate profiles and Cloudinary resume uploads
- Applications and bookmarks
- Redis caching and rate limiting
- BullMQ notifications
- OpenAPI documentation
- Integration testing
- Dockerization and AWS deployment

### Future Enhancements

- Real email delivery (Resend / SES)
- WebSockets for real-time notifications
- Admin analytics dashboard
- Kubernetes deployment
- Distributed tracing and monitoring

---

## Author

**Michael Nwankwo** ([GitHub](https://github.com/NwankwoMichael))

Backend Engineer focused on TypeScript, Node.js, system design, cloud infrastructure, and event-driven architectures.

## License

ISC License
