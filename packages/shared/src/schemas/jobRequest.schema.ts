import { z } from "zod";
import { paginationSchema } from "./common.schema.js";

// Create job request
export const createJobRequestSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().min(10, "Description must be at least 10 characters"),
  address: z.string().optional(),
  city: z.string().max(100).optional(),
  zipCode: z.string().min(1, "Zip code is required").max(20),
  budgetMin: z.number().positive().optional(),
  budgetMax: z.number().positive().optional(),
  images: z.array(z.string().url()).max(10).default([]),
});

export type CreateJobRequest = z.infer<typeof createJobRequestSchema>;

// Update job request
export const updateJobRequestSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  description: z.string().min(10).optional(),
  address: z.string().optional(),
  city: z.string().max(100).optional(),
  zipCode: z.string().max(20).optional(),
  budgetMin: z.number().positive().optional(),
  budgetMax: z.number().positive().optional(),
  images: z.array(z.string().url()).max(10).optional(),
  status: z.enum(["open", "in_progress", "completed", "cancelled"]).optional(),
});

export type UpdateJobRequest = z.infer<typeof updateJobRequestSchema>;

// List job requests query
export const listJobRequestsSchema = paginationSchema.extend({
  status: z.enum(["open", "in_progress", "completed", "cancelled"]).optional(),
  zipCode: z.string().optional(),
  customerId: z.string().uuid().optional(),
  sort: z.enum(["recent", "budget_high", "budget_low"]).default("recent"),
});

export type ListJobRequestsInput = z.infer<typeof listJobRequestsSchema>;

// Job request response
export const jobRequestResponseSchema = z.object({
  id: z.string().uuid(),
  customerId: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  address: z.string().nullable(),
  city: z.string().nullable(),
  zipCode: z.string(),
  budgetMin: z.string().nullable(),
  budgetMax: z.string().nullable(),
  images: z.array(z.string()),
  status: z.enum(["open", "in_progress", "completed", "cancelled"]),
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
  // Optional offer count
  offerCount: z.number().optional(),
});

export type JobRequest = z.infer<typeof jobRequestResponseSchema>;
