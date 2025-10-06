# FEATURES.md

## Project Overview

**CarpentersRanking** (Ranking Stolarzy) is a platform connecting professional carpenters with clients.  
Users can search and compare verified carpenters based on reviews, location, and specialization — or post job requests that carpenters can apply for.

The goal is to create a **trusted local marketplace** where craftsmanship meets visibility.

---

## Table of Contents

1. [Core Concept](#core-concept)
2. [User Roles](#user-roles)
3. [Main Features](#main-features)
4. [Client Portal](#client-portal)
5. [Professional Portal](#professional-portal)
6. [Shared Features](#shared-features)
7. [Premium & Future Modules](#premium--future-modules)
8. [User Flows](#user-flows)
9. [MVP Scope](#mvp-scope)
10. [Tech Stack Proposal](#tech-stack-proposal)

---

## 1. Core Concept

- Marketplace for **connecting carpenters and clients**.
- Clients can **publish job requests**, **receive offers**, and **rate** completed work.
- Professionals can **create profiles**, **showcase portfolios**, and **apply for projects**.
- The system promotes **transparency and trust** through verified reviews and local search.

---

## 2. User Roles

| Role                            | Description                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| 👤 **Client**                   | Person or company seeking a carpenter for a custom job (e.g. furniture, doors, renovation). |
| 🪵 **Professional / Carpenter** | Individual or workshop offering carpentry services.                                         |
| 🛠️ **Admin**                    | Platform manager with permissions to moderate content, verify users, and handle reports.    |

---

## 3. Main Features

| Category                | Description                                                        |
| ----------------------- | ------------------------------------------------------------------ |
| 🔐 **Authentication**   | Registration & login via email, Google, or Facebook.               |
| 📍 **Localization**     | Search carpenters near user’s location (map + distance filters).   |
| ⭐ **Reviews System**   | Ratings (1–5 stars) with text and photo attachments.               |
| 🗺️ **Search & Filters** | Filter by region, specialization, reviews, and availability.       |
| 💬 **Messages**         | Built-in chat between clients and carpenters.                      |
| 📸 **Media Upload**     | Users can attach photos or PDFs (designs, inspirations, invoices). |
| 🧭 **Responsive UI**    | Fully responsive layout + PWA (progressive web app).               |
| 🔔 **Notifications**    | Email and push notifications about messages, offers, and reviews.  |

---

## 4. Client Portal

### Key Capabilities

| Feature                     | Description                                                                               |
| --------------------------- | ----------------------------------------------------------------------------------------- |
| 📢 **Create Job Post**      | Form to describe the project (category, description, photos, budget, deadline, location). |
| 🪚 **Browse Professionals** | List and map view with filters (rating, price range, distance).                           |
| 💰 **Compare Offers**       | View and compare offers from carpenters who applied.                                      |
| 💬 **Chat / Communication** | Secure in-app messaging for details and quotes.                                           |
| 📂 **My Projects**          | Project history, active and archived jobs.                                                |
| ⭐ **Leave a Review**       | Rate the carpenter and add photos of the finished work.                                   |
| 🧾 **Saved Professionals**  | “Favorite” list of trusted carpenters.                                                    |

---

## 5. Professional Portal

### Key Capabilities

| Feature                     | Description                                                                                 |
| --------------------------- | ------------------------------------------------------------------------------------------- |
| 🧰 **Professional Profile** | Public profile with logo, description, years of experience, service area, and social links. |
| 📸 **Portfolio Gallery**    | Showcase past projects with descriptions and tags (#kitchen, #stairs, #wardrobe).           |
| 📨 **Browse Client Jobs**   | List of open requests in the region; apply with an offer.                                   |
| 💼 **Submit Offer**         | Send a proposal with price, estimated time, and message.                                    |
| 💬 **Client Communication** | Built-in chat and file sharing.                                                             |
| 📈 **Statistics Dashboard** | Profile views, conversion rates, and average rating.                                        |
| ✅ **Profile Verification** | Upload business documents (NIP/REGON), identity verification badge.                         |
| 💳 **Premium Options**      | Highlighted listings, promoted ads, or “Verified Pro” badge.                                |

---

## 6. Shared Features

| Category                     | Description                                                                                  |
| ---------------------------- | -------------------------------------------------------------------------------------------- |
| 🧭 **Unified Search Engine** | Both clients and carpenters can search using the same filters (ElasticSearch / Meilisearch). |
| 🗺️ **Map Integration**       | Google Maps or OpenStreetMap for regional browsing.                                          |
| 🔒 **Security**              | JWT authentication, hashed passwords, file access control.                                   |
| 📱 **Mobile-Ready**          | PWA + push notifications (OneSignal / Firebase).                                             |
| 📜 **Activity Log**          | Audit trail for messages, reviews, and offers.                                               |
| ⚙️ **Admin Panel**           | Manage users, moderate content, and resolve disputes.                                        |

---

## 7. Premium & Future Modules

| Feature                      | Description                                                                 |
| ---------------------------- | --------------------------------------------------------------------------- |
| 🧠 **AI Matchmaking**        | Recommends best professionals based on location, reviews, and project type. |
| 📅 **Availability Calendar** | Carpenters can set free/busy dates; clients see real-time availability.     |
| 💳 **Payments & Escrow**     | Built-in secure payments (Stripe / Przelewy24) with deposit protection.     |
| 🏆 **Monthly Rankings**      | “Top 10 carpenters in region” lists based on ratings & completed jobs.      |
| 📚 **Knowledge Hub / Blog**  | Articles, DIY guides, and furniture inspiration.                            |
| 🔗 **Social Integration**    | Import portfolio photos directly from Instagram / Facebook.                 |
| 🧾 **Invoices & Documents**  | Generate PDF invoices and confirmations for completed projects.             |

---

## 8. User Flows

### 🧩 Client Flow

1. Registers → Chooses “Client” role.
2. Posts a new job request.
3. Receives multiple offers from carpenters.
4. Chats, compares, and selects one.
5. After completion → leaves rating and review.

### 🪚 Professional Flow

1. Registers → Chooses “Professional” role.
2. Completes profile and uploads portfolio.
3. Browses job requests nearby.
4. Sends offers to clients.
5. Completes job → receives rating and builds reputation.

---

## 9. MVP Scope

### Must-Have (Phase 1)

- User registration & authentication
- Roles: Client / Professional
- Job posting and listing
- Profile creation and editing
- Messaging system
- Ratings and reviews
- Search + geolocation
- Admin moderation

### Nice-to-Have (Phase 2)

- Portfolio photos with tags
- Offer comparison
- Notifications (email/push)
- Premium account features
- Basic analytics dashboard

### Later (Phase 3)

- AI matching
- Escrow payments
- Mobile app
- Blog / inspiration section
- API for integrations

---

## Summary

**CarpentersRanking** aims to become the go-to portal for finding trusted carpenters in Poland (and beyond).  
The focus of MVP is on **simplicity, trust, and usability** — a platform where both clients and craftsmen can connect, communicate, and build reputation.

---

_© 2025 CarpentersRanking. Draft functional specification._
