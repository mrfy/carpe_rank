import { z } from "zod";
import { paginationSchema } from "./common.schema.js";

// Create review
export const createReviewSchema = z.object({
  rating: z
    .number()
    .int()
    .min(1, "Rating must be at least 1")
    .max(5, "Rating must be at most 5"),
  comment: z
    .string()
    .min(10, "Comment must be at least 10 characters")
    .max(1000)
    .optional(),
  images: z.array(z.string().url()).max(5).default([]),
  offerId: z.string().uuid().optional(),
});

export type CreateReview = z.infer<typeof createReviewSchema>;

// List reviews query
export const listReviewsSchema = paginationSchema.extend({
  companyId: z.string().uuid().optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  sort: z.enum(["recent", "highest_rated", "lowest_rated"]).default("recent"),
});

export type ListReviewsInput = z.infer<typeof listReviewsSchema>;

// Review response
export const reviewResponseSchema = z.object({
  id: z.string().uuid(),
  companyId: z.string().uuid(),
  customerId: z.string().uuid(),
  offerId: z.string().uuid().nullable(),
  rating: z.number().int(),
  comment: z.string().nullable(),
  images: z.array(z.string()),
  createdAt: z.coerce.date(),
  updatedAt: z.coerce.date(),
  // Optional customer info
  customer: z
    .object({
      id: z.string().uuid(),
      firstName: z.string().nullable(),
      lastName: z.string().nullable(),
    })
    .optional(),
});

export type ReviewResponse = z.infer<typeof reviewResponseSchema>;

// Review stats
export const reviewStatsSchema = z.object({
  avgRating: z.number().nullable(),
  totalReviews: z.number(),
  ratingDistribution: z.object({
    1: z.number(),
    2: z.number(),
    3: z.number(),
    4: z.number(),
    5: z.number(),
  }),
});

export type ReviewStats = z.infer<typeof reviewStatsSchema>;
