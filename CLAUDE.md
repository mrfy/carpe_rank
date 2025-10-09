# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

If you need information about functionalities or user stories, read **@claude/PRD.md** (Product Requirements Document). Plan of current status of implementation is saved in @claude/PLAN.md - before start of development please read that plan and everytime after finish some task update it.

Always use context7 when I need code generation, setup or configuration steps, or
library/API documentation. This means you should automatically use the Context7 MCP
tools to resolve library id and get library docs without me having to explicitly ask.

---

## Project Overview

**CarpentersRanking** — A dual-sided marketplace platform connecting customers with carpentry companies. Customers can search for carpenters, post job requests, and leave reviews. Carpentry companies can create profiles, showcase portfolios, and submit offers to job requests.

**Tech Stack:**

- **Backend:** Node.js + TypeScript + Fastify + Drizzle ORM + PostgreSQL
- **Frontend:** Vue 3 (Composition API) + Vite + TypeScript + TailwindCSS + DaisyUI
- **Shared:** Workspace package with Zod schemas shared between frontend/backend
- **Auth:** HTTP-only cookies with JWT (access + refresh tokens), Argon2id password hashing
- **Validation:** Zod schemas from `@carpenters-ranking/shared` package

---

## Project Structure

**This is an npm workspace monorepo** with three main packages:

```
CarpentersRanking/
├── apps/
│   ├── api/              # Backend Fastify API
│   │   ├── src/
│   │   │   ├── config.ts          # Environment validation with Zod
│   │   │   ├── index.ts           # Fastify server setup & plugin registration
│   │   │   ├── db/
│   │   │   │   ├── schema.ts      # Drizzle ORM schema (10 tables)
│   │   │   │   ├── index.ts       # Database connection & health check
│   │   │   │   └── migrations/    # Drizzle migrations
│   │   │   ├── middleware/
│   │   │   │   ├── auth.middleware.ts     # JWT verification & RBAC
│   │   │   │   └── errorHandler.middleware.ts
│   │   │   ├── routes/            # Route handlers (auth, company, project, etc.)
│   │   │   └── services/          # Business logic layer
│   │   ├── drizzle.config.ts      # Drizzle Kit configuration
│   │   ├── package.json
│   │   └── tsconfig.json
│   └── web/              # Frontend Vue 3 SPA
│       ├── src/
│       │   ├── main.ts
│       │   ├── App.vue
│       │   ├── api/               # Axios client & API service modules
│       │   ├── components/        # Reusable Vue components (9+ components)
│       │   ├── layouts/           # Layout components (AppHeader, etc.)
│       │   ├── pages/             # Route page components
│       │   │   ├── auth/          # Login, Register
│       │   │   ├── companies/     # Company listing, profile
│       │   │   ├── customer/      # Customer dashboard, job requests
│       │   │   ├── company/       # Company dashboard, offers, projects
│       │   │   └── admin/         # Admin user management
│       │   ├── router/            # Vue Router with navigation guards
│       │   └── stores/            # Pinia stores (auth)
│       ├── tailwind.config.js
│       ├── postcss.config.js
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   └── shared/           # SHARED WORKSPACE PACKAGE - CRITICAL!
│       ├── src/
│       │   └── schemas/  # Zod validation schemas (7 files)
│       │       ├── auth.schema.ts
│       │       ├── company.schema.ts
│       │       ├── jobRequest.schema.ts
│       │       ├── offer.schema.ts
│       │       ├── project.schema.ts
│       │       ├── review.schema.ts
│       │       ├── common.schema.ts
│       │       └── index.ts
│       ├── dist/         # Compiled TypeScript output
│       ├── package.json  # Exports as "@carpenters-ranking/shared"
│       └── tsconfig.json
├── claude/               # Project documentation
│   ├── PRD.md           # Product requirements
│   ├── PLAN.md          # Development roadmap with progress checklist
│   ├── architecture.md  # Tech stack & architecture decisions
│   └── rules.md         # AI collaboration guidelines
├── start-dev.ps1        # PowerShell script to start both servers
├── stop-dev.ps1         # PowerShell script to stop all servers
└── package.json         # Root workspace configuration
```

---

## Common Commands

### Quick Start (Recommended)

**Using PowerShell scripts from project root:**

```powershell
.\start-dev.ps1          # Start both API (3000) and Web (5173) servers in new windows
.\stop-dev.ps1           # Stop all running development servers
.\install.ps1            # Install all workspace dependencies (api + web + shared)
```

### Workspace-Level Commands

**From project root:**

```bash
npm run dev              # Start all workspaces in watch mode (shared, api, web)
npm run build            # Build all workspaces (shared → api → web)
npm run build:shared     # Build only shared package
npm run build:api        # Build only API
npm run build:web        # Build only web
```

### Shared Package

**Navigate to `/packages/shared` for schema changes:**

```bash
cd packages/shared
npm run dev              # Watch mode - auto-rebuild on schema changes
npm run build            # Compile TypeScript schemas to dist/
```

**CRITICAL:** When modifying Zod schemas in `packages/shared/src/schemas/`, you MUST rebuild the shared package before API/Web can use the changes. The dev script runs tsc in watch mode for continuous rebuilds.

### Backend (API)

**Navigate to `/apps/api`:**

```bash
cd apps/api
npm run dev              # Start dev server with hot reload (tsx watch)
npm run build            # Compile TypeScript to dist/
npm start                # Run production build
npm test                 # Run Vitest tests
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
```

**Database commands:**

```bash
npm run db:seed           # Seed database with initial data (specializations)
npx drizzle-kit generate  # Generate migration from schema changes
npx drizzle-kit migrate   # Apply migrations to database
npx drizzle-kit push      # Push schema changes directly (dev only)
npx drizzle-kit studio    # Open Drizzle Studio GUI (visual DB browser)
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

**Navigate to `/apps/web`:**

```bash
cd apps/web
npm run dev              # Start Vite dev server (http://localhost:5173)
npm run build            # Build for production
npm run preview          # Preview production build
npm run format           # Format code with Prettier
npm run format:check     # Check code formatting
```

**Environment Variables:**
Create `.env` file in `apps/web/`:

```
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## Architecture

For detailed architecture decisions, see **@claude/architecture.md**.

### Critical Architectural Patterns

#### 1. Shared Schema Package (`@carpenters-ranking/shared`)

**Location:** `packages/shared/src/schemas/`

All Zod validation schemas are centralized in the shared package and imported by both API and Web:

- **auth.schema.ts** - Register, login, password reset validation
- **company.schema.ts** - Company profile, search, and stats
- **project.schema.ts** - Portfolio project CRUD
- **jobRequest.schema.ts** - Job request creation and management
- **offer.schema.ts** - Offer submission and acceptance
- **review.schema.ts** - Review creation and aggregation
- **common.schema.ts** - Pagination, errors, UUID, file validation

**Usage Pattern:**
```typescript
// In API (apps/api/src/routes/auth.routes.ts)
import { registerSchema, loginSchema } from '@carpenters-ranking/shared';

// In Web (apps/web/src/api/auth.api.ts)
import type { RegisterRequest, LoginResponse } from '@carpenters-ranking/shared';
```

**IMPORTANT:** The shared package MUST be built before API/Web can use it. Run `npm run dev` in `packages/shared` for watch mode, or use the root-level `npm run dev` to start all workspaces.

#### 2. Database Schema (Drizzle ORM)

**Location:** `apps/api/src/db/schema.ts` (10 tables):

1. **users** - Base authentication (email, password hash, role: customer|company|admin)
2. **customers** - Customer profiles (linked to users via userId)
3. **companies** - Company profiles with avg_rating, total_reviews
4. **specializations** - Carpentry specializations (furniture, kitchens, etc.)
5. **company_specializations** - Many-to-many join table
6. **projects** - Company portfolio items with images[]
7. **job_requests** - Customer job postings (status: open|in_progress|completed|cancelled)
8. **offers** - Company offers on job requests (status: pending|accepted|declined|withdrawn)
9. **reviews** - Customer reviews of companies (1-5 stars + comment + images[])
10. **favorites** - Customer saved/favorite companies (many-to-many join)

**Key Relations:**
- `users` → `customers` (1:1) or `users` → `companies` (1:1) based on role
- `companies` → `company_specializations` → `specializations` (many-to-many)
- `companies` → `projects` (1:many)
- `customers` → `job_requests` (1:many)
- `job_requests` → `offers` (1:many) ← `companies`
- `companies` → `reviews` (1:many) ← `customers`
- `customers` → `favorites` ← `companies` (many-to-many through favorites)

#### 3. Authentication & Authorization Pattern

**Backend Implementation (`apps/api/src/middleware/auth.middleware.ts`):**

```typescript
// Middleware exports:
authenticate()           // Verifies JWT from HTTP-only cookie, attaches user to request
requireRole('customer')  // RBAC check after authentication
requireCustomer()        // Shorthand for requireRole('customer')
requireCompany()         // Shorthand for requireRole('company')
requireAdmin()           // Shorthand for requireRole('admin')
optionalAuth()           // Tries to authenticate but doesn't fail if no token
```

**Usage in Routes:**
```typescript
fastify.get('/protected',
  { preHandler: [authenticate, requireCustomer] },
  async (request: AuthenticatedRequest, reply) => {
    // request.user is now typed and guaranteed to be a customer
  }
);
```

**Frontend Implementation (`apps/web/src/router/index.ts`):**

- **Navigation Guards:** `beforeEach` hook checks `meta.requiresAuth` and `meta.requiresRole`
- **Auth Store:** Pinia store at `apps/web/src/stores/auth.store.ts` manages user state
- **API Interceptor:** Axios interceptor at `apps/web/src/api/client.ts` handles 401 errors and automatic token refresh

**Token Flow:**
1. Login → API sets HTTP-only cookies (access_token, refresh_token)
2. Every request → Axios sends cookies automatically (withCredentials: true)
3. 401 error → Interceptor calls POST /auth/refresh → retry original request
4. Refresh fails → Redirect to login page

#### 4. API Route Structure Pattern

**Location:** `apps/api/src/routes/*.routes.ts`

All route files follow this pattern:

```typescript
import type { FastifyPluginAsync } from 'fastify';
import { authenticate, requireCustomer } from '../middleware/auth.middleware.js';
import { someService } from '../services/some.service.js';
import { someSchema } from '@carpenters-ranking/shared';

export const someRoutes: FastifyPluginAsync = async (fastify) => {
  // Public route
  fastify.get('/', async (request, reply) => { ... });

  // Protected route with RBAC
  fastify.post('/',
    { preHandler: [authenticate, requireCustomer] },
    async (request: AuthenticatedRequest, reply) => {
      // Validate with Zod
      const body = someSchema.parse(request.body);

      // Call service layer
      const result = await someService.create(request.user!.userId, body);

      return reply.status(201).send(result);
    }
  );
};
```

**Service Layer Pattern (`apps/api/src/services/*.service.ts`):**

- Contains all business logic and database queries
- Routes should only handle request/response, validation, and auth checks
- Services use Drizzle ORM for database operations

#### 5. Frontend Component Architecture

**Reusable Components (`apps/web/src/components/`):**

- **RatingStars.vue** - Interactive star ratings (used in reviews, company cards)
- **StatusBadge.vue** - Color-coded status badges (job request status, offer status)
- **PillBadge.vue** - Category/specialization pills
- **CompanyCard.vue** - Company preview cards (used in listings)
- **JobRequestCard.vue** - Job request display (used in dashboards)
- **ProjectCard.vue** - Portfolio items
- **ReviewCard.vue** - Review display with rating
- **OfferCard.vue** - Offer comparison cards
- **StatsCard.vue** - Dashboard statistics

**Page Organization:**
- `pages/auth/` - Login, Register
- `pages/companies/` - Public company listing and profiles
- `pages/customer/` - Customer dashboard, job request CRUD
- `pages/company/` - Company dashboard, offer management, project gallery
- `pages/admin/` - Admin user management and platform statistics

**API Client Services (`apps/web/src/api/`):**
- `client.ts` - Configured Axios instance with interceptors
- `company.api.ts` - Company search, profile, stats
- `jobRequest.api.ts` - Job request CRUD
- `offer.api.ts` - Offer submission, acceptance
- `project.api.ts` - Project gallery CRUD
- `review.api.ts` - Review creation and listing
- `favorite.api.ts` - Save/favorite companies functionality

### API Security Configuration

**Fastify Plugins (registered in `apps/api/src/index.ts`):**

- **@fastify/helmet** - Security headers (CSP, HSTS, X-Frame-Options)
- **@fastify/cors** - CORS with credentials (frontend origin: http://localhost:5173 in dev)
- **@fastify/rate-limit** - 1000 req/15min (dev), 100 req/15min (prod)
- **@fastify/cookie** - Signed HTTP-only cookies for JWT
- **@fastify/multipart** - File upload handling with streaming

**File Upload Security:**
- Whitelist MIME types: image/jpeg, image/png, image/webp
- Max file size: 10MB (configurable via MAX_FILE_SIZE env var)
- Storage: Local filesystem (UPLOAD_DIR), UUID filenames
- Validation in routes before processing

### Health Endpoints

- **GET /healthz** - Process health (always returns 200 if server running)
- **GET /readyz** - Readiness check (tests DB connection via `checkDatabaseConnection()`, returns 503 if DB down)

---

## Development Workflow

### Standard Development Cycle

1. **Read PLAN.md** - Always check current progress and identify next tasks
2. **Schema Changes** - When adding new features:
   - Update Zod schemas in `packages/shared/src/schemas/` (if new types needed)
   - Rebuild shared package: `cd packages/shared && npm run build`
   - Update database schema in `apps/api/src/db/schema.ts`
   - Generate and apply migration: `cd apps/api && npx drizzle-kit push`
3. **Backend Implementation** - Create/update in this order:
   - Service layer: `apps/api/src/services/*.service.ts` (business logic + DB queries)
   - Route handlers: `apps/api/src/routes/*.routes.ts` (validation + auth + service calls)
   - Register routes in `apps/api/src/index.ts` if new route file
4. **Frontend Implementation** - Create/update in this order:
   - API client service: `apps/web/src/api/*.api.ts` (API calls with types from shared)
   - Components: Reusable components in `apps/web/src/components/`
   - Pages: Route pages in `apps/web/src/pages/`
   - Router: Add routes in `apps/web/src/router/index.ts` (with guards if needed)
5. **Testing** - Test the complete flow (backend + frontend integration)
6. **Progress Tracking** - Update PLAN.md checklist as tasks are completed

### Common Development Tasks

**Adding a new API endpoint:**
1. Update/create Zod schema in `packages/shared/src/schemas/` and rebuild
2. Create service method in `apps/api/src/services/*.service.ts`
3. Create route handler in `apps/api/src/routes/*.routes.ts` with auth middleware
4. Register route in `apps/api/src/index.ts` if new file
5. Create API client method in `apps/web/src/api/*.api.ts`
6. Use in frontend component/page

**Adding a new database table:**
1. Add table definition to `apps/api/src/db/schema.ts` with relations
2. Run `cd apps/api && npx drizzle-kit push` (dev) or `npx drizzle-kit generate && npx drizzle-kit migrate` (prod)
3. Create Zod schema in `packages/shared/src/schemas/` for API requests/responses
4. Follow "Adding a new API endpoint" steps above

**Adding a new page:**
1. Create page component in appropriate folder under `apps/web/src/pages/`
2. Add route to `apps/web/src/router/index.ts`
3. Add navigation link in `apps/web/src/layouts/AppHeader.vue` or relevant component
4. Create any necessary API client methods in `apps/web/src/api/`

### Key Files to Review

- **@claude/PRD.md** - User stories and feature requirements
- **@claude/PLAN.md** - Development roadmap with progress checklist (CHECK THIS FIRST!)
- **@claude/architecture.md** - Tech stack rationale and patterns
- **@claude/rules.md** - Collaboration principles (MUST follow strictly)

---

## Development Notes

- **Always read @claude/rules.md** and strictly follow the guidelines
- **Always check @claude/PLAN.md** before starting work to understand current status
- **Language:** All code and documentation in English
- **File Size Limit:** Max 1000 lines per file (split if longer)
- **Code Quality:** Prefer robust, maintainable solutions over quick hacks
- **Ask for Clarification:** If uncertain after 2 attempts, ask for help (per rules.md)
- **UI/UX Pattern:** Follow TaskRabbit (teal #14b8a6) + Angi (coral #f43f5e) design pattern
- **Workspace Architecture:** This is an npm workspace monorepo - changes to shared package require rebuild
- **Type Safety:** Import types from `@carpenters-ranking/shared` for consistency across frontend/backend
