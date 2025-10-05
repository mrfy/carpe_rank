# architecture.md

**Project:** Carpenters Ranking  
**Version:** 1.0 (MVP – Tech Stack Guide Only)  
**Date:** 2025-10-04

> Scope: This document defines the **technology stack** and tooling choices for the MVP. It is a **technical guide**, focused only on stack and runtime decisions.

---

## 1) Primary Stack Summary

- **Frontend (SPA):** Vue 3 (Vite), TypeScript, TailwindCSS + DaisyUI
- **Backend (API):** Node.js (TypeScript), Fastify (preferred) or Express, PostgreSQL
- **ORM / Schema:** Drizzle ORM (recommended) or Prisma
- **Packaging:** Docker (multi-stage builds) for web and api; Nginx for static SPA in production
- **Local Orchestration:** Docker Compose (Postgres + API + Web)
- **Auth:** HTTP-only Secure cookies with short-lived access token (JWT) + refresh cookie
- **Validation:** Zod (shared request/response schemas)
- **Logging/Obs:** Pino JSON logs, health/readiness endpoints; optional OpenTelemetry
- **Testing:** Vitest (unit), Supertest/Light-My-Request (API), Playwright (E2E)
- **CI/CD:** CI pipeline with Node + Docker build, container security scan, push to registry

---

## 2) Frontend Technology Choices

### 2.1 Core Runtime & Build

- **Vue 3** (Composition API)
- **Vite** for dev server and bundling (fast HMR, code splitting)
- **TypeScript** strict mode

### 2.2 UI & Styling

- **TailwindCSS** as utility framework
- **DaisyUI** for themeable component library
- **PostCSS** pipeline (autoprefixer)

### 2.3 State, Forms & Validation

- **Pinia** for global state (auth/session, UI flags)
- **vee-validate + Zod** for forms and schema-driven validation
- **Zod** also types API responses

### 2.4 Routing & Access Control

- **Vue Router** with:
  - lazy-loaded routes (code splitting)
  - global guards for auth & role checks (`customer | company | admin`)

### 2.5 API Access

- **Axios** or **Fetch** with:
  - base URL from `VITE_API_BASE_URL`
  - interceptors for cookie handling / refresh
  - standardized error shape `{ code, message, details }`

### 2.6 i18n & a11y

- **Vue I18n** ready (multi-language optional)
- Accessibility best practices applied to DaisyUI components

### 2.7 Testing & Quality

- **Vitest** for unit tests
- **Playwright** for E2E tests (critical flows)
- **ESLint + Prettier** for linting/formatting

### 2.8 Performance & UX

- Route-level code splitting
- Responsive `<img srcset>` and lazy loading
- SPA fallback routing with Nginx

---

## 3) Backend Technology Choices

### 3.1 Runtime & Framework

- **Node.js** (latest LTS at time of build)
- **Fastify** (preferred: high performance, schema validation, plugin ecosystem)

### 3.2 Validation & API Contracts

- **Zod** for request/response schemas
- Convert to OpenAPI spec if needed (via `zod-to-openapi`)
- Standardized error JSON format

### 3.3 Database & ORM

- **PostgreSQL** as the relational database
- **Drizzle ORM** for typed schema + migrations
- **Migrations** stored and versioned in repo

### 3.4 Authentication & Sessions

- **HTTP-only Secure cookies** with:
  - `access_token` (JWT, short-lived)
  - `refresh_token` (rotated, long-lived)
- **Password hashing:** Argon2id (preferred) or bcrypt
- **RBAC:** role checks in middleware and service layer

### 3.5 File Uploads (MVP)

- **fastify-multipart** for streamed uploads
- **Local volume** for storage (`UPLOAD_DIR`)
- Whitelist MIME types (jpeg/png/webp), file size limit (e.g., 10MB)
- Safe filenames (UUID + extension)

### 3.6 Security Middleware & Headers

- **fastify-helmet** for HTTP headers
- **Rate limiting** for auth & write endpoints
- Strict input validation and centralized error handling
- Enforce HTTPS, CSP for SPA

### 3.7 Observability & Diagnostics

- **Pino** for structured logs
- **Health endpoints:** `/healthz` (process), `/readyz` (DB)
- Optional **OpenTelemetry** for traces and metrics

### 3.8 Testing (API)

- **Vitest** for unit/services
- **Light-My-Request** or **Supertest** for integration tests
- **Playwright** for E2E flows

---

## 4) Infrastructure & Packaging

### 4.1 Docker – Multi-Stage Builds

- **web**:
  - Stage 1: install deps
  - Stage 2: build with Vite
  - Stage 3: Nginx serving static assets
- **api**:
  - Stage 1: install deps
  - Stage 2: build TypeScript
  - Stage 3: runtime container with only dist and production deps

### 4.2 Local Dev (Docker Compose)

- Services: `postgres`, `api` (dev mode), `web` (vite dev)
- Bind mounts for hot reload
- Exposed ports: Postgres 5432, API 3000, Web 5173

### 4.3 Production Serving

- **SPA** via Nginx with fallback routing
- **API** behind reverse proxy/load balancer with gzip and request size limits
- **Postgres** as managed DB with backups

## 5) Quality, Security & Compliance

- **Static analysis:** ESLint + TypeScript strict
- **Dependency scanning:** container scanning (e.g., Trivy)
- **Logging:** JSON logs with request/user IDs
- **Backups:** DB snapshots daily

---
