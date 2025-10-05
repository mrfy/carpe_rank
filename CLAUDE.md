# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

If you need information about functionalities or user stories, read **@claude/PRD.md** (Product Requirements Document). Plan of current status of implementation is saved in @claude/PLAN.md - before start of development please read that plan and everytime after finish some task update it.

---

## Project Overview

**CarpentersRanking** — A dual-sided marketplace platform connecting customers with carpentry companies. Customers can search for carpenters, post job requests, and leave reviews. Carpentry companies can create profiles, showcase portfolios, and submit offers to job requests.

**Tech Stack:**

- **Backend:** Node.js + TypeScript + Fastify + Drizzle ORM + PostgreSQL
- **Frontend:** Vue 3 (Composition API) + Vite + TypeScript + TailwindCSS + DaisyUI
- **Auth:** HTTP-only cookies with JWT (access + refresh tokens), Argon2id password hashing
- **Validation:** Zod schemas (shared between frontend/backend)

---

## Project Structure

```
CarpentersRanking/
├── apps/
│   ├── api/              # Backend Fastify API
│   │   ├── src/
│   │   │   ├── config.ts          # Environment validation with Zod
│   │   │   ├── index.ts           # Fastify server setup
│   │   │   ├── db/
│   │   │   │   ├── schema.ts      # Drizzle ORM schema (8 tables)
│   │   │   │   ├── index.ts       # Database connection & health check
│   │   │   │   └── migrations/    # Drizzle migrations
│   │   │   └── schemas/           # Zod validation schemas (7 files)
│   │   │       ├── auth.schema.ts
│   │   │       ├── company.schema.ts
│   │   │       ├── jobRequest.schema.ts
│   │   │       ├── offer.schema.ts
│   │   │       ├── project.schema.ts
│   │   │       ├── review.schema.ts
│   │   │       ├── common.schema.ts
│   │   │       └── index.ts
│   │   ├── drizzle.config.ts      # Drizzle Kit configuration
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/              # Frontend Vue 3 SPA
│       ├── src/
│       │   ├── main.ts
│       │   ├── App.vue
│       │   └── components/
│       ├── tailwind.config.js
│       ├── postcss.config.js
│       ├── package.json
│       └── tsconfig.json
├── claude/               # Project documentation
│   ├── PRD.md           # Product requirements
│   ├── architecture.md  # Tech stack & architecture decisions
│   └── rules.md         # AI collaboration guidelines
├── PLAN.md              # Development roadmap with progress checklist
└── CLAUDE.md            # This file
```

---

## Common Commands

### Backend (API)

Navigate to `/apps/api` first:

```bash
cd apps/api
```

**Development:**

```bash
npm run dev              # Start dev server with hot reload (tsx watch)
npm run build            # Compile TypeScript to dist/
npm start                # Run production build
npm test                 # Run Vitest tests
```

**Database:**

```bash
npx drizzle-kit generate  # Generate migration from schema changes
npx drizzle-kit migrate   # Apply migrations to database
npx drizzle-kit push      # Push schema changes directly (dev only)
npx drizzle-kit studio    # Open Drizzle Studio GUI
```

**Environment Variables Required:**
Create `.env` file in `apps/api/`:

```
DATABASE_URL=postgresql://user:password@localhost:5432/carpenters_ranking
JWT_ACCESS_SECRET=<random-secret>
JWT_REFRESH_SECRET=<random-secret>
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
PORT=3000
HOST=0.0.0.0
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

### Frontend (Web)

Navigate to `/apps/web` first:

```bash
cd apps/web
```

**Development:**

```bash
npm run dev              # Start Vite dev server (http://localhost:5173)
npm run build            # Build for production
npm run preview          # Preview production build
```

**Environment Variables:**
Create `.env` file in `apps/web/`:

```
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## Architecture

For detailed architecture decisions, see **@claude/architecture.md**.

### Database Schema (Drizzle ORM)

Located in `apps/api/src/db/schema.ts`, 8 tables:

1. **users** - Base authentication (email, password hash, role: customer|company|admin)
2. **customers** - Customer profiles (linked to users)
3. **companies** - Company profiles with avg_rating, total_reviews
4. **specializations** - Carpentry specializations (furniture, kitchens, etc.)
5. **company_specializations** - Many-to-many join table
6. **projects** - Company portfolio items with images
7. **job_requests** - Customer job postings (status: open|in_progress|completed|cancelled)
8. **offers** - Company offers on job requests (status: pending|accepted|declined|withdrawn)
9. **reviews** - Customer reviews of companies (1-5 stars)

### Zod Validation Schemas

Located in `apps/api/src/schemas/`, shared between frontend and backend:

- **auth.schema.ts** - Register, login, password reset validation
- **company.schema.ts** - Company profile, search, and stats
- **project.schema.ts** - Portfolio project CRUD
- **jobRequest.schema.ts** - Job request creation and management
- **offer.schema.ts** - Offer submission and acceptance
- **review.schema.ts** - Review creation and aggregation
- **common.schema.ts** - Pagination, errors, UUID, file validation

Each schema exports TypeScript types via `z.infer<>` for type safety.

### Authentication Flow

- **Registration:** POST /api/auth/register → Argon2id hash → create user + customer/company
- **Login:** POST /api/auth/login → verify password → return HTTP-only cookies (access + refresh tokens)
- **Authorization:** Middleware verifies JWT from cookies, checks RBAC (customer/company/admin)
- **Refresh:** POST /api/auth/refresh → rotate refresh token → new access token

### File Uploads

- **fastify-multipart** with streaming
- Whitelist MIME types: jpeg, png, webp
- Max file size: 10MB (configurable via MAX_FILE_SIZE)
- Storage: Local filesystem (UPLOAD_DIR), UUID filenames

### API Security

- **@fastify/helmet** - Security headers (CSP, etc.)
- **@fastify/cors** - CORS with credentials (frontend origin in dev)
- **@fastify/rate-limit** - 100 requests per 15 minutes
- **@fastify/cookie** - Signed HTTP-only cookies

### Health Endpoints

- **GET /healthz** - Process health (always returns 200 if server running)
- **GET /readyz** - Readiness check (tests DB connection, returns 503 if DB down)

---

## Development Workflow

1. **Read PLAN.md** - Check current progress and pending tasks
2. **Database Changes** - Update `apps/api/src/db/schema.ts` → generate migration → apply
3. **API Routes** - Create route handlers, use Zod schemas for validation
4. **Frontend Integration** - Import types from backend schemas, use Axios/Fetch
5. **Testing** - Write Vitest tests for services and route handlers
6. **Progress Tracking** - Update PLAN.md checklist as tasks are completed

### Key Files to Review

- **@claude/PRD.md** - User stories and feature requirements
- **@claude/architecture.md** - Tech stack rationale and patterns
- **@claude/rules.md** - Collaboration principles (MUST follow)
- **PLAN.md** - Development roadmap with detailed task breakdown

---

## Development Notes

- **Always read @claude/rules.md** and strictly follow the guidelines
- **Language:** All code and documentation in English
- **File Size Limit:** Max 1000 lines per file (split if longer)
- **Code Quality:** Prefer robust, maintainable solutions over quick hacks
- **Ask for Clarification:** If uncertain after 2 attempts, ask for help
- **UI/UX Pattern:** Follow TaskRabbit (teal/green theme) + Angi (coral accents, dual search)
- **Monorepo:** Each app (api, web) has its own package.json and dependencies
