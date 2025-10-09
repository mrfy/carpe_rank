import { z } from "zod";
import { paginationSchema } from "./common.schema.js";

// Company profile update
export const updateCompanyProfileSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  address: z.string().optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  zipCode: z.string().max(20).optional(),
  phone: z.string().max(50).optional(),
  description: z.string().optional(),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  yearsInBusiness: z.number().int().positive().optional(),
  yearsOfExperience: z.number().int().positive().optional(),
  serviceArea: z.string().optional(),
  teamSize: z.number().int().positive().optional(),
});

export type UpdateCompanyProfile = z.infer<typeof updateCompanyProfileSchema>;

// Company search/filter
export const companySearchSchema = paginationSchema.extend({
  search: z.string().optional(),
  specialization: z.string().optional(),
  zipCode: z.string().optional(),
  rating: z.coerce.number().min(1).max(5).optional(),
  sort: z
    .enum(["best_match", "highest_rated", "most_reviews"])
    .default("best_match"),
});

export type CompanySearchInput = z.infer<typeof companySearchSchema>;

// Company response
export const companyResponseSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string(),
  address: z.string().nullable(),
  city: z.string().nullable(),
  state: z.string().nullable(),
  zipCode: z.string().nullable(),
  phone: z.string().nullable(),
  description: z.string().nullable(),
  logoUrl: z.string().nullable(),
  websiteUrl: z.string().nullable(),
  yearsInBusiness: z.number().nullable(),
  yearsOfExperience: z.number().nullable(),
  serviceArea: z.string().nullable(),
  teamSize: z.number().nullable(),
  avgRating: z.number().nullable(),
  totalReviews: z.number().nullable(),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // Aggregated fields (from joins)
  specializations: z
    .array(
      z.object({
        id: z.string().uuid(),
        name: z.string(),
        slug: z.string(),
      })
    )
    .optional(),
});

export type CompanyResponse = z.infer<typeof companyResponseSchema>;

// Company stats
export const companyStatsSchema = z.object({
  avgRating: z.coerce.number().nullable(),
  totalReviews: z.coerce.number(),
  totalProjects: z.coerce.number(),
  ratingDistribution: z.object({
    1: z.coerce.number(),
    2: z.coerce.number(),
    3: z.coerce.number(),
    4: z.coerce.number(),
    5: z.coerce.number(),
  }),
});

export type CompanyStats = z.infer<typeof companyStatsSchema>;

// Add specialization
export const addSpecializationSchema = z.object({
  specializationId: z.string().uuid(),
});

export type AddSpecialization = z.infer<typeof addSpecializationSchema>;

// Specialization response
export const specializationResponseSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  iconName: z.string().nullable(),
});

export type SpecializationResponse = z.infer<
  typeof specializationResponseSchema
>;
