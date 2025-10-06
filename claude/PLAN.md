# Carpenters Ranking - Full Stack Development Plan
**UI/UX Pattern: Angi + TaskRabbit Marketplace Style**

---

## **Current Implementation Status (Updated: 2025-10-06)**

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
✅ **100% MVP Features Complete**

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
- ✅ Review system (create, display, sort, statistics)
- ✅ Saved/Favorite companies feature
- ✅ Admin panel (statistics dashboard, user management)

**Infrastructure:**
- ✅ Development environment scripts (PowerShell)
- ✅ API client with interceptors
- ✅ Pinia state management
- ✅ Route guards and RBAC
- ⏳ Docker configuration (pending)
- ⏳ Testing setup (pending)

---

## **Development Roadmap**

### **PHASE 1: MVP - Core Marketplace (100% Complete)**

#### **Must-Have Features**
1. ✅ **User Registration & Authentication**
   - Email/password authentication
   - Role selection (Customer / Company)
   - JWT with HTTP-only cookies
   - Route guards and RBAC

2. ✅ **Company Features**
   - Profile creation and editing (with years of experience, service area)
   - Specializations management
   - Project gallery (CRUD with image upload)
   - Browse job requests
   - Submit offers to job requests
   - Manage submitted offers (view, withdraw)

3. ✅ **Customer Features**
   - Post job requests (multi-step form)
   - View and manage job requests
   - Compare offers from companies
   - Accept offers
   - Save/favorite companies
   - View saved companies page

4. ✅ **Reviews & Ratings System**
   - Create review form for completed jobs
   - Star rating (1-5) with text review
   - Optional photo upload for reviews
   - Display reviews on company profiles
   - Rating statistics and breakdown (star distribution chart)
   - Sort reviews (most recent, highest/lowest rating)

5. ✅ **Admin Panel (Basic)**
   - User management (list, view, filter by role, delete users)
   - Platform statistics dashboard (user counts, active jobs, total reviews, avg rating)

6. ✅ **Saved/Favorite Companies**
   - Save companies to favorites list
   - View saved companies page
   - Unsave functionality

7. 📋 **Database Seeding** - OPTIONAL (NOT REQUIRED FOR MVP)
   - Seed specializations data (carpentry categories)
   - ~~Sample companies~~ (users should register real accounts)
   - ~~Sample projects~~ (companies add their own projects)
   - ~~Test job requests~~ (customers create real requests)
   - ~~Sample offers/reviews~~ (generated organically by platform usage)

#### **MVP Polish (Pre-Deployment)**
- Loading states for all async operations
- Toast notifications (success/error messages)
- Empty states with helpful CTAs
- Form validation error messages
- Image lightbox/modal for galleries
- Responsive design refinements

#### **Infrastructure & Quality**
- Docker multi-stage builds (API, Web)
- Docker Compose for local development
- Nginx configuration for SPA serving
- Environment variables documentation
- Production build scripts
- Basic E2E testing (critical user flows)
- ESLint + Prettier configuration

---

### **PHASE 2: Enhanced User Experience (Post-MVP)**

**Focus: Improve communication, trust, and discoverability**

#### **Priority 1: Communication & Engagement**

1. **Messaging System** ⭐ HIGHEST PRIORITY
   - Built-in chat between customers and companies
   - Real-time messaging (WebSocket)
   - Message history and threading
   - File sharing in messages
   - Unread message indicators
   - Email notifications for new messages

2. **Advanced Notifications**
   - Email notifications (offers, messages, reviews, status changes)
   - Push notifications (PWA)
   - Notification preferences/settings
   - In-app notification center

#### **Priority 2: Authentication & Trust**

3. **OAuth Integration**
   - Google OAuth login/signup
   - Facebook OAuth login/signup
   - Account linking (merge email + OAuth)
   - Social profile import

4. **Profile Verification System**
   - Upload business documents (NIP/REGON in Poland)
   - Identity verification process
   - "Verified Pro" badge display
   - Verification status in search results

#### **Priority 3: Discovery & Location**

5. **Map Integration**
   - Google Maps or OpenStreetMap integration
   - Map view for company search results
   - Distance calculation and filters
   - Service area visualization
   - "Near me" search functionality

6. **Enhanced Search & Reviews**
   - Radius-based location search
   - Advanced filters (availability, price range, years in business)
   - Search suggestions and autocomplete
   - Recently viewed companies
   - **Review search functionality** (search reviews by keyword)
   - **Review filtering** (by rating, date range)
   - **Service tags on reviews** (e.g., "Kitchen cabinets", "Custom furniture")
   - **"Helpful" voting on reviews** (upvote system)

7. **Enhanced Company Profiles**
   - **Business hours/operating schedule** display
   - **Payment methods accepted** (Cash, Card, Check, etc.)

#### **Priority 4: Platform Features**

8. **PWA Capabilities**
   - Installable web app (Add to Home Screen)
   - Offline support (cached data)
   - App-like navigation
   - Push notification support
   - Service worker implementation

9. **Saved Professionals Enhancement**
   - Add notes to saved companies
   - Organize favorites into folders/lists
   - Compare saved companies side-by-side
   - Share favorite lists

---

### **PHASE 3: Business & Premium Features**

**Focus: Monetization, analytics, and advanced scheduling**

#### **Trust & Quality Badges**
1. **Professional Status Badges** (inspired by Thumbtack "Top Pro")
   - "Top Rated" badge (based on ratings + review count)
   - "Verified Professional" badge (background check completed)
   - "Quick Responder" badge (fast response time <24h)
   - "Great Track Record" indicator (high offer acceptance rate)
   - "Featured Pro" badge (premium subscription)
   - Badge criteria and auto-awarding system

2. **Service Guarantee Program** (inspired by Thumbtack Guarantee)
   - Service quality guarantee for customers
   - Dispute resolution process
   - Refund/compensation policy
   - Guarantee terms and conditions
   - Claim submission and review process
   - Badge display for guaranteed services

#### **Premium Subscription System**
3. **Premium Company Accounts**
   - Highlighted profile in search results
   - Featured listing on homepage
   - Priority in job request notifications
   - "Premium" badge display
   - Enhanced analytics access
   - Multiple pricing tiers

4. **Payment Integration**
   - Subscription payment processing (Stripe / Przelewy24)
   - Payment method management
   - Invoicing for subscriptions
   - Trial periods and promotions

#### **Analytics & Insights**

5. **Response Metrics for Companies**
   - **Response rate calculation** (% of job requests responded to)
   - **Average response time** (hours/days to first response)
   - Display on company profiles as trust indicator

6. **Statistics Dashboard (Companies)**
   - Profile views over time
   - Offer acceptance rate
   - Response time metrics
   - Revenue tracking
   - Competitor benchmarking
   - Export reports (PDF/CSV)

7. **Activity Logs / Audit Trail**
   - Full history of user actions
   - Compliance and dispute resolution
   - Export activity logs
   - Admin access logs

#### **Scheduling & Availability**

8. **Availability Calendar**
   - Companies set available/busy dates
   - Clients see real-time availability
   - Booking time slots
   - Calendar integration (Google Calendar, Outlook)
   - Automatic offer scheduling

#### **Content & Education**

9. **Knowledge Hub / Blog**
   - DIY guides and tutorials
   - Project inspiration gallery
   - Industry news and trends
   - SEO-optimized content
   - User-generated content submissions

#### **Cross-Selling & Discovery**

10. **Related Services & Recommendations** (inspired by Thumbtack)
   - "Related services in your area" section
   - Location-based trending services
   - "You might also like" recommendations
   - Cross-category service suggestions
   - Similar professionals based on viewing history

---

### **PHASE 4: Advanced Platform Features**

**Focus: Automation, payments, and ecosystem expansion**

#### **Financial Features**

1. **Payment Processing & Escrow**
   - Customer payment for accepted offers
   - Escrow service (deposit protection)
   - Milestone-based payments
   - Automatic payouts to companies
   - Transaction history and receipts

2. **Invoice Generation**
   - Automatic PDF invoice creation
   - Custom invoice templates
   - Tax calculation and compliance
   - Invoice tracking and reminders

#### **Intelligence & Automation**

3. **AI Matchmaking Engine**
   - Smart job-company recommendations
   - Match score calculation (location, specialization, ratings, availability)
   - Automatic offer suggestions for companies
   - Predictive pricing recommendations

4. **Advanced Search & Discovery**
   - ElasticSearch / Meilisearch integration
   - Fuzzy search and typo tolerance
   - Faceted search with aggregations
   - Search analytics and trending queries

#### **Regional & Social Features**

5. **Regional Rankings**
   - "Top 10 Carpenters" by region/specialization
   - Monthly/yearly rankings
   - Awards and badges
   - Public leaderboard

6. **Social Media Integration**
   - Import portfolio from Instagram
   - Import photos from Facebook
   - Share company profiles on social media
   - Social proof indicators

#### **Platform Expansion**

7. **Mobile Native Apps**
   - iOS native application (Swift/SwiftUI)
   - Android native application (Kotlin)
   - Push notifications (native)
   - Camera integration for photo uploads
   - Location services

8. **API & Integrations**
   - Public API for third-party integrations
   - Webhooks for events
   - Zapier/Make.com integration
   - Partner program

---

## **MVP Definition & Scope**

### **What IS in MVP (Phase 1):**
✅ User registration & authentication (email/password)
✅ Role-based access (Customer, Company, Admin)
✅ Company profiles with specializations (years of experience, service area)
✅ Project gallery (portfolio)
✅ Job request posting (customers)
✅ Offer submission (companies)
✅ Offer acceptance (customers)
✅ Reviews and ratings system (sorting, rating statistics)
✅ Basic admin panel (user management, statistics)
✅ Saved/favorite companies
📋 **Specializations seeding** (carpentry categories only)
📋 **MVP Polish** (loading states, toasts, empty states, form validation)
📋 **Docker deployment setup**
📋 **Basic E2E testing**

### **What is NOT in MVP (Post-MVP):**
❌ Messaging system (Phase 2)
❌ OAuth (Google/Facebook) (Phase 2)
❌ Map integration (Phase 2)
❌ Push notifications (Phase 2)
❌ PWA capabilities (Phase 2)
❌ Profile verification/background checks (Phase 3)
❌ Professional badges (Top Rated, Quick Responder, etc.) (Phase 3)
❌ Premium subscriptions (Phase 3)
❌ Analytics dashboard for companies (Phase 3)
❌ Availability calendar (Phase 3)
❌ Service guarantee program (Phase 3)
❌ Payment processing (Phase 4)
❌ AI matching (Phase 4)
❌ Mobile apps (Phase 4)
❌ Business hours display (Phase 2)
❌ Payment methods display (Phase 2)
❌ Response rate/time statistics (Phase 3)
❌ Review search/filtering (Phase 2)
❌ Review tags (Phase 2)
❌ Helpful voting on reviews (Phase 2)

---

## **Success Metrics**

### **Phase 1 (MVP) Metrics:**
- **User Growth:** 50+ registered companies, 100+ customers (first 3 months)
- **Engagement:** 80% of job requests receive at least 1 offer
- **Conversion:** 30% of received offers are accepted
- **Quality:** Average company rating ≥ 4.0 stars
- **Technical:** <2s page load time, 99.5% uptime

### **Phase 2 Metrics:**
- **Communication:** 70% of accepted offers use messaging
- **Trust:** 40% of companies verified
- **Discovery:** 50% of searches use map view
- **Retention:** 60% monthly active user rate

### **Phase 3+ Metrics:**
- **Revenue:** 20% premium subscription conversion
- **Efficiency:** Avg. 24h response time to job requests
- **Platform Growth:** 500+ active companies, 2000+ customers

---

## **Current Sprint Progress**

### **✅ Completed (100% Core Features)**
- [x] Complete backend API with all CRUD operations
- [x] Authentication system (JWT, RBAC, guards)
- [x] Company management (profile with experience/service area, specializations, projects)
- [x] Job request system (create, browse, filter)
- [x] Offer system (submit, manage, accept)
- [x] Review system (create, display, sort, statistics)
- [x] Saved/Favorite companies (save, view, unsave)
- [x] Admin panel (user management, platform statistics)
- [x] Frontend infrastructure (Vue, Router, Pinia, Axios)
- [x] Reusable UI components (10+ components)
- [x] All user dashboards (customer, company, admin)
- [x] Development scripts and tooling

### **📋 Next Up (Pre-Launch Polish)**
- [ ] **Specializations seeding** (carpentry categories)
  - Create seed script for specializations table
  - Add common carpentry categories (furniture, kitchens, stairs, decks, etc.)
- [ ] **MVP Polish**
  - Add loading states (skeletons, spinners)
  - Implement toast notifications (vue-toastification)
  - Create empty states for all lists
  - Improve form validation messages
  - Add image lightbox for galleries
- [ ] **Infrastructure & Deployment**
  - Docker multi-stage builds
  - Docker Compose configuration
  - Nginx config for SPA
  - Environment variables documentation
  - Production build scripts
- [ ] **Testing Foundation**
  - Vitest setup for unit tests
  - Playwright setup for E2E tests
  - Critical user flow tests (signup, post job, accept offer)
  - Component tests for key components
- [ ] **Code Quality**
  - ESLint configuration
  - Prettier configuration
  - Pre-commit hooks (optional)

---

## **Implementation Timeline**

### **✅ Weeks 1-3: MVP Core Development (COMPLETED)**
- ✅ All backend APIs and services
- ✅ All frontend pages and features
- ✅ Customer review system with sorting & statistics
- ✅ Company profile enhancements (years of experience, service area)
- ✅ Basic admin panel (user management, statistics)
- ✅ Saved/favorite companies feature

### **Week 4: Pre-Launch Polish (CURRENT)**
- Create specializations seed script
- Add loading states and toast notifications
- Implement empty states
- Improve form validation
- Add image lightbox

### **Week 5: Infrastructure & Testing**
- Docker configuration
- Docker Compose setup
- Basic E2E test suite
- Code quality tools (ESLint, Prettier)

### **Week 6: MVP Launch Preparation**
- Production environment setup
- Performance optimization
- Security audit
- Documentation finalization
- User acceptance testing

### **Week 7+: Phase 2 Planning & Development**
- Phase 2 detailed technical design
- Messaging system architecture
- OAuth integration planning
- Begin Phase 2 implementation

---

## **Technical Debt & Known Issues**

### **Current Known Issues:**
- [ ] Password reset functionality not implemented
- [ ] File upload size limits not enforced on frontend
- [ ] No rate limiting on file uploads
- [ ] Company search doesn't support fuzzy matching
- [ ] No pagination on reviews list
- [ ] Missing accessibility attributes (ARIA labels)

### **Technical Debt:**
- [ ] No automated testing coverage
- [ ] Error messages not i18n ready
- [ ] No logging/monitoring setup
- [ ] Database indexes need optimization review
- [ ] API responses not cached
- [ ] No CDN for static assets

### **Security Considerations:**
- [ ] Add CSRF protection
- [ ] Implement rate limiting on all endpoints
- [ ] Add request size limits
- [ ] File upload security hardening (virus scanning)
- [ ] SQL injection prevention review
- [ ] XSS prevention review

---

## **Resource Links**

- **Project Documentation:** `/claude/` directory
- **PRD:** `claude/PRD.md`
- **Architecture:** `claude/architecture.md`
- **Collaboration Rules:** `claude/rules.md`
- **API Documentation:** (To be generated from Zod schemas)
- **Deployment Guide:** (To be created)

---

**Last Updated:** 2025-10-07
**Current Phase:** MVP (Phase 1) - 100% Core Features Complete
**Next Milestone:** Pre-Launch Polish + Infrastructure + Testing
**Target MVP Launch:** 3-4 weeks from now

---

## **New Features Added (Thumbtack Analysis - 2025-10-06)**

Based on Thumbtack company details page reference screenshot, the following **essential** features were identified:

### **Added to MVP (Phase 1) - Minimal Essential Only:**
1. **Company Profile Basics:**
   - Years of experience field
   - Service area (city/region text field)

2. **Review System Essentials:**
   - Review sorting (most recent, highest/lowest rating)
   - Rating statistics with star breakdown chart

### **Moved to Phase 2 (Not Essential for MVP):**
- Business hours display
- Payment methods accepted
- Review search functionality
- Review filtering
- Service tags on reviews
- "Helpful" voting on reviews

### **Moved to Phase 3 (Premium Features):**
- Response rate & response time statistics
- Background check/verification badges
- Professional status badges (Top Rated, Quick Responder, etc.)
- Service guarantee program
- Related services & cross-selling recommendations
