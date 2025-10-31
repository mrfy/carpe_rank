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

- **Monorepo:** Nx workspace with npm workspaces
- **Backend:** Node.js + TypeScript + Fastify + Drizzle ORM + PostgreSQL
- **Frontend:** Vue 3 (Composition API) + Vite + TypeScript + TailwindCSS + DaisyUI
- **Shared:** Workspace library with Zod schemas shared between frontend/backend
- **Auth:** HTTP-only cookies with JWT (access + refresh tokens), Argon2id password hashing
- **Validation:** Zod schemas from `@carpenters-ranking/shared` library

---

## Project Structure

**This is an Nx monorepo** with integrated npm workspaces:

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
│   │   ├── project.json           # Nx project configuration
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
│       ├── project.json           # Nx project configuration
│       ├── tailwind.config.js
│       ├── postcss.config.js
│       ├── package.json
│       └── tsconfig.json
├── libs/
│   └── shared/           # SHARED WORKSPACE LIBRARY - CRITICAL!
│       ├── src/
│       │   ├── index.ts
│       │   ├── schemas/  # Zod validation schemas (7 files)
│       │   │   ├── auth.schema.ts
│       │   │   ├── company.schema.ts
│       │   │   ├── jobRequest.schema.ts
│       │   │   ├── offer.schema.ts
│       │   │   ├── project.schema.ts
│       │   │   ├── review.schema.ts
│       │   │   ├── common.schema.ts
│       │   │   └── index.ts
│       │   └── types/    # TypeScript types and enums
│       │       ├── index.ts
│       │       └── role.enum.ts
│       ├── dist/         # Compiled TypeScript output
│       ├── package.json  # Exports as "@carpenters-ranking/shared"
│       └── tsconfig.json
├── claude/               # Project documentation
│   ├── PRD.md           # Product requirements
│   ├── PLAN.md          # Development roadmap with progress checklist
│   ├── architecture.md  # Tech stack & architecture decisions
│   └── rules.md         # AI collaboration guidelines
├── nx.json              # Nx workspace configuration
├── tsconfig.base.json   # Base TypeScript config with path mappings
├── start-dev.ps1        # PowerShell script to start both servers
├── stop-dev.ps1         # PowerShell script to stop all servers
└── package.json         # Root workspace configuration
```

---

## Common Commands

### Quick Start (Recommended)

**Using PowerShell scripts from project root:**

```powershell
.\start-dev.ps1          # Build shared lib, start API (3000) and Web (5173) in new windows
.\stop-dev.ps1           # Stop all running development servers
```

### Nx Workspace Commands

**From project root:**

```bash
# Development
npm run dev              # Start both API and Web servers in parallel (via nx run-many)
npx nx serve api         # Start API server only (port 3000)
npx nx serve web         # Start Web server only (port 5173)

# Building
npm run build            # Build all projects (shared → api → web)
npm run build:api        # Build API only (npx nx build @carpenters-ranking-nx/api)
npm run build:web        # Build Web only (npx nx build @carpenters-ranking-nx/web)
npm run build:shared     # Build shared library (npx nx build @carpenters-ranking/shared)
npx nx build api         # Alternative: Build API using Nx directly
npx nx build web         # Alternative: Build Web using Nx directly

# Testing
npm run test             # Run tests for all projects
npx nx test api          # Run API tests only
npx nx affected --target=test  # Test only affected projects (for CI/CD)

# Nx Tools
npx nx graph             # Visualize project dependency graph
npx nx affected --target=build  # Build only affected projects
npx nx list              # List installed Nx plugins
```

**Nx Benefits:**
- **Task Caching:** Nx caches task results, so repeated builds/tests are instant
- **Affected Commands:** Only build/test projects affected by your changes
- **Dependency Graph:** Visualize relationships between projects with `nx graph`
- **Parallel Execution:** Run multiple tasks in parallel automatically

### Shared Library

**Navigate to `/libs/shared` for schema changes:**

```bash
cd libs/shared
npm run build            # Compile TypeScript schemas to dist/
# Note: No watch mode for shared lib - rebuild after changes
```

**CRITICAL:** When modifying Zod schemas in `libs/shared/src/schemas/`, you MUST rebuild the shared library before API/Web can use the changes. Nx will handle dependencies automatically when using `nx serve` or `nx build`.

**Path Mapping:** The shared library is imported as `@carpenters-ranking/shared` throughout the codebase. This is configured in `tsconfig.base.json`:

```json
{
  "paths": {
    "@carpenters-ranking/shared": ["libs/shared/src/index.ts"]
  }
}
```

### Backend (API)

**From project root (recommended):**

```bash
npx nx serve api         # Start dev server with hot reload (tsx watch)
npx nx build api         # Compile TypeScript to dist/
npx nx test api          # Run Vitest tests
```

**Or navigate to `/apps/api`:**

```bash
cd apps/api
npm run dev              # Start dev server (tsx watch src/index.ts)
npm run build            # Compile TypeScript to dist/
npm start                # Run production build
npm test                 # Run Vitest tests
```

**Database commands (from project root):**

```bash
npx nx db:seed api       # Seed database with initial data (specializations)
npx nx db:studio api     # Open Drizzle Studio GUI (visual DB browser)

# Or from apps/api directory:
cd apps/api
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

**From project root (recommended):**

```bash
npx nx serve web         # Start Vite dev server (http://localhost:5173)
npx nx build web         # Build for production
npx nx preview web       # Preview production build
npx nx typecheck web     # Run Vue TypeScript type checking
```

**Or navigate to `/apps/web`:**

```bash
cd apps/web
npm run dev              # Start Vite dev server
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

### Critical Architectural Patterns

#### 1. Shared Schema Library (`@carpenters-ranking/shared`)

**Location:** `libs/shared/src/schemas/`

All Zod validation schemas are centralized in the shared library and imported by both API and Web:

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

**IMPORTANT:** The shared library MUST be built before API/Web can use it. When using Nx commands (`npx nx serve api`), dependencies are tracked automatically via `project.json` and `dependsOn` configuration.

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
   - Update Zod schemas in `libs/shared/src/schemas/` (if new types needed)
   - Rebuild shared library: `npx nx build @carpenters-ranking/shared`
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
1. Update/create Zod schema in `libs/shared/src/schemas/` and rebuild: `npx nx build @carpenters-ranking/shared`
2. Create service method in `apps/api/src/services/*.service.ts`
3. Create route handler in `apps/api/src/routes/*.routes.ts` with auth middleware
4. Register route in `apps/api/src/index.ts` if new file
5. Create API client method in `apps/web/src/api/*.api.ts`
6. Use in frontend component/page

**Adding a new database table:**
1. Add table definition to `apps/api/src/db/schema.ts` with relations
2. Run `cd apps/api && npx drizzle-kit push` (dev) or `npx drizzle-kit generate && npx drizzle-kit migrate` (prod)
3. Create Zod schema in `libs/shared/src/schemas/` for API requests/responses
4. Follow "Adding a new API endpoint" steps above

**Adding a new page:**
1. Create page component in appropriate folder under `apps/web/src/pages/`
2. Add route to `apps/web/src/router/index.ts`
3. Add navigation link in `apps/web/src/layouts/AppHeader.vue` or relevant component
4. Create any necessary API client methods in `apps/web/src/api/`

**Adding a new Nx project:**
```bash
# Generate a new library
npx nx g @nx/js:library my-lib --directory=libs/my-lib

# Generate a new application
npx nx g @nx/node:application my-app --directory=apps/my-app
```

### Key Files to Review

- **@claude/PRD.md** - User stories and feature requirements
- **@claude/PLAN.md** - Development roadmap with progress checklist (CHECK THIS FIRST!)
- **@claude/architecture.md** - Tech stack rationale and patterns
- **@claude/rules.md** - Collaboration principles (MUST follow strictly)
- **nx.json** - Nx workspace configuration, target defaults, caching
- **tsconfig.base.json** - Shared TypeScript config with path mappings

---

## Development Notes

- **Always read @claude/rules.md** and strictly follow the guidelines
- **Always check @claude/PLAN.md** before starting work to understand current status
- **Language:** All code and documentation in English
- **File Size Limit:** Max 1000 lines per file (split if longer)
- **Code Quality:** Prefer robust, maintainable solutions over quick hacks
- **Ask for Clarification:** If uncertain after 2 attempts, ask for help (per rules.md)
- **UI/UX Pattern:** Follow TaskRabbit (teal #14b8a6) + Angi (coral #f43f5e) design pattern
- **Monorepo Architecture:** This is an Nx monorepo - use `npx nx` commands for optimal performance
- **Type Safety:** Import types from `@carpenters-ranking/shared` for consistency across frontend/backend
- **Nx Caching:** Nx caches build/test results - use `npx nx reset` if you encounter stale cache issues
