import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  pgEnum,
  integer,
  decimal,
  numeric,
  index,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';
import { Role } from '@carpenters-ranking/shared';

// Enums
export const userRoleEnum = pgEnum('user_role', [Role.CUSTOMER, Role.COMPANY, Role.ADMIN]);
export const jobRequestStatusEnum = pgEnum('job_request_status', [
  'open',
  'in_progress',
  'completed',
  'cancelled',
]);
export const offerStatusEnum = pgEnum('offer_status', [
  'pending',
  'accepted',
  'declined',
  'withdrawn',
]);

// Users table
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: userRoleEnum('role').notNull().default(Role.CUSTOMER),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    emailIdx: index('users_email_idx').on(table.email),
    roleIdx: index('users_role_idx').on(table.role),
  })
);

// Companies table
export const companies = pgTable(
  'companies',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    name: varchar('name', { length: 255 }).notNull(),
    address: text('address'),
    city: varchar('city', { length: 100 }),
    state: varchar('state', { length: 100 }),
    zipCode: varchar('zip_code', { length: 20 }),
    phone: varchar('phone', { length: 50 }),
    description: text('description'),
    logoUrl: text('logo_url'),
    websiteUrl: text('website_url'),
    yearsInBusiness: integer('years_in_business'),
    yearsOfExperience: integer('years_of_experience'),
    serviceArea: text('service_area'),
    teamSize: integer('team_size'),
    avgRating: numeric('avg_rating', { precision: 3, scale: 2 }).default('0'),
    totalReviews: integer('total_reviews').default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    userIdIdx: index('companies_user_id_idx').on(table.userId),
    zipCodeIdx: index('companies_zip_code_idx').on(table.zipCode),
  })
);

// Customers table
export const customers = pgTable(
  'customers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    firstName: varchar('first_name', { length: 100 }),
    lastName: varchar('last_name', { length: 100 }),
    phone: varchar('phone', { length: 50 }),
    zipCode: varchar('zip_code', { length: 20 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    userIdIdx: index('customers_user_id_idx').on(table.userId),
  })
);

// Specializations table (predefined categories)
export const specializations = pgTable(
  'specializations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 100 }).notNull().unique(),
    slug: varchar('slug', { length: 100 }).notNull().unique(),
    description: text('description'),
    iconName: varchar('icon_name', { length: 50 }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  table => ({
    slugIdx: index('specializations_slug_idx').on(table.slug),
  })
);

// Company specializations (many-to-many junction)
export const companySpecializations = pgTable(
  'company_specializations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    specializationId: uuid('specialization_id')
      .references(() => specializations.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  table => ({
    companyIdIdx: index('company_specializations_company_id_idx').on(table.companyId),
    specializationIdIdx: index('company_specializations_specialization_id_idx').on(
      table.specializationId
    ),
  })
);

// Projects table (company gallery)
export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description'),
    images: text('images').array().notNull().default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    companyIdIdx: index('projects_company_id_idx').on(table.companyId),
  })
);

// Job requests table (customer posts)
export const jobRequests = pgTable(
  'job_requests',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id')
      .references(() => customers.id, { onDelete: 'cascade' })
      .notNull(),
    title: varchar('title', { length: 255 }).notNull(),
    description: text('description').notNull(),
    address: text('address'),
    city: varchar('city', { length: 100 }),
    zipCode: varchar('zip_code', { length: 20 }).notNull(),
    budgetMin: decimal('budget_min', { precision: 10, scale: 2 }),
    budgetMax: decimal('budget_max', { precision: 10, scale: 2 }),
    images: text('images').array().default([]),
    status: jobRequestStatusEnum('status').notNull().default('open'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    customerIdIdx: index('job_requests_customer_id_idx').on(table.customerId),
    statusIdx: index('job_requests_status_idx').on(table.status),
    zipCodeIdx: index('job_requests_zip_code_idx').on(table.zipCode),
  })
);

// Offers table (company proposals)
export const offers = pgTable(
  'offers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    jobRequestId: uuid('job_request_id')
      .references(() => jobRequests.id, { onDelete: 'cascade' })
      .notNull(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    timeline: varchar('timeline', { length: 100 }),
    message: text('message'),
    status: offerStatusEnum('status').notNull().default('pending'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    jobRequestIdIdx: index('offers_job_request_id_idx').on(table.jobRequestId),
    companyIdIdx: index('offers_company_id_idx').on(table.companyId),
    statusIdx: index('offers_status_idx').on(table.status),
  })
);

// Reviews table
export const reviews = pgTable(
  'reviews',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    customerId: uuid('customer_id')
      .references(() => customers.id, { onDelete: 'cascade' })
      .notNull(),
    offerId: uuid('offer_id').references(() => offers.id, {
      onDelete: 'set null',
    }),
    rating: integer('rating').notNull(),
    comment: text('comment'),
    images: text('images').array().default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  table => ({
    companyIdIdx: index('reviews_company_id_idx').on(table.companyId),
    customerIdIdx: index('reviews_customer_id_idx').on(table.customerId),
    ratingIdx: index('reviews_rating_idx').on(table.rating),
  })
);

// Favorites table (customers save companies)
export const favorites = pgTable(
  'favorites',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    customerId: uuid('customer_id')
      .references(() => customers.id, { onDelete: 'cascade' })
      .notNull(),
    companyId: uuid('company_id')
      .references(() => companies.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  table => ({
    customerIdIdx: index('favorites_customer_id_idx').on(table.customerId),
    companyIdIdx: index('favorites_company_id_idx').on(table.companyId),
  })
);

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  customer: one(customers, {
    fields: [users.id],
    references: [customers.userId],
  }),
  company: one(companies, {
    fields: [users.id],
    references: [companies.userId],
  }),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  user: one(users, {
    fields: [customers.userId],
    references: [users.id],
  }),
  jobRequests: many(jobRequests),
  reviews: many(reviews),
  favorites: many(favorites),
}));

export const companiesRelations = relations(companies, ({ one, many }) => ({
  user: one(users, {
    fields: [companies.userId],
    references: [users.id],
  }),
  specializations: many(companySpecializations),
  projects: many(projects),
  offers: many(offers),
  reviews: many(reviews),
  favorites: many(favorites),
}));

export const companySpecializationsRelations = relations(companySpecializations, ({ one }) => ({
  company: one(companies, {
    fields: [companySpecializations.companyId],
    references: [companies.id],
  }),
  specialization: one(specializations, {
    fields: [companySpecializations.specializationId],
    references: [specializations.id],
  }),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  company: one(companies, {
    fields: [projects.companyId],
    references: [companies.id],
  }),
}));

export const jobRequestsRelations = relations(jobRequests, ({ one, many }) => ({
  customer: one(customers, {
    fields: [jobRequests.customerId],
    references: [customers.id],
  }),
  offers: many(offers),
}));

export const offersRelations = relations(offers, ({ one, many }) => ({
  jobRequest: one(jobRequests, {
    fields: [offers.jobRequestId],
    references: [jobRequests.id],
  }),
  company: one(companies, {
    fields: [offers.companyId],
    references: [companies.id],
  }),
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  company: one(companies, {
    fields: [reviews.companyId],
    references: [companies.id],
  }),
  customer: one(customers, {
    fields: [reviews.customerId],
    references: [customers.id],
  }),
  offer: one(offers, {
    fields: [reviews.offerId],
    references: [offers.id],
  }),
}));

export const favoritesRelations = relations(favorites, ({ one }) => ({
  customer: one(customers, {
    fields: [favorites.customerId],
    references: [customers.id],
  }),
  company: one(companies, {
    fields: [favorites.companyId],
    references: [companies.id],
  }),
}));
