# Carpenters Ranking

A dual-sided marketplace platform connecting customers with carpentry companies.

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

### Installation

1. **Install dependencies for both API and Web:**

```powershell
# Install API dependencies
cd apps/api
npm install

# Install Web dependencies
cd ../web
npm install
```

2. **Setup environment variables:**

Create `.env` file in `apps/api/`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/carpenters_ranking
JWT_ACCESS_SECRET=your-random-secret-key
JWT_REFRESH_SECRET=your-random-refresh-secret
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
NODE_ENV=development
PORT=3000
HOST=0.0.0.0
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
```

Create `.env` file in `apps/web/`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

3. **Setup database:**

```powershell
cd apps/api

# Push schema to database
npx drizzle-kit push

# Or run migrations
npx drizzle-kit migrate
```

### Running the Application

#### Option 1: Using PowerShell Scripts (Recommended)

```powershell
# Start both API and Web servers
.\start-dev.ps1

# Stop all servers
.\stop-dev.ps1
```

#### Option 2: Manual Start

**Terminal 1 - API Server:**
```powershell
cd apps/api
npm run dev
```

**Terminal 2 - Web Server:**
```powershell
cd apps/web
npm run dev
```

### Access the Application

- **Web Application:** http://localhost:5173
- **API Server:** http://localhost:3000
- **API Health Check:** http://localhost:3000/healthz

## 📁 Project Structure

```
carpe_rank/
├── apps/
│   ├── api/              # Backend Fastify API
│   │   ├── src/
│   │   │   ├── config.ts
│   │   │   ├── index.ts
│   │   │   ├── db/           # Database schema & migrations
│   │   │   ├── middleware/   # Auth & error handling
│   │   │   ├── routes/       # API routes
│   │   │   ├── schemas/      # Zod validation schemas
│   │   │   └── services/     # Business logic
│   │   └── package.json
│   └── web/              # Frontend Vue 3 SPA
│       ├── src/
│       │   ├── api/          # API client services
│       │   ├── components/   # Reusable components
│       │   ├── layouts/      # Layout components
│       │   ├── pages/        # Page components
│       │   ├── router/       # Vue Router
│       │   ├── stores/       # Pinia stores
│       │   └── main.ts
│       └── package.json
├── claude/               # Project documentation
│   ├── PRD.md           # Product requirements
│   ├── PLAN.md          # Development plan
│   └── architecture.md  # Tech stack details
├── start-dev.ps1        # Start development servers
├── stop-dev.ps1         # Stop development servers
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **Runtime:** Node.js + TypeScript
- **Framework:** Fastify
- **Database:** PostgreSQL
- **ORM:** Drizzle ORM
- **Validation:** Zod
- **Authentication:** JWT with HTTP-only cookies, Argon2id

### Frontend
- **Framework:** Vue 3 (Composition API)
- **Build Tool:** Vite
- **Language:** TypeScript
- **Styling:** TailwindCSS + DaisyUI
- **State Management:** Pinia
- **Routing:** Vue Router
- **HTTP Client:** Axios
- **Form Validation:** vee-validate + Zod

## 📚 Documentation

- **[PRD.md](claude/PRD.md)** - Product Requirements Document
- **[PLAN.md](claude/PLAN.md)** - Development Plan & Progress
- **[architecture.md](claude/architecture.md)** - Architecture & Tech Stack
- **[CLAUDE.md](CLAUDE.md)** - AI Assistant Guidelines

## 🧪 Available Scripts

### API (apps/api)

```powershell
npm run dev              # Start dev server with hot reload
npm run build            # Compile TypeScript
npm start                # Run production build
npm test                 # Run tests

# Database
npx drizzle-kit generate # Generate migration
npx drizzle-kit migrate  # Apply migrations
npx drizzle-kit push     # Push schema (dev only)
npx drizzle-kit studio   # Open Drizzle Studio
```

### Web (apps/web)

```powershell
npm run dev              # Start Vite dev server
npm run build            # Build for production
npm run preview          # Preview production build
```

## 🔐 Authentication

The application uses JWT-based authentication with HTTP-only cookies:

- **Access Token:** 15 minutes (stored in HTTP-only cookie)
- **Refresh Token:** 7 days (stored in HTTP-only cookie)
- **Password Hashing:** Argon2id

## 🎨 UI/UX Design

The interface follows a **TaskRabbit + Angi** marketplace pattern:

- **Primary Color:** Teal (#14b8a6) - TaskRabbit inspired
- **Accent Color:** Coral (#f43f5e) - Angi inspired
- **Component Library:** DaisyUI with custom theme
- **Responsive:** Mobile-first design

## 📝 License

This project is private and proprietary.

## 🤝 Contributing

For development guidelines and collaboration rules, see [claude/rules.md](claude/rules.md).
