# @carpenters-ranking/shared

Shared TypeScript types and Zod validation schemas for the Carpenters Ranking platform.

## Overview

This package provides a single source of truth for data validation and TypeScript types used across the entire monorepo (API backend and Web frontend).

## Structure

```
packages/shared/
├── src/
│   ├── schemas/           # Zod validation schemas
│   │   ├── common.schema.ts      # Pagination, errors, UUID, file validation
│   │   ├── auth.schema.ts        # Authentication (register, login)
│   │   ├── company.schema.ts     # Company profiles and search
│   │   ├── project.schema.ts     # Portfolio projects
│   │   ├── jobRequest.schema.ts  # Job requests
│   │   ├── offer.schema.ts       # Offers on job requests
│   │   └── review.schema.ts      # Company reviews
│   └── index.ts           # Main export file
├── dist/                  # Compiled JavaScript and type declarations
├── package.json
└── tsconfig.json
```

## Installation

This package is part of the monorepo workspace and is automatically linked when you run `npm install` at the root level.

## Usage

### In API (Backend)

```typescript
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput
} from '@carpenters-ranking/shared';

// Validate request body
const result = loginSchema.safeParse(request.body);
if (!result.success) {
  // Handle validation error
}

// Use TypeScript types
const userData: RegisterInput = {
  email: 'user@example.com',
  password: 'SecurePass123',
  role: 'customer'
};
```

### In Web (Frontend)

```typescript
import {
  companySearchSchema,
  createJobRequestSchema,
  type CompanySearchInput,
  type CreateJobRequest
} from '@carpenters-ranking/shared';

// Use with vee-validate
import { useForm } from 'vee-validate';
import { toTypedSchema } from '@vee-validate/zod';

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(createJobRequestSchema)
});

// Or use TypeScript types
const searchParams: CompanySearchInput = {
  specialization: 'kitchens',
  zipCode: '12345',
  page: 1,
  limit: 12
};
```

## Available Schemas

### Common Schemas (`common.schema.ts`)
- `paginationSchema` - Query parameters for pagination
- `paginatedResponseSchema()` - Generic paginated response wrapper
- `errorResponseSchema` - Standard error response format
- `uuidSchema` - UUID validation
- `imageFileSchema` - Image file validation

### Auth Schemas (`auth.schema.ts`)
- `registerSchema` - User registration (customer/company)
- `loginSchema` - User login
- `userResponseSchema` - User response object
- `authResponseSchema` - Auth response with tokens
- `passwordResetRequestSchema` - Password reset request
- `passwordResetSchema` - Password reset confirmation

### Company Schemas (`company.schema.ts`)
- `updateCompanyProfileSchema` - Update company profile
- `companySearchSchema` - Search companies
- `addSpecializationSchema` - Add company specialization
- `companyResponseSchema` - Company response object
- `companyStatsSchema` - Company statistics

### Project Schemas (`project.schema.ts`)
- `createProjectSchema` - Create portfolio project
- `updateProjectSchema` - Update portfolio project
- `projectResponseSchema` - Project response object

### Job Request Schemas (`jobRequest.schema.ts`)
- `createJobRequestSchema` - Create job request
- `updateJobRequestSchema` - Update job request
- `listJobRequestsSchema` - List/filter job requests
- `jobRequestResponseSchema` - Job request response object

### Offer Schemas (`offer.schema.ts`)
- `createOfferSchema` - Submit offer
- `updateOfferSchema` - Update offer
- `listOffersSchema` - List/filter offers
- `acceptOfferSchema` - Accept offer
- `offerResponseSchema` - Offer response object

### Review Schemas (`review.schema.ts`)
- `createReviewSchema` - Create review
- `listReviewsSchema` - List/filter reviews
- `reviewResponseSchema` - Review response object
- `reviewStatsSchema` - Review statistics

## TypeScript Types

All schemas export corresponding TypeScript types using `z.infer<typeof schema>`:

```typescript
// Schema
export const loginSchema = z.object({ ... });

// Auto-generated type
export type LoginInput = z.infer<typeof loginSchema>;
```

## Development

### Build

```bash
npm run build
```

This compiles TypeScript to JavaScript and generates `.d.ts` type declaration files in the `dist/` folder.

### Watch Mode (Development)

```bash
npm run dev
```

Runs TypeScript in watch mode, automatically recompiling on file changes.

## Dependencies

- **zod** (^3.24.1) - Schema validation
- **typescript** (^5.7.3) - Type system

## Notes

- **ES Modules:** This package uses ES modules (`"type": "module"`)
- **Module Resolution:** Uses `moduleResolution: "bundler"` for modern bundler compatibility
- **Composite Project:** Configured as a TypeScript composite project for incremental builds
- **Strict Mode:** TypeScript strict mode enabled for maximum type safety

## Versioning

This package follows the same versioning as the monorepo (currently `1.0.0`).
