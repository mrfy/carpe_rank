# Carpenters Ranking - Full Stack Development Plan
**UI/UX Pattern: Angi + TaskRabbit Marketplace Style**

---

## **Current Implementation Status (Updated: 2025-10-05)**

### **Backend API (Fastify + PostgreSQL + Drizzle ORM)**
✅ **100% Core Features Complete**
- Authentication system with JWT (access + refresh tokens), Argon2id password hashing
- Complete CRUD for: Companies, Projects, Job Requests, Offers, Reviews
- File upload service with image validation (multipart streaming)
- Search/filter capabilities with pagination
- Role-based access control (customer, company, admin)
- Error handling and validation (Zod schemas)
- Health endpoints (/healthz, /readyz)

### **Frontend Web App (Vue 3 + TypeScript + TailwindCSS + DaisyUI)**
✅ **95% MVP Features Complete**

**Completed Pages & Features:**
- ✅ Home page (hero, search bar, categories)
- ✅ Authentication (login, register with role selection)
- ✅ Company listing (search, filters, sorting, pagination)
- ✅ Company profile (overview, projects gallery, reviews)
- ✅ Customer dashboard (job requests grouped by status)
- ✅ Create job request (multi-step form)
- ✅ Job request details with offer comparison
- ✅ Company dashboard (stats, opportunities, recent offers)
- ✅ Company profile editor (info + specializations)
- ✅ Project gallery management (CRUD with image upload)
- ✅ Browse job requests for companies
- ✅ Job request detail page with offer submission (companies)
- ✅ Offers management page (view, filter, withdraw offers)

**Remaining Pages (High Priority):**
- ✅ Company: Submit offer to job request (JobRequestDetailPage)
- ✅ Company: Manage submitted offers (OffersManagementPage)
- 🔄 Customer: Write review for completed jobs

**Infrastructure:**
- ✅ Development environment scripts (PowerShell)
- ✅ API client with interceptors
- ✅ Pinia state management
- ✅ Route guards and RBAC
- ⏳ Docker configuration (pending)
- ⏳ Testing setup (pending)

### **Recent Updates (2025-10-05)**

**New Features Added:**
1. **Company Offer Submission System**
   - Created JobRequestDetailPage.vue for companies to view job requests and submit offers
   - Features: Full job request details, offer submission form (price, timeline, message)
   - Validation: Form validation, duplicate offer prevention
   - Shows existing company offers on the same job request
   - Route: `/dashboard/company/job-requests/:id`

2. **Offers Management Page**
   - Created OffersManagementPage.vue for companies to manage all submitted offers
   - Features: Tabbed interface (Pending, Accepted, Declined), stats cards, withdraw functionality
   - Displays offer details with associated job request information
   - Ability to view job request and withdraw pending offers
   - Route: `/dashboard/company/offers`

**Bug Fixes:**
1. **Fixed navigation paths** across dashboard pages
   - Issue: Dashboard navigation buttons used incorrect routes (missing `/dashboard/` prefix)
   - Fixed: CompanyDashboardPage.vue, BrowseJobRequestsPage.vue, CustomerDashboardPage.vue
   - Impact: All navigation (Edit Profile, Manage Projects, Browse Job Requests, etc.) now works correctly

2. **Fixed company listing display**
   - Issue: Companies found but not displayed (avgRating/totalReviews type mismatch)
   - Root cause: SQL aggregation returned strings, RatingStars component expected numbers
   - Fixed: Added type conversion in company.service.ts `searchCompanies()` method
   - Impact: Company cards now display correctly with ratings on /companies page

---

## **Next Steps (Priority Order)**

### **Immediate (Current Session)**
1. ✅ **Company Offer Submission Flow** - COMPLETED
   - ✅ Created `JobRequestDetailPage.vue` for companies (route: `/dashboard/company/job-requests/:id`)
   - ✅ Displayed full job request details (title, description, budget, location, images)
   - ✅ Implemented offer submission form (price input, timeline input, message textarea)
   - ✅ Show existing company offers on the same job request
   - ✅ Connected to backend API `/api/offers/job-requests/:requestId/offers` (POST)

2. ✅ **Company Offers Management** - COMPLETED
   - ✅ Created `OffersManagementPage.vue` (route: `/dashboard/company/offers`)
   - ✅ Listed all submitted offers grouped by status (tabs: Pending, Accepted, Declined)
   - ✅ Displayed offer details with associated job request info
   - ✅ Added "Withdraw" functionality for pending offers
   - ✅ Connected to backend API `/api/offers` (GET, DELETE)

3. **Customer Review System** - NEXT PRIORITY
   - Create `ReviewFormPage.vue` (route: `/dashboard/reviews/new?jobRequestId=xxx`)
   - Implement star rating input (1-5 stars)
   - Add text review textarea
   - Optional: Photo upload for review
   - Validation: Only allow reviews for completed jobs
   - Connect to backend API `/api/reviews/companies/:companyId` (POST)
   - Display reviews on company profile page

### **Short Term (Next 3-5 Sessions)**
4. **Polish & UX Improvements**
   - Add loading states to all async operations
   - Implement toast notifications for success/error messages
   - Add empty states with helpful CTAs
   - Improve form validation error messages
   - Add image lightbox/modal for project and review photos

5. **Data Seeding & Testing**
   - Create database seed script for specializations
   - Add sample companies, projects, and reviews for testing
   - Test complete user flows (customer posting job → company submitting offer → accepting offer → leaving review)

### **Medium Term (Next 1-2 Weeks)**
6. **Infrastructure & Deployment**
   - Create Docker multi-stage builds (API, Web)
   - Configure docker-compose for local development
   - Set up Nginx for SPA serving
   - Document environment variables
   - Create production build scripts

7. **Testing & Quality Assurance**
   - Set up Vitest for unit/component tests
   - Write tests for critical services (auth, company search, offers)
   - Set up Playwright for E2E testing
   - Test critical user flows end-to-end
   - Configure ESLint + Prettier with pre-commit hooks

### **Future Enhancements (Post-MVP)**
- Real-time notifications (WebSocket) for new offers
- Messaging system between customers and companies
- Advanced search (radius-based location search)
- Premium company subscriptions (highlighted profiles)
- Analytics dashboard for companies
- Mobile responsive improvements
- PWA capabilities

---

## **Progress Checklist**

### **✅ Completed**
- [x] Project structure created (apps/api, apps/web)
- [x] Backend: TypeScript + Fastify initialized
- [x] Backend: Basic server with health endpoints
- [x] Backend: Environment configuration with Zod validation
- [x] Backend: Database connection setup (Drizzle ORM + PostgreSQL)
- [x] Backend: Complete database schema with all tables
  - [x] Users, Companies, Customers
  - [x] Specializations, Company Specializations
  - [x] Projects, Job Requests, Offers, Reviews
  - [x] Enums for roles, statuses
  - [x] Indexes for performance
- [x] Backend: Shared Zod validation schemas
  - [x] Common schemas (pagination, errors, UUID)
  - [x] Auth schemas (register, login, password reset)
  - [x] Company schemas (profile, search, stats)
  - [x] Project schemas (CRUD)
  - [x] Job Request schemas
  - [x] Offer schemas
  - [x] Review schemas
- [x] Frontend: Vue 3 + Vite + TypeScript initialized
- [x] Frontend: TailwindCSS + DaisyUI configured
- [x] Frontend: PostCSS setup with @tailwindcss/postcss
- [x] Backend: Authentication system implementation
  - [x] Auth service (Argon2id password hashing, JWT generation/verification)
  - [x] Auth middleware (JWT verification, RBAC)
  - [x] Error handling middleware
  - [x] Auth routes (register, login, logout, refresh, me)
  - [x] Database relations for Drizzle ORM
- [x] Backend: Database migrations applied
- [x] Backend: API server running on http://localhost:3000
- [x] Backend: Complete API implementation
  - [x] Company service & routes (search, profile, stats, specializations)
  - [x] Project/gallery service & routes with file upload
  - [x] Job requests service & routes (CRUD, filtering)
  - [x] Offers service & routes (create, accept, manage)
  - [x] Reviews service & routes (create, list, stats)
  - [x] File upload service with validation
  - [x] All routes registered and tested
- [x] Frontend: Core infrastructure implementation
  - [x] Vue Router setup with route guards
  - [x] Pinia store (auth)
  - [x] Axios API client with interceptors
  - [x] DaisyUI custom theme (Angi teal + TaskRabbit coral)
  - [x] Layout components (Header, Footer, DefaultLayout)
  - [x] HomePage with hero, search, and categories
  - [x] Authentication pages (Login, Register)
  - [x] Dashboard and placeholder pages
  - [x] Environment configuration

- [x] Frontend: Reusable UI components (9 components)
  - [x] RatingStars.vue (interactive star ratings)
  - [x] PillBadge.vue (specialization/status pills)
  - [x] StatusBadge.vue (color-coded status)
  - [x] CompanyCard.vue (company preview)
  - [x] JobRequestCard.vue (job request display)
  - [x] ProjectCard.vue (portfolio items)
  - [x] ReviewCard.vue (review display)
  - [x] OfferCard.vue (offer comparison)
  - [x] StatsCard.vue (dashboard statistics)
- [x] Frontend: API client services
  - [x] company.api.ts (search, profile, stats, specializations)
  - [x] project.api.ts (CRUD, image upload)
  - [x] jobRequest.api.ts (CRUD, filtering)
  - [x] offer.api.ts (create, accept, manage)
  - [x] review.api.ts (create, list, stats)
- [x] Frontend: Customer pages
  - [x] CompanyListPage (search, filters, pagination)
  - [x] CompanyProfilePage (tabs: overview, projects, reviews)
  - [x] CreateJobRequestPage (multi-step form: category, details, photos)
  - [x] JobRequestDetailsPage (offers comparison with sorting)
- [x] PowerShell development scripts
  - [x] start-dev.ps1 (start both servers)
  - [x] stop-dev.ps1 (stop all servers)
  - [x] install.ps1 (install dependencies)
- [x] README.md documentation updated

- [x] Frontend: Company dashboard and management pages
  - [x] CompanyDashboardPage (stats, opportunities, offers)
  - [x] CustomerDashboardPage (stats, job requests grouped by status)
  - [x] Updated DashboardPage (role-based routing)
  - [x] BrowseJobRequestsPage (search, filters, pagination)
  - [x] CompanyProfileEditPage (basic info, specializations)
  - [x] ProjectManagementPage (CRUD with image upload)
- [x] Bug fixes and improvements
  - [x] Fixed navigation paths across all dashboard pages
  - [x] Fixed avgRating/totalReviews type conversion in company search API
  - [x] Ensured company cards display correctly on listing page

### **🚧 In Progress**
- [ ] Company offer submission workflow
- [ ] Customer review system

### **📋 To Do - Backend**
- [x] Auth routes implementation
  - [x] POST `/api/auth/register`
  - [x] POST `/api/auth/login`
  - [x] POST `/api/auth/refresh`
  - [x] POST `/api/auth/logout`
  - [x] GET `/api/auth/me`
  - [ ] Password reset endpoints (future enhancement)
- [x] Auth middleware
  - [x] JWT verification middleware
  - [x] Role-based authorization middleware (requireCustomer, requireCompany, requireAdmin)
  - [x] Rate limiting configured
- [x] Auth services
  - [x] Argon2id password hashing
  - [x] JWT token generation/validation
  - [x] Refresh token rotation
- [x] Company routes
  - [x] GET `/api/companies` (list/search with filters)
  - [x] GET `/api/companies/:id` (public profile)
  - [x] GET `/api/companies/:id/stats`
  - [x] PUT `/api/companies/me/profile`
  - [x] POST/DELETE `/api/companies/me/specializations`
  - [x] GET `/api/companies/specializations/all`
- [x] Project gallery routes
  - [x] POST `/api/projects` (create)
  - [x] GET `/api/projects/company/:companyId` (list by company)
  - [x] GET/PUT/DELETE `/api/projects/:id`
  - [x] POST `/api/projects/upload` (file upload)
  - [x] File upload handling (fastify-multipart)
  - [x] Image validation and storage
- [x] Job request routes
  - [x] POST `/api/job-requests`
  - [x] GET `/api/job-requests` (with filters)
  - [x] GET/PUT/DELETE `/api/job-requests/:id`
- [x] Offer routes
  - [x] POST `/api/offers/job-requests/:requestId/offers`
  - [x] GET `/api/offers` (with filters)
  - [x] GET/PUT/DELETE `/api/offers/:id`
  - [x] POST `/api/offers/:id/accept`
- [x] Review routes
  - [x] POST `/api/reviews/companies/:companyId`
  - [x] GET `/api/reviews/companies/:companyId`
  - [x] GET `/api/reviews/companies/:companyId/stats`
- [x] Database migrations
  - [x] Schema pushed to database
  - [ ] Seed specializations data
- [x] Error handling middleware (global error handler with Zod, JWT, and DB error handling)
- [x] Request validation middleware (Zod schemas in routes)
- [ ] API testing (Vitest)

### **📋 To Do - Frontend**
- [x] Core infrastructure
  - [x] Install dependencies (vue-router, pinia, axios)
  - [x] Setup Vue Router with routes
  - [x] Setup Pinia stores (auth)
  - [x] Create API client with Axios
  - [x] Configure API interceptors (auth, error handling)
- [x] Design system
  - [x] Custom DaisyUI theme (Angi + TaskRabbit colors)
  - [x] Typography configuration
  - [x] Color palette implementation
- [x] Layout components
  - [x] AppHeader.vue (navigation)
  - [x] AppFooter.vue
  - [x] DefaultLayout.vue
- [x] Reusable UI components
  - [x] CompanyCard.vue
  - [x] ProjectCard.vue
  - [x] ReviewCard.vue
  - [x] RatingStars.vue
  - [x] JobRequestCard.vue
  - [x] OfferCard.vue
  - [x] PillBadge.vue
  - [x] StatusBadge.vue
  - [x] StatsCard.vue
  - [ ] SearchBar.vue (standalone component)
  - [ ] CategoryGrid.vue (standalone component)
  - [ ] FileUpload.vue (standalone component)
  - [ ] Form components (InputField, TextareaField, SelectField)
- [x] Authentication
  - [x] Login page
  - [x] Register page (with role selection)
  - [x] Auth store (Pinia)
  - [x] Route guards (authGuard, roleGuard, guestGuard)
- [x] Public pages
  - [x] Home page (hero, search, categories)
  - [x] Companies listing page (with search/filters)
  - [x] Company profile page (with tabs)
- [x] Customer pages
  - [x] Customer dashboard (job requests grouped by status: open, in progress, completed)
  - [x] Create job request (multi-step form with category, details, photos)
  - [x] View job request with offers (offer comparison, sorting, accept functionality)
  - [ ] Write review page
    - **Next Step**: Create ReviewFormPage
    - Allow customers to review companies after job completion
    - Star rating (1-5), text review, optional photos
    - Only available for completed jobs
    - Display on company profile page
- [x] Company pages
  - [x] Company dashboard (with stats, opportunities, recent offers)
  - [x] Edit company profile (basic info + specializations)
  - [x] Manage project gallery (CRUD with image upload)
  - [x] Browse job requests (search, filters, pagination)
  - [ ] Submit offer page (individual job request view with offer form)
    - **Next Step**: Create JobRequestDetailPage for companies
    - View full job request details (title, description, budget, location, images)
    - Display offer submission form (price, timeline, message)
    - Show existing offers if any (with status)
  - [ ] View my offers page (detailed offers management)
    - **Next Step**: Create OffersManagementPage
    - List all submitted offers grouped by status (pending, accepted, declined)
    - Ability to edit pending offers
    - Ability to withdraw offers
- [ ] Frontend testing (Vitest, Playwright)

### **📋 To Do - Infrastructure**
- [ ] Docker configuration
  - [ ] API Dockerfile (multi-stage)
  - [ ] Web Dockerfile (multi-stage)
  - [ ] Nginx configuration for SPA
- [ ] Docker Compose
  - [ ] Postgres service
  - [ ] API service (development)
  - [ ] Web service (development)
  - [ ] Volume configuration
  - [ ] Network setup
- [ ] Production deployment prep
  - [ ] Environment variables documentation
  - [ ] Build scripts
  - [ ] Health check configuration
  - [ ] Security headers

### **📋 To Do - Testing & Quality**
- [ ] Backend tests
  - [ ] Unit tests for services
  - [ ] Integration tests for routes
  - [ ] E2E tests for critical flows
- [ ] Frontend tests
  - [ ] Component tests
  - [ ] Store tests
  - [ ] E2E tests (Playwright)
- [ ] Code quality
  - [ ] ESLint configuration
  - [ ] Prettier configuration
  - [ ] Pre-commit hooks

---

## **Phase 1: Backend API Development**

### 1.1 Database Schema Expansion
**New tables to add:**
- `specializations` - predefined categories (Kitchens, Furniture, Stairs, Custom Work, Outdoor, Repairs)
- `company_specializations` - many-to-many junction
- `projects` - company gallery (title, description, images[], createdAt)
- `job_requests` - customer posts (title, description, location, zipCode, budget, images[], status)
- `offers` - company proposals (jobRequestId, companyId, price, timeline, message, status)
- `reviews` - ratings/feedback (companyId, customerId, rating, comment, images[], createdAt)

**Indexes for performance:**
- users: email, role
- companies: userId, location
- job_requests: status, location, zipCode
- reviews: companyId, rating

### 1.2 Authentication & Authorization
**Routes:** `/api/auth/*`
- POST `/register` - dual registration with role selection (customer/company)
- POST `/login` - JWT with HTTP-only cookies (access + refresh tokens)
- POST `/refresh` - token rotation
- POST `/logout` - cookie clearing
- GET `/me` - current user info
- POST `/reset-password-request` - password reset flow
- POST `/reset-password` - complete reset

**Middleware:**
- `authenticate` - verify JWT
- `authorize(roles)` - RBAC check
- Rate limiting (stricter on auth routes)

**Security:**
- Argon2id password hashing
- JWT rotation on refresh
- HTTPS enforcement (production)

### 1.3 Company Management Routes
**`/api/companies`**
- GET `/` - list/search companies
  - Query params: `?specialization=kitchens&location=12345&rating=4&page=1&limit=12`
  - Returns: paginated results with avg rating, review count, price range
- GET `/:id` - public company profile (full details)
- GET `/:id/stats` - aggregated stats (avg rating, total reviews, projects count)
- PUT `/profile` - update company info (auth: company role)
- POST `/specializations` - add specialization
- DELETE `/specializations/:id` - remove specialization

### 1.4 Project Gallery System
**`/api/companies/:companyId/projects`**
- POST `/` - upload project (multipart: images + metadata, auth: company)
- GET `/` - list company projects (public, paginated)
- GET `/:projectId` - get single project
- PUT `/:projectId` - update project (auth: owner)
- DELETE `/:projectId` - delete project (auth: owner)

**File handling:**
- `fastify-multipart` for streaming
- Validate: MIME types (jpeg/png/webp), max 10MB per file
- Store: local volume with UUID filenames
- Return: public URLs for frontend display

### 1.5 Job Request & Offers System
**`/api/job-requests`**
- POST `/` - create job request (auth: customer)
  - Fields: title, description, location, zipCode, budget, images[]
- GET `/` - list job requests
  - Public for companies (filter by specialization, location)
  - Customer sees only their own
- GET `/:id` - get job request details
- PUT `/:id` - update (auth: owner, only if status=open)
- DELETE `/:id` - delete (auth: owner)

**`/api/job-requests/:requestId/offers`**
- POST `/` - submit offer (auth: company)
  - Fields: price, timeline, message
- GET `/` - list offers
  - Company sees their own submitted offers
  - Customer sees all offers for their request
- GET `/:offerId` - get offer details
- PUT `/:offerId` - update offer (auth: company owner)
- DELETE `/:offerId` - withdraw offer (auth: company owner)
- POST `/:offerId/accept` - accept offer (auth: customer owner)

### 1.6 Reviews & Ratings System
**`/api/companies/:companyId/reviews`**
- POST `/` - create review (auth: customer who accepted offer)
  - Fields: rating (1-5), comment, images[]
  - Validation: customer must have completed job with company
- GET `/` - list company reviews (public, paginated, sorted by date)
- GET `/stats` - rating breakdown (avg, total, distribution by stars)

### 1.7 Shared Validation (Zod Schemas)
**Create `/src/schemas/` directory:**
- `auth.schema.ts` - register, login DTOs
- `company.schema.ts` - company profile, search params
- `project.schema.ts` - project creation/update
- `jobRequest.schema.ts` - job request DTOs
- `offer.schema.ts` - offer DTOs
- `review.schema.ts` - review DTOs
- `common.schema.ts` - shared types (pagination, error response)

**Export types for frontend import**

---

## **Phase 2: Frontend Application (Angi + TaskRabbit UI)**

### 2.1 Design System & Branding

**Color Palette:**
- Primary: Teal/Green `#0D9488` (TaskRabbit-inspired)
- Accent: Coral/Red `#E63946` (Angi CTA color)
- Neutral: Gray scale (#F3F4F6, #9CA3AF, #1F2937)
- Success: Green `#10B981`
- Background: White `#FFFFFF`, Light beige `#FEF3E2`

**Typography:**
- Font: Inter or system font stack
- Headings: Bold, large (32px+)
- Body: 16px, readable line-height

**Component Library:**
- DaisyUI base + custom theme
- Tailwind utilities for spacing/layout

### 2.2 Core Setup
**Install dependencies:**
```bash
npm install vue-router pinia axios vee-validate zod vue-i18n
npm install -D @types/node
```

**Create structure:**
- `/src/api/` - Axios client with interceptors
- `/src/stores/` - Pinia stores (auth, companies, jobRequests)
- `/src/router/` - Vue Router with guards
- `/src/schemas/` - Import shared Zod schemas from API
- `/src/components/` - Reusable components
- `/src/views/` - Page components
- `/src/composables/` - Vue composables (useAuth, useApi)

**API Client Setup:**
- Base URL from `VITE_API_BASE_URL`
- Request interceptor: include credentials
- Response interceptor: handle 401 (refresh token), format errors

### 2.3 Public Pages (Combined Angi + TaskRabbit Pattern)

#### **Home Page (`/`)**

**Header:**
- Logo (left)
- Nav links: Services, Join as a Pro, Log In
- "Sign Up" button (coral/red accent)

**Hero Section:**
- Background: Full-width professional photo (carpenter at work)
- Overlay: semi-transparent dark gradient
- Heading: "Find top-rated carpenters in your area" (white, bold, 48px)
- **Search Bar** (prominent, white card):
  - Input 1: "What can we help you with?" (service search)
  - Input 2: "Zip Code" (location with icon)
  - Search button (coral/red, icon)

**Category Navigation:**
- Icon grid (8 categories):
  - Icons: Kitchens, Furniture, Stairs, Custom Work, Outdoor, Repairs, Cabinets, Finishing
  - Layout: horizontal scroll on mobile, grid on desktop
  - Active state: underline (teal)

**Popular Projects Near You:**
- Section heading: "Popular projects near you"
- Grid of service cards (2x3 on desktop, 1 column mobile):
  - Icon (colored, matching category)
  - Service name (e.g., "Kitchen Cabinets")
  - Rating: stars + review count (e.g., "4.7 (1523)")
  - Price range: "from $850"
  - Hover: shadow lift effect

**Featured Company Showcase:**
- Card with image + description (similar to TaskRabbit)
- Professional photo, company name, specializations
- "View Profile" CTA

**Newsletter CTA:**
- Light beige background section
- Heading: "Stay informed - get project cost guides"
- Email + zip code inputs
- "Sign me up" button (coral/red)

**Footer:**
- Links, social media, copyright

#### **Companies Listing (`/companies`)**

**Search/Filter Bar (sticky):**
- Text search input
- Specialization dropdown (multi-select)
- Location input (zip code)
- Rating filter (4+ stars, 3+ stars, etc.)
- Sort: "Best Match", "Highest Rated", "Most Reviews"

**Results Grid:**
- Company cards (3 columns desktop, 1 mobile):
  - Company image/logo
  - Name, location
  - Rating stars + count
  - Specializations (pill badges)
  - Price indicator: "from $XX/hr" or "$$" scale
  - "View Profile" button

**Pagination:**
- Load more button or infinite scroll

#### **Company Profile (`/companies/:id`)**

**Header Section:**
- Company hero image (full-width)
- Company info overlay:
  - Name, location, contact
  - Rating (large stars + avg + total reviews)
  - Specializations (pills)
  - "Request Quote" button (coral/red, large)

**Navigation Tabs:**
- Overview, Projects, Reviews

**Overview Tab:**
- About section (description)
- Service areas (zip codes)
- Years in business, team size

**Projects Tab:**
- Masonry grid layout (Pinterest style)
- Project cards with hover overlay (title)
- Modal on click (full image + description)

**Reviews Tab:**
- Rating breakdown (bar chart: 5★ to 1★ distribution)
- Review cards:
  - Customer avatar, name, date
  - Star rating
  - Comment text
  - Photos (if any)
  - Helpful button (optional)

### 2.4 Authentication Pages

#### **Register (`/register`)**
- Centered card layout
- Step 1: "Join as..." with role selection:
  - Customer card (icon: person)
  - Company card (icon: toolbox)
- Step 2: Form (email, password, confirm password)
- "Create Account" button (coral/red)
- "Already have an account? Log In" link

#### **Login (`/login`)**
- Centered card
- Email, password inputs
- "Log In" button (coral/red)
- "Forgot password?" link
- "New here? Sign Up" link

### 2.5 Customer Dashboard

#### **Dashboard (`/customer/dashboard`)**

**Quick Stats Cards:**
- Total job requests posted
- Active offers received
- Completed projects

**My Job Requests:**
- List/grid of job request cards:
  - Title, location, date posted
  - Status badge: "Open", "Received Offers (3)", "In Progress", "Completed"
  - Offer count indicator
  - "View Details" link

**Quick Actions:**
- Large "Post New Job Request" button (coral/red, prominent)

#### **Create Job Request (`/customer/job-requests/new`)**

**Multi-step form (Angi style):**
- **Step 1:** "What do you need help with?"
  - Category icon selection (click to select)
- **Step 2:** "Tell us about your project"
  - Title input
  - Description textarea
  - Location input (address + zip code autocomplete)
  - Budget range slider or input
- **Step 3:** "Add photos" (optional)
  - Drag-drop file uploader
  - Image preview thumbnails
- **Progress indicator** (dots or steps)
- "Back" and "Next"/"Submit" buttons

#### **View Job Request & Offers (`/customer/job-requests/:id`)**

**Job Request Summary Card:**
- Title, description, location, budget
- Edit/delete buttons (if status = open)

**Offers Section:**
- Heading: "You've received X offers"
- Offer comparison cards (side-by-side):
  - Company name, logo, rating
  - Price, timeline
  - Message from company
  - "View Company Profile" link
  - "Accept Offer" button (green)
- Sort/filter offers (lowest price, highest rated)

### 2.6 Company Dashboard

#### **Dashboard (`/company/dashboard`)**

**Quick Stats:**
- Profile views this week
- Active offers
- Avg rating

**Available Job Requests Feed:**
- Section: "New opportunities matching your specializations"
- Job request cards:
  - Title, location, budget, date posted
  - Distance from company location
  - "View & Submit Offer" button

**My Offers:**
- List of submitted offers with status:
  - Pending (yellow badge)
  - Accepted (green badge)
  - Declined (gray badge)
- "View Details" link

#### **Profile Management (`/company/profile`)**

**Tabbed Layout:**
- **Basic Info:** name, address, phone, description
- **Specializations:** checkbox/pill selection
- **Service Areas:** zip codes served
- **Settings:** account settings

**Live Preview:** Right sidebar showing public profile preview

#### **Project Gallery (`/company/projects`)**

**Upload Section:**
- "Add New Project" button
- Modal/form:
  - Title input
  - Description textarea
  - Image upload (drag-drop, multi-file)
  - "Save Project" button

**Gallery Grid:**
- Masonry layout
- Project cards with image
- Edit/delete icons on hover

#### **Submit Offer (`/company/job-requests/:id/offer`)**

**Job Request Details Card:**
- Full job request info (read-only)

**Offer Form:**
- Price input
- Timeline/duration input
- Message textarea (pitch to customer)
- "Submit Offer" button (teal/green)

### 2.7 Reusable Components Library

**Layout Components:**
- `AppHeader.vue` - navigation with auth state
- `AppFooter.vue` - footer links
- `PageHero.vue` - hero section with background image

**UI Components:**
- `SearchBar.vue` - dual input (service + zip) with search button
- `CategoryGrid.vue` - icon-based category navigation
- `CompanyCard.vue` - company preview card
- `ProjectCard.vue` - gallery item card
- `ReviewCard.vue` - review display with rating
- `RatingStars.vue` - star rating display (read-only or interactive)
- `JobRequestCard.vue` - job request preview
- `OfferCard.vue` - offer comparison card
- `FileUpload.vue` - drag-drop uploader with preview
- `PillBadge.vue` - rounded pill (specializations, status)
- `StatusBadge.vue` - colored status indicator
- `StatsCard.vue` - dashboard stat display
- `Button.vue` - themed button component

**Form Components:**
- `InputField.vue` - text input with validation
- `TextareaField.vue` - textarea with validation
- `SelectField.vue` - dropdown with validation
- `LocationInput.vue` - location autocomplete (optional: Google Places API)

### 2.8 Routing & Navigation Guards

**Route Structure:**
```
/ - Home
/companies - Companies listing
/companies/:id - Company profile
/login - Login
/register - Register

/customer/dashboard - Customer dashboard
/customer/job-requests/new - Create job request
/customer/job-requests/:id - View job request + offers

/company/dashboard - Company dashboard
/company/profile - Edit profile
/company/projects - Manage projects
/company/job-requests - Browse job requests
/company/job-requests/:id/offer - Submit offer
/company/offers - My offers
```

**Guards:**
- `authGuard` - redirect to login if not authenticated
- `roleGuard(role)` - check user role matches
- `guestGuard` - redirect authenticated users away from login/register

---

## **Phase 3: Service Integration & Communication**

### 3.1 API Contract & Type Safety
- Export Zod schemas from API as shared package
- Frontend imports schemas for validation
- TypeScript types derived from Zod schemas
- Consistent error shape: `{ code, message, details }`

### 3.2 Authentication Flow
- **Login:** API sets HTTP-only cookies (access + refresh)
- **API calls:** Axios includes credentials
- **401 handling:** Interceptor calls `/refresh`, retries original request
- **Logout:** Clear cookies on API, clear local state

### 3.3 File Upload Flow
- **Frontend:** multipart/form-data with FormData API
- **Progress tracking:** Axios upload progress
- **API:** Stream to disk, return file URLs
- **Frontend:** Display uploaded images (responsive srcset)

### 3.4 Real-time Features (Optional Future)
- WebSocket for live offer notifications
- Push notifications for new job requests

---

## **Phase 4: Infrastructure & DevOps**

### 4.1 Docker Configuration

**API Dockerfile (Multi-stage):**
```dockerfile
# Stage 1: Dependencies
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Stage 2: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Stage 3: Runtime
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

**Web Dockerfile (Multi-stage):**
```dockerfile
# Stage 1: Dependencies
FROM node:22-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Stage 2: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG VITE_API_BASE_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
RUN npm run build

# Stage 3: Nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 4.2 Docker Compose (Local Development)

```yaml
version: '3.8'
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: carpenters_ranking
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  api:
    build:
      context: ./apps/api
      target: deps
    command: npm run dev
    volumes:
      - ./apps/api:/app
      - /app/node_modules
    ports:
      - "3000:3000"
    env_file:
      - ./apps/api/.env
    depends_on:
      - postgres

  web:
    build:
      context: ./apps/web
    command: npm run dev
    volumes:
      - ./apps/web:/app
      - /app/node_modules
    ports:
      - "5173:5173"
    environment:
      - VITE_API_BASE_URL=http://localhost:3000
    depends_on:
      - api

volumes:
  postgres_data:
```

### 4.3 Environment Configuration

**API `.env`:**
```
DATABASE_URL=postgresql://postgres:postgres@postgres:5432/carpenters_ranking
JWT_ACCESS_SECRET=your-secret
JWT_REFRESH_SECRET=your-refresh-secret
UPLOAD_DIR=./uploads
NODE_ENV=development
```

**Web `.env`:**
```
VITE_API_BASE_URL=http://localhost:3000
```

---

## **Phase 5: Testing & Quality Assurance**

### 5.1 Backend Testing
- **Unit tests** (Vitest): auth service, validation schemas
- **Integration tests**: API routes with test database
- **E2E tests** (Playwright): auth flow, job request creation

### 5.2 Frontend Testing
- **Unit tests** (Vitest): Pinia stores, composables
- **Component tests**: key components (SearchBar, CompanyCard)
- **E2E tests** (Playwright): user journeys (register, post job, submit offer)

### 5.3 Code Quality
- ESLint + Prettier (both apps)
- TypeScript strict mode
- Husky pre-commit hooks (optional)

---

## **Implementation Order (Recommended)**

### Week 1-2: Backend Foundation
1. Complete database schema ✓
2. Auth system (register, login, JWT)
3. User management routes
4. Shared Zod schemas

### Week 3-4: Backend Features
5. Company routes + search
6. Project gallery + file uploads
7. Job requests CRUD
8. Offers system
9. Reviews & ratings

### Week 5-6: Frontend Foundation
10. Design system + component library
11. Auth pages + flow
12. Home page (hero, categories, popular projects)
13. Companies listing + search

### Week 7-8: Frontend Features
14. Company profile page
15. Customer dashboard + job request creation
16. Company dashboard + offer submission
17. Reviews display

### Week 9: Integration & Polish
18. End-to-end testing
19. Docker setup
20. UI refinements, accessibility
21. Performance optimization
